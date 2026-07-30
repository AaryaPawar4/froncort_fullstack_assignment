const express = require('express');
const router = express.Router();
const auditController = require('./audit.controller');
const requireAuth = require('../../middleware/requireAuth');
const requireOrgContext = require('../../middleware/requireOrgContext');

router.use(requireAuth);
router.use(requireOrgContext);

router.get('/', auditController.listAudit);
router.get('/export', auditController.exportAudit);

module.exports = router;
