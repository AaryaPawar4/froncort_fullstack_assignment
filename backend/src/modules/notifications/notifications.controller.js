const notificationsService = require('./notifications.service');

async function listNotifications(req, res, next) {
  try {
    const notifications = await notificationsService.listNotifications(req.user.userId);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
}

async function markAsRead(req, res, next) {
  try {
    const notification = await notificationsService.markAsRead(req.user.userId, req.params.id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    res.json(notification);
  } catch (error) {
    next(error);
  }
}

module.exports = { listNotifications, markAsRead };
