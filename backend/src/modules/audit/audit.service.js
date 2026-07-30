const AuditLog = require('../../models/AuditLog');

async function writeAudit({ orgId, actorUserId, action, entityType, entityId, metadata }) {
  return AuditLog.create({ orgId, actorUserId, action, entityType, entityId, metadata });
}

module.exports = { writeAudit };
