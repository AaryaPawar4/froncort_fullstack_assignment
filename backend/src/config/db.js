const mongoose = require('mongoose');

let auditConnection = null;

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected (main)');
};

const getAuditConnection = () => {
  if (!auditConnection) {
    // In local dev the audit URI may have credentials that don't exist.
    // Fall back to main URI so the server doesn't crash.
    const auditUri = process.env.MONGO_AUDIT_URI || process.env.MONGO_URI;
    auditConnection = mongoose.createConnection(auditUri);
    auditConnection.on('connected', () => console.log('MongoDB connected (audit-restricted)'));
    auditConnection.on('error', (err) => {
      console.warn('[audit-db] Connection failed, falling back to main connection:', err.message);
      auditConnection = null;
    });
  }
  return auditConnection;
};

module.exports = { connectDB, getAuditConnection };

