const request = require('supertest');
const app = require('../../app');
const Organization = require('../../models/Organization');
const User = require('../../models/User');
const Membership = require('../../models/Membership');
const PullRequest = require('../../models/PullRequest');
const { hashPassword } = require('../../utils/password');
const jwtUtils = require('../../utils/jwt');

describe('PR module', () => {
  let org;
  let user;
  let token;

  beforeAll(async () => {
    await PullRequest.deleteMany({});
    await Membership.deleteMany({});
    await User.deleteMany({});
    await Organization.deleteMany({});

    org = await Organization.create({ name: 'PR Test Org' });
    const passwordHash = await hashPassword('password123');
    user = await User.create({ email: 'pr-user@test.com', passwordHash, displayName: 'PR User' });
    await Membership.create({ userId: user._id, orgId: org._id, orgRole: 'REVIEWER_APPROVER' });

    token = jwtUtils.signAccessToken({
      userId: user._id.toString(),
      email: user.email,
      activeOrgId: org._id.toString(),
      orgRole: 'REVIEWER_APPROVER',
    });
  });

  it('creates a PR and records a version after review begins', async () => {
    const createRes = await request(app)
      .post('/api/prs')
      .set('Cookie', [`accessToken=${token}`])
      .send({
        title: 'Add onboarding analytics',
        description: 'Tracks onboarding funnel',
        requiredApprovals: 2,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.title).toBe('Add onboarding analytics');

    const prId = createRes.body._id;
    const updateRes = await request(app)
      .patch(`/api/prs/${prId}`)
      .set('Cookie', [`accessToken=${token}`])
      .send({ status: 'in-review' });

    expect(updateRes.status).toBe(200);

    const versionsRes = await request(app)
      .get(`/api/prs/${prId}/versions`)
      .set('Cookie', [`accessToken=${token}`]);

    expect(versionsRes.status).toBe(200);
    expect(versionsRes.body.length).toBeGreaterThan(0);
  });
});
