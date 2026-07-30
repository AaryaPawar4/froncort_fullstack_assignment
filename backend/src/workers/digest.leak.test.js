const Organization = require('../models/Organization');
const User = require('../models/User');
const Membership = require('../models/Membership');
const Ticket = require('../models/Ticket');
const { buildDigestMessage } = require('./digest.service');

describe('Digest cross-org leak prevention', () => {
  let orgA;
  let orgB;
  let userA;
  let secretTitle;

  beforeAll(async () => {
    orgA = await Organization.create({ name: 'Digest Org A' });
    orgB = await Organization.create({ name: 'Digest Org B' });
    userA = await User.create({
      email: 'digest-a@test.com',
      passwordHash: 'hash',
      displayName: 'User A',
    });
    await Membership.create({ userId: userA._id, orgId: orgA._id, orgRole: 'SUPPORT_AGENT' });
    secretTitle = 'SECRET-ORG-B-TICKET-XYZ-999';
    await Ticket.create({
      orgId: orgB._id,
      title: secretTitle,
      description: 'Org B only',
      createdById: userA._id,
      assigneeId: userA._id,
      status: 'open',
    });
    await Ticket.create({
      orgId: orgA._id,
      title: 'Org A assigned ticket',
      description: 'Visible',
      createdById: userA._id,
      assigneeId: userA._id,
      status: 'open',
    });
    const FeatureFlag = require('../models/FeatureFlag');
    await FeatureFlag.create({ orgId: orgA._id, key: 'ai_digest', enabled: true });
  });

  it('digest message for org A user must not contain org B ticket titles', async () => {
    const message = await buildDigestMessage(userA._id, orgA._id);
    expect(message).toBeTruthy();
    expect(message).not.toContain(secretTitle);
    expect(message).not.toContain('SECRET-ORG-B');
  });
});
