const express = require('express');
const router = express.Router();
const connectionsController = require('./connections.controller');
const requireAuth = require('../../middleware/requireAuth');
const requireOrgContext = require('../../middleware/requireOrgContext');
const requireRole = require('../../middleware/requireRole');

router.use(requireAuth);
router.use(requireOrgContext);

router.post('/', requireRole('ORG_ADMIN', 'PLATFORM_SUPER_ADMIN'), connectionsController.requestConnection);
router.get('/', connectionsController.listConnections);
router.patch('/:id/approve', requireRole('ORG_ADMIN', 'PLATFORM_SUPER_ADMIN'), connectionsController.approveConnection);
router.patch('/:id/revoke', requireRole('ORG_ADMIN', 'PLATFORM_SUPER_ADMIN'), connectionsController.revokeConnection);

module.exports = router;
