const express = require('express');
require('./models');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');
const { errorHandler } = require('./middleware/errorHandler');
const identityRoutes = require('./modules/identity/identity.routes');
const ticketRoutes = require('./modules/tickets/tickets.routes');
const prRoutes = require('./modules/prs/prs.routes');
const auditRoutes = require('./modules/audit/audit.routes');
const notificationRoutes = require('./modules/notifications/notifications.routes');
const connectionsRoutes = require('./modules/identity/connections.routes');
const featureFlagsRoutes = require('./modules/featureFlags/featureFlags.routes');

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', identityRoutes);
app.use('/api/session', identityRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/prs', prRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/connections', connectionsRoutes);
app.use('/api/feature-flags', featureFlagsRoutes);
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use(errorHandler);

module.exports = app;
