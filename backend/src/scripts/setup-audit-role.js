/**
 * Sets up the MongoDB audit-restricted role and user.
 * This enforces append-only at the DB level: the audit_service user
 * can only insert/find on the auditlogs collection.
 *
 * Run once after MongoDB is running:
 *   node backend/src/scripts/setup-audit-role.js
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { MongoClient } = require('mongodb');

async function setupAuditRole() {
  const client = new MongoClient('mongodb://localhost:27017');
  
  try {
    await client.connect();
    const db = client.db('unifiedplatform');
    const adminDb = client.db('admin');

    console.log('Setting up audit-restricted role and user...');

    // Drop existing role/user if they exist (idempotent)
    try {
      await db.command({ dropRole: 'auditWriter' });
      console.log('  Dropped existing auditWriter role');
    } catch (e) {
      // Role doesn't exist yet, that's fine
    }

    try {
      await db.command({ dropUser: 'audit_service' });
      console.log('  Dropped existing audit_service user');
    } catch (e) {
      // User doesn't exist yet, that's fine
    }

    // Create restricted role: only insert + find on auditlogs collection
    await db.command({
      createRole: 'auditWriter',
      privileges: [
        {
          resource: { db: 'unifiedplatform', collection: 'auditlogs' },
          actions: ['insert', 'find'],
        },
      ],
      roles: [],
    });
    console.log('  ✓ Created auditWriter role (insert + find on auditlogs only)');

    // Create user with that role
    await db.command({
      createUser: 'audit_service',
      pwd: 'audit_service_pwd',
      roles: [{ role: 'auditWriter', db: 'unifiedplatform' }],
    });
    console.log('  ✓ Created audit_service user');

    console.log('\n✅ Audit role setup complete!');
    console.log('  Connection string: mongodb://audit_service:audit_service_pwd@localhost:27017/unifiedplatform');
    
  } catch (err) {
    console.error('Setup failed:', err.message);
    // If auth is not enabled, the role/user setup won't work the same way
    // but the collections will still be created correctly
    if (err.message.includes('not authorized') || err.message.includes('requires authentication')) {
      console.log('\nNote: MongoDB auth is not enabled. The audit role enforcement');
      console.log('requires auth mode. For local dev without auth, the app-level');
      console.log('Mongoose pre-hooks still enforce append-only behavior.');
      console.log('For production, enable MongoDB auth and re-run this script.');
    }
  } finally {
    await client.close();
  }
}

setupAuditRole();
