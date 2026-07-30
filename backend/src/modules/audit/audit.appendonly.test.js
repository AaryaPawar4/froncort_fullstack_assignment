const AuditLog = require('../../models/AuditLog');
const Organization = require('../../models/Organization');
const User = require('../../models/User');

describe('AuditLog append-only enforcement', () => {
  let org;
  let user;
  let logId;

  beforeAll(async () => {
    org = await Organization.create({ name: 'Audit Test Org' });
    user = await User.create({
      email: 'audit-test@example.com',
      passwordHash: 'hash',
      displayName: 'Audit Tester',
    });
    const log = await AuditLog.create({
      orgId: org._id,
      actorUserId: user._id,
      action: 'test.action',
      entityType: 'Test',
    });
    logId = log._id;
  });

  it('rejects updateOne on audit logs', async () => {
    await expect(
      AuditLog.updateOne({ _id: logId }, { action: 'tampered' })
    ).rejects.toThrow(/append-only/i);
  });

  it('rejects deleteOne on audit logs', async () => {
    await expect(AuditLog.deleteOne({ _id: logId })).rejects.toThrow(/append-only/i);
  });

  it('rejects findOneAndUpdate on audit logs', async () => {
    await expect(
      AuditLog.findOneAndUpdate({ _id: logId }, { action: 'tampered' })
    ).rejects.toThrow(/append-only/i);
  });
});
