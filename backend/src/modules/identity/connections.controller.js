const OrgConnection = require('../../models/OrgConnection');
const auditService = require('../audit/audit.service');

async function requestConnection(req, res, next) {
  try {
    const { targetOrgId } = req.body;
    if (req.orgId === targetOrgId) {
      return res.status(400).json({ error: 'Cannot connect to own org' });
    }
    
    // Check if connection already exists
    let connection = await OrgConnection.findOne({
      $or: [
        { orgAId: req.orgId, orgBId: targetOrgId },
        { orgAId: targetOrgId, orgBId: req.orgId }
      ]
    });

    if (connection) {
      return res.status(400).json({ error: 'Connection already exists or requested' });
    }

    connection = await OrgConnection.create({
      orgAId: req.orgId,
      orgBId: targetOrgId,
      status: 'REQUESTED',
      requestedBy: req.user.userId
    });

    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'connection.requested',
      entityType: 'OrgConnection',
      entityId: connection._id,
      metadata: { targetOrgId }
    });

    res.status(201).json(connection);
  } catch (error) {
    next(error);
  }
}

async function listConnections(req, res, next) {
  try {
    const connections = await OrgConnection.find({
      $or: [{ orgAId: req.orgId }, { orgBId: req.orgId }]
    }).populate('orgAId', 'name').populate('orgBId', 'name');
    res.json(connections);
  } catch (error) {
    next(error);
  }
}

async function approveConnection(req, res, next) {
  try {
    const connection = await OrgConnection.findOne({ _id: req.params.id, orgBId: req.orgId, status: 'REQUESTED' });
    if (!connection) {
      return res.status(404).json({ error: 'Connection request not found' });
    }

    connection.status = 'APPROVED';
    await connection.save();

    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'connection.approved',
      entityType: 'OrgConnection',
      entityId: connection._id,
      metadata: { requestedByOrgId: connection.orgAId }
    });

    res.json(connection);
  } catch (error) {
    next(error);
  }
}

async function revokeConnection(req, res, next) {
  try {
    const connection = await OrgConnection.findOne({
      _id: req.params.id,
      $or: [{ orgAId: req.orgId }, { orgBId: req.orgId }]
    });

    if (!connection) {
      return res.status(404).json({ error: 'Connection not found' });
    }

    connection.status = 'REVOKED';
    await connection.save();

    await auditService.writeAudit({
      orgId: req.orgId,
      actorUserId: req.user.userId,
      action: 'connection.revoked',
      entityType: 'OrgConnection',
      entityId: connection._id,
      metadata: {}
    });

    res.json(connection);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requestConnection,
  listConnections,
  approveConnection,
  revokeConnection
};
