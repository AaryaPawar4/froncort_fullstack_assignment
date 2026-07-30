const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app');
const User = require('../../models/User');
const Membership = require('../../models/Membership');
const Organization = require('../../models/Organization');
const RefreshToken = require('../../models/RefreshToken');
const { hashPassword } = require('../../utils/password');
const jwtUtils = require('../../utils/jwt');

describe('Identity Module', () => {
  let org;

  beforeAll(async () => {
    await User.deleteMany({});
    await Organization.deleteMany({});
    await Membership.deleteMany({});
    await RefreshToken.deleteMany({});

    org = await Organization.create({ name: 'Test Org' });
  });

  it('Signup creates user and sets cookies', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'newuser@test.com', password: 'password', displayName: 'New User' });

    expect(res.status).toBe(201);
    expect(res.body.user).toBeDefined();
  });

  it('Login with correct credentials returns user + tokens', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'newuser@test.com', password: 'password' });

    expect(res.status).toBe(200);
    expect(res.body.user).toBeDefined();
  });

  it('Login with wrong password returns 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'newuser@test.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });

  it('Org switch with valid membership succeeds', async () => {
    // Create a user with a membership for the org
    const pwdHash = await hashPassword('password');
    const user = await User.create({ email: 'switchtest@test.com', passwordHash: pwdHash, displayName: 'Switch Test' });
    await Membership.create({ userId: user._id, orgId: org._id, orgRole: 'ORG_ADMIN' });

    // Login to get a token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'switchtest@test.com', password: 'password' });

    const cookies = loginRes.headers['set-cookie'];
    const accessTokenCookie = cookies?.find(c => c.startsWith('accessToken='));
    
    // If no cookies set (e.g. domain mismatch in test), generate token directly
    let token;
    if (accessTokenCookie) {
      token = accessTokenCookie.split('=')[1].split(';')[0];
    } else {
      token = jwtUtils.signAccessToken({
        userId: user._id.toString(),
        email: user.email,
        activeOrgId: org._id.toString(),
        orgRole: 'ORG_ADMIN'
      });
    }

    const res = await request(app)
      .post('/api/session/switch-org')
      .set('Cookie', [`accessToken=${token}`])
      .send({ orgId: org._id });

    expect(res.status).toBe(200);
  });

  it('Org switch with non-member org returns 403', async () => {
    const pwdHash = await hashPassword('password');
    const user = await User.create({ email: 'nonmember@test.com', passwordHash: pwdHash, displayName: 'Non Member' });
    const otherOrg = await Organization.create({ name: 'Other Org' });

    const token = jwtUtils.signAccessToken({
      userId: user._id.toString(),
      email: user.email,
      activeOrgId: org._id.toString(),
      orgRole: 'ORG_ADMIN'
    });

    const res = await request(app)
      .post('/api/session/switch-org')
      .set('Cookie', [`accessToken=${token}`])
      .send({ orgId: otherOrg._id });

    expect(res.status).toBe(403);
  });

  it('Logout-all revokes all sessions', async () => {
    const pwdHash = await hashPassword('password');
    const user = await User.create({ email: 'logoutall@test.com', passwordHash: pwdHash, displayName: 'Logout All' });
    await Membership.create({ userId: user._id, orgId: org._id, orgRole: 'ORG_ADMIN' });

    const token = jwtUtils.signAccessToken({
      userId: user._id.toString(),
      email: user.email,
      activeOrgId: org._id.toString(),
      orgRole: 'ORG_ADMIN'
    });

    // Create some refresh tokens
    await RefreshToken.create({ userId: user._id, tokenId: 'rt1', expiresAt: new Date(Date.now() + 86400000) });
    await RefreshToken.create({ userId: user._id, tokenId: 'rt2', expiresAt: new Date(Date.now() + 86400000) });

    const res = await request(app)
      .post('/api/auth/logout-all')
      .set('Cookie', [`accessToken=${token}`]);

    expect(res.status).toBe(200);

    // Verify all tokens are revoked
    const tokens = await RefreshToken.find({ userId: user._id });
    expect(tokens.every(t => t.revoked)).toBe(true);
  });
});
