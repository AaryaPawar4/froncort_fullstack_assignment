const Ticket = require('../models/Ticket');
const PullRequest = require('../models/PullRequest');
const Notification = require('../models/Notification');
const FeatureFlag = require('../models/FeatureFlag');
const TicketShare = require('../models/TicketShare');

async function buildDigestMessage(userId, orgId) {
  const flag = await FeatureFlag.findOne({ orgId, key: 'ai_digest', enabled: true });
  if (!flag) return null;

  const assignedTickets = await Ticket.countDocuments({
    orgId,
    assigneeId: userId,
    status: { $in: ['open', 'in-progress'] },
  });

  const pendingPRs = await PullRequest.countDocuments({
    orgId,
    status: 'in-review',
    reviewers: { $elemMatch: { userId, decision: 'pending' } },
  });

  const sharedCount = await TicketShare.countDocuments({ sharedWithUserId: userId });

  if (assignedTickets === 0 && pendingPRs === 0 && sharedCount === 0) return null;

  const parts = [];
  if (assignedTickets > 0) parts.push(`${assignedTickets} ticket(s) assigned to you`);
  if (pendingPRs > 0) parts.push(`${pendingPRs} PR(s) awaiting your review`);
  if (sharedCount > 0) parts.push(`${sharedCount} shared ticket(s) with you`);

  return parts.join(', ');
}

async function generateDigestForUser(userId, orgId) {
  const summary = await buildDigestMessage(userId, orgId);
  if (!summary) return null;

  const body = `Your digest: ${summary}.`;
  const existing = await Notification.findOne({
    userId,
    orgId,
    type: 'digest',
    createdAt: { $gte: new Date(Date.now() - 23 * 60 * 60 * 1000) },
  });
  if (existing) return existing;

  return Notification.create({
    userId,
    orgId,
    type: 'digest',
    title: 'Daily digest',
    body,
    read: false,
  });
}

module.exports = { buildDigestMessage, generateDigestForUser };
