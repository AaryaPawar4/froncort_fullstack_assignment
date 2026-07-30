const Notification = require('../../models/Notification');

async function listNotifications(userId) {
  return Notification.find({ userId }).sort({ createdAt: -1 });
}

async function markAsRead(userId, notificationId) {
  return Notification.findOneAndUpdate({ userId, _id: notificationId }, { read: true }, { new: true });
}

module.exports = { listNotifications, markAsRead };
