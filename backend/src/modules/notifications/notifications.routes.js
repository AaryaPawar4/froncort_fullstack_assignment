const express = require('express');
const router = express.Router();
const notificationsController = require('./notifications.controller');
const requireAuth = require('../../middleware/requireAuth');

router.use(requireAuth);
router.get('/', notificationsController.listNotifications);
router.post('/:id/read', notificationsController.markAsRead);

module.exports = router;
