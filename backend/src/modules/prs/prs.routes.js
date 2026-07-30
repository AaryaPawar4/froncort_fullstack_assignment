const express = require('express');
const router = express.Router();
const prsController = require('./prs.controller');
const requireAuth = require('../../middleware/requireAuth');
const requireOrgContext = require('../../middleware/requireOrgContext');
const requireRole = require('../../middleware/requireRole');

const reviewRoles = ['REVIEWER_APPROVER', 'ORG_ADMIN', 'PLATFORM_SUPER_ADMIN'];

router.use(requireAuth);

router.get('/shared', prsController.getSharedPRs);

router.use(requireOrgContext);

router.get('/', prsController.listPRs);
router.post('/', requireRole(...reviewRoles), prsController.createPR);
router.get('/:id', prsController.getPRById);
router.patch('/:id', requireRole(...reviewRoles), prsController.updatePR);
router.get('/:id/versions', prsController.listVersions);
router.post('/:id/reviewers', requireRole(...reviewRoles), prsController.addReviewer);
router.post('/:id/request-changes', requireRole(...reviewRoles), prsController.requestChanges);
router.post('/:id/approve', requireRole(...reviewRoles), prsController.approvePR);
router.post('/:id/share', requireRole(...reviewRoles), prsController.sharePR);

module.exports = router;
