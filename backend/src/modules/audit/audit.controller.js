const { stringify } = require('csv-stringify/sync');
const AuditLog = require('../../models/AuditLog');

function buildQuery(req) {
  const { user, action, from, to } = req.query;
  const query = { orgId: req.orgId };
  if (user) query.actorUserId = user;
  if (action) query.action = action;
  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) query.createdAt.$lte = new Date(to);
  }
  return query;
}

async function listAudit(req, res, next) {
  try {
    const { page = 1, limit = 50 } = req.query;
    const query = buildQuery(req);

    const logs = await AuditLog.find(query)
      .populate('actorUserId', 'email displayName')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json(logs);
  } catch (error) {
    next(error);
  }
}

async function exportAudit(req, res, next) {
  try {
    const query = buildQuery(req);
    const logs = await AuditLog.find(query)
      .populate('actorUserId', 'email displayName')
      .sort({ createdAt: -1 })
      .limit(1000);

    const rows = logs.map((log) => ({
      timestamp: log.createdAt.toISOString(),
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId?.toString() || '',
      actor: log.actorUserId?.email || '',
      metadata: JSON.stringify(log.metadata || {}),
    }));

    const csv = stringify(rows, { header: true });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="audit-log.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
}

module.exports = { listAudit, exportAudit };
