const mongoose = require('mongoose');

let auditConnection = null;

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected (main)');
};

const getAuditConnection = () => {
  if (!auditConnection) {
    auditConnection = mongoose.createConnection(process.env.MONGO_AUDIT_URI);
    auditConnection.on('connected', () => console.log('MongoDB connected (audit-restricted)'));
    auditConnection.on('error', (err) => console.error('Audit DB connection error:', err));
  }
  return auditConnection;
};

module.exports = { connectDB, getAuditConnection };
