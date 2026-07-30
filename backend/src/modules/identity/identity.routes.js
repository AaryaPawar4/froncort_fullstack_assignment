const express = require('express');
const router = express.Router();
const identityController = require('./identity.controller');
const requireAuth = require('../../middleware/requireAuth');

router.post('/signup', identityController.signup);
router.post('/login', identityController.login);
router.post('/refresh', identityController.refresh);
router.post('/logout', identityController.logout);
router.post('/logout-all', requireAuth, identityController.logoutAll);
// Using /api/auth or /api/session depending on app.js. The requirements say:
// POST /api/session/switch-org
// GET /api/session/me
router.post('/switch-org', requireAuth, identityController.switchOrg);
router.get('/me', requireAuth, identityController.me);
router.get('/org-members', requireAuth, identityController.orgMembers);

module.exports = router;
