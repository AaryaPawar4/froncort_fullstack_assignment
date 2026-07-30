const prsService = require('./prs.service');
const auditService = require('../audit/audit.service');

async function listPRs(req, res, next) {
  try {
    const prs = await prsService.listPRs(req.orgId, req.query);
    res.json(prs);
  } catch (error) {
    next(error);
  }
}

async function getSharedPRs(req, res, next) {
  try {
    const prs = await prsService.getSharedPRs(req.user.userId);
    res.json(prs);
  } catch (error) {
    next(error);
  }
}

async function getPRById(req, res, next) {
  try {
    const pr = await prsService.getPRById(req.params.id, req.orgId, req.user.userId);
    if (!pr) {
      return res.status(404).json({ error: 'PR not found' });
    }
    res.json(pr);
  } catch (error) {
    next(error);
  }
}

async function createPR(req, res, next) {
  try {
    const pr = await prsService.createPR(req.orgId, req.user.userId, req.body);
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'pr.created',
      entityType: 'PullRequest',
      entityId: pr._id,
      metadata: req.body,
    });
    res.status(201).json(pr);
  } catch (error) {
    next(error);
  }
}

async function updatePR(req, res, next) {
  try {
    const pr = await prsService.updatePR(req.params.id, req.orgId, req.body, req.user.userId);
    if (!pr) {
      return res.status(404).json({ error: 'PR not found' });
    }
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'pr.updated',
      entityType: 'PullRequest',
      entityId: pr._id,
      metadata: req.body,
    });
    res.json(pr);
  } catch (error) {
    next(error);
  }
}

async function listVersions(req, res, next) {
  try {
    const versions = await prsService.listVersions(req.params.id, req.orgId, req.user.userId);
    res.json(versions);
  } catch (error) {
    next(error);
  }
}

async function addReviewer(req, res, next) {
  try {
    const pr = await prsService.addReviewer(req.params.id, req.orgId, req.body.userId);
    if (!pr) {
      return res.status(404).json({ error: 'PR not found' });
    }
    res.json(pr);
  } catch (error) {
    next(error);
  }
}

async function requestChanges(req, res, next) {
  try {
    const pr = await prsService.requestChanges(req.params.id, req.orgId, req.user.userId);
    if (!pr) {
      return res.status(404).json({ error: 'PR not found or you are not a reviewer' });
    }
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'pr.changes_requested',
      entityType: 'PullRequest',
      entityId: pr._id,
      metadata: {},
    });
    res.json(pr);
  } catch (error) {
    next(error);
  }
}

async function approvePR(req, res, next) {
  try {
    const pr = await prsService.approvePR(req.params.id, req.orgId, req.user.userId);
    if (!pr) {
      return res.status(404).json({ error: 'PR not found or you are not a reviewer' });
    }
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'pr.approved',
      entityType: 'PullRequest',
      entityId: pr._id,
      metadata: {},
    });
    res.json(pr);
  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({ error: error.message });
    }
    next(error);
  }
}

async function sharePR(req, res, next) {
  try {
    const { userId, targetOrgId } = req.body;
    if (!userId || !targetOrgId) {
      return res.status(400).json({ error: 'userId and targetOrgId are required' });
    }
    const share = await prsService.sharePR(req.params.id, req.orgId, req.user.userId, { userId, targetOrgId });
    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'pr.share',
      entityType: 'PullRequest',
      entityId: req.params.id,
      metadata: { sharedWithUserId: userId, targetOrgId },
    });
    res.status(201).json(share);
  } catch (error) {
    if (error.message === 'PR not found') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
}

module.exports = {
  listPRs,
  getSharedPRs,
  getPRById,
  createPR,
  updatePR,
  listVersions,
  addReviewer,
  requestChanges,
  approvePR,
  sharePR,
};
