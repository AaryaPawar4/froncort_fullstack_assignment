const PullRequest = require('../../models/PullRequest');
const PRVersion = require('../../models/PRVersion');
const PRShare = require('../../models/PRShare');

async function listPRs(orgId, filters = {}) {
  const query = { orgId };
  if (filters.status) query.status = filters.status;
  return PullRequest.find(query).populate('authorId', 'email displayName').sort({ createdAt: -1 });
}

async function getPRById(prId, orgId, userId) {
  const pr = await PullRequest.findOne({ _id: prId, orgId }).populate('authorId', 'email displayName');
  if (pr) return pr;
  const share = await PRShare.findOne({ prId, sharedWithUserId: userId }).populate('prId');
  return share?.prId || null;
}

async function getSharedPRs(userId) {
  const shares = await PRShare.find({ sharedWithUserId: userId }).populate('prId');
  return shares.map((s) => s.prId).filter(Boolean);
}

async function createPR(orgId, authorId, data) {
  const pr = await PullRequest.create({ ...data, orgId, authorId, reviewers: data.reviewers || [] });
  return pr;
}

async function createVersion(pr, previous, actorUserId, updates = {}) {
  const versionCount = await PRVersion.countDocuments({ prId: pr._id });
  await PRVersion.create({
    prId: pr._id,
    versionNum: versionCount + 1,
    title: pr.title,
    description: pr.description,
    diff: {
      summary: 'Content or status changed during review',
      fromTitle: previous.title,
      toTitle: updates.title ?? previous.title,
      fromDescription: previous.description,
      toDescription: updates.description ?? previous.description,
      actorUserId,
    },
  });
}

async function updatePR(prId, orgId, updates, actorUserId) {
  const existing = await PullRequest.findOne({ _id: prId, orgId });
  if (!existing) return null;

  const contentChanged =
    (updates.title && updates.title !== existing.title) ||
    (updates.description !== undefined && updates.description !== existing.description);
  const enteringReview = updates.status === 'in-review' && existing.status !== 'in-review';
  const inReviewFlow = ['in-review', 'approved'].includes(existing.status);

  const updated = await PullRequest.findOneAndUpdate(
    { _id: prId, orgId },
    { ...updates, updatedAt: new Date() },
    { new: true }
  );

  if (enteringReview || (inReviewFlow && contentChanged)) {
    await createVersion(updated, existing, actorUserId, updates);
  }

  return updated;
}

async function listVersions(prId, orgId, userId) {
  const pr = await getPRById(prId, orgId, userId);
  if (!pr) return [];
  return PRVersion.find({ prId: pr._id || prId }).sort({ versionNum: 1 });
}

async function addReviewer(prId, orgId, userId) {
  const pr = await PullRequest.findOne({ _id: prId, orgId });
  if (!pr) return null;
  const already = pr.reviewers.some((reviewer) => reviewer.userId.toString() === userId.toString());
  if (!already) {
    pr.reviewers.push({ userId, decision: 'pending' });
    await pr.save();
  }
  return pr;
}

async function requestChanges(prId, orgId, userId) {
  const pr = await PullRequest.findOne({ _id: prId, orgId });
  if (!pr) return null;
  const reviewer = pr.reviewers.find((entry) => entry.userId.toString() === userId.toString());
  if (!reviewer) return null;
  reviewer.decision = 'changes-requested';
  reviewer.reviewedAt = new Date();
  pr.status = 'in-review';
  await pr.save();
  return pr;
}

async function approvePR(prId, orgId, userId) {
  const pr = await PullRequest.findOne({ _id: prId, orgId });
  if (!pr) return null;

  if (pr.reviewers.some((entry) => entry.decision === 'changes-requested')) {
    const err = new Error('Approval blocked: changes have been requested');
    err.statusCode = 409;
    throw err;
  }

  const reviewer = pr.reviewers.find((entry) => entry.userId.toString() === userId.toString());
  if (!reviewer) return null;
  reviewer.decision = 'approved';
  reviewer.reviewedAt = new Date();
  const approvedCount = pr.reviewers.filter((entry) => entry.decision === 'approved').length;
  pr.status = approvedCount >= pr.requiredApprovals ? 'approved' : 'in-review';
  await pr.save();
  return pr;
}

async function sharePR(prId, orgId, sharedByUserId, { userId, targetOrgId }) {
  const pr = await PullRequest.findOne({ _id: prId, orgId });
  if (!pr) throw new Error('PR not found');

  const existing = await PRShare.findOne({ prId, sharedWithUserId: userId });
  if (existing) return existing;

  return PRShare.create({
    prId,
    sharedWithUserId: userId,
    sharedWithOrgId: targetOrgId,
    sharedByUserId,
  });
}

module.exports = {
  listPRs,
  getPRById,
  getSharedPRs,
  createPR,
  updatePR,
  listVersions,
  addReviewer,
  requestChanges,
  approvePR,
  sharePR,
};
