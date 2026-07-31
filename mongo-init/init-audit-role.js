// This script runs when MongoDB starts for the first time.
// It creates a restricted role and user that can only insert/find on auditlogs collection.
db = db.getSiblingDB('unifiedplatform');

db.createRole({
  role: 'auditWriter',
  privileges: [
    {
      resource: { db: 'unifiedplatform', collection: 'auditlogs' },
      actions: ['insert', 'find']
    }
  ],
  roles: []
});

db.createUser({
  user: 'audit_service',
  pwd: 'audit_service_pwd',
  roles: [{ role: 'auditWriter', db: 'unifiedplatform' }]
});
