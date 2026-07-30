const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app');
const User = require('../../models/User');
const Organization = require('../../models/Organization');
const Membership = require('../../models/Membership');
const Ticket = require('../../models/Ticket');
const { hashPassword } = require('../../utils/password');
const jwtUtils = require('../../utils/jwt');

describe('BOLA Prevention', () => {
  let userA, userB;
  let orgA, orgB;
  let ticketA, ticketB;
  let tokenA;

  beforeAll(async () => {
    // Clean up
    await User.deleteMany({});
    await Organization.deleteMany({});
    await Membership.deleteMany({});
    await Ticket.deleteMany({});

    // Create Orgs
    orgA = await Organization.create({ name: 'Org A' });
    orgB = await Organization.create({ name: 'Org B' });

    // Create Users with hashed passwords
    const pwdHash = await hashPassword('password');
    userA = await User.create({ email: 'userA@test.com', passwordHash: pwdHash, displayName: 'User A' });
    userB = await User.create({ email: 'userB@test.com', passwordHash: pwdHash, displayName: 'User B' });

    // Create Memberships
    await Membership.create({ userId: userA._id, orgId: orgA._id, orgRole: 'ORG_ADMIN' });
    await Membership.create({ userId: userB._id, orgId: orgB._id, orgRole: 'ORG_ADMIN' });

    // Create Tickets
    ticketA = await Ticket.create({
      orgId: orgA._id,
      createdById: userA._id,
      title: 'Ticket A',
      description: 'Desc A'
    });
    ticketB = await Ticket.create({
      orgId: orgB._id,
      createdById: userB._id,
      title: 'Ticket B',
      description: 'Desc B'
    });

    // Generate token for userA with orgA context
    tokenA = jwtUtils.signAccessToken({
      userId: userA._id.toString(),
      email: userA.email,
      activeOrgId: orgA._id.toString(),
      orgRole: 'ORG_ADMIN'
    });
  });

  it('GET /api/tickets/:ticketBId with userA auth returns 404', async () => {
    const res = await request(app)
      .get(`/api/tickets/${ticketB._id}`)
      .set('Cookie', [`accessToken=${tokenA}`]);

    expect([403, 404]).toContain(res.status);
  });

  it('PATCH /api/tickets/:ticketBId with userA auth returns 404', async () => {
    const res = await request(app)
      .patch(`/api/tickets/${ticketB._id}`)
      .set('Cookie', [`accessToken=${tokenA}`])
      .send({ status: 'closed' });

    expect([403, 404]).toContain(res.status);
  });

  it('DELETE /api/tickets/:ticketBId with userA auth returns 404', async () => {
    const res = await request(app)
      .delete(`/api/tickets/${ticketB._id}`)
      .set('Cookie', [`accessToken=${tokenA}`]);

    expect([403, 404]).toContain(res.status);
  });

  it('GET /api/tickets with userA auth returns only orgA tickets', async () => {
    const res = await request(app)
      .get(`/api/tickets`)
      .set('Cookie', [`accessToken=${tokenA}`]);

    expect(res.status).toBe(200);
    const tickets = Array.isArray(res.body) ? res.body : res.body.tickets || [];
    expect(tickets.length).toBe(1);
    expect(tickets[0]._id.toString()).toBe(ticketA._id.toString());
  });
});
