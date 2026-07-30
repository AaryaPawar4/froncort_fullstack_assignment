const identityService = require('./identity.service');
const Membership = require('../../models/Membership');

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  ...(process.env.COOKIE_DOMAIN && process.env.NODE_ENV === 'production'
    ? { domain: process.env.COOKIE_DOMAIN }
    : {}),
};

async function signup(req, res, next) {
  try {
    const { email, password, displayName } = req.body;
    const user = await identityService.signup(email, password, displayName);
    
    // Assign first org membership if needed
    const memberships = await Membership.find({ userId: user._id });
    const activeOrgId = memberships.length > 0 ? memberships[0].orgId : null;

    const { accessToken, refreshToken } = await identityService.issueTokens(user, activeOrgId);

    res.cookie('accessToken', accessToken, { ...COOKIE_OPTS, path: '/' });
    res.cookie('refreshToken', refreshToken, { ...COOKIE_OPTS, path: '/api/auth' });

    res.status(201).json({ user: { id: user._id, email: user.email, displayName: user.displayName } });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await identityService.login(email, password);
    
    const memberships = await Membership.find({ userId: user._id });
    const activeOrgId = memberships.length > 0 ? memberships[0].orgId : null;

    const { accessToken, refreshToken } = await identityService.issueTokens(user, activeOrgId);

    res.cookie('accessToken', accessToken, { ...COOKIE_OPTS, path: '/' });
    res.cookie('refreshToken', refreshToken, { ...COOKIE_OPTS, path: '/api/auth' });

    res.json({ user: { id: user._id, email: user.email, displayName: user.displayName }, memberships, activeOrgId });
  } catch (error) {
    if (error.message === 'Invalid credentials') {
        res.status(401).json({ error: error.message });
    } else {
        next(error);
    }
  }
}

async function refresh(req, res, next) {
  try {
    const oldTokenId = req.cookies.refreshToken;
    if (!oldTokenId) {
      return res.status(401).json({ error: 'No refresh token' });
    }

    const { accessToken, refreshToken } = await identityService.refreshTokens(oldTokenId);

    res.cookie('accessToken', accessToken, { ...COOKIE_OPTS, path: '/' });
    res.cookie('refreshToken', refreshToken, { ...COOKIE_OPTS, path: '/api/auth' });

    res.json({ success: true });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
}

async function logout(req, res, next) {
  try {
    const oldTokenId = req.cookies.refreshToken;
    if (oldTokenId) {
      // Actually need to revoke in service.
      const RefreshToken = require('../../models/RefreshToken');
      await RefreshToken.findOneAndUpdate({ tokenId: oldTokenId }, { revoked: true });
    }
    res.clearCookie('accessToken', { ...COOKIE_OPTS, path: '/' });
    res.clearCookie('refreshToken', { ...COOKIE_OPTS, path: '/api/auth' });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

async function logoutAll(req, res, next) {
  try {
    const userId = req.user.userId;
    await identityService.logoutAll(userId);
    res.clearCookie('accessToken', { ...COOKIE_OPTS, path: '/' });
    res.clearCookie('refreshToken', { ...COOKIE_OPTS, path: '/api/auth' });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

async function switchOrg(req, res, next) {
  try {
    const { orgId } = req.body;
    const userId = req.user.userId;

    const membership = await identityService.switchOrg(userId, orgId);
    
    // get user again
    const User = require('../../models/User');
    const user = await User.findById(userId);
    
    const { accessToken, refreshToken } = await identityService.issueTokens(user, orgId);

    res.cookie('accessToken', accessToken, { ...COOKIE_OPTS, path: '/' });
    res.cookie('refreshToken', refreshToken, { ...COOKIE_OPTS, path: '/api/auth' });

    res.json({ success: true, orgRole: membership.orgRole });
  } catch (error) {
    if (error.message === 'Forbidden') {
        res.status(403).json({ error: 'Not a member of this organization' });
    } else {
        next(error);
    }
  }
}

async function me(req, res, next) {
  try {
    const { user, memberships } = await identityService.getUserWithMemberships(req.user.userId);
    const activeMembership = memberships.find(
      (m) => m.orgId?._id?.toString() === req.user.activeOrgId?.toString()
    );
    res.json({
      user,
      memberships,
      activeOrgId: req.user.activeOrgId,
      activeOrg: activeMembership?.orgId || null,
      orgRole: req.user.orgRole,
    });
  } catch (error) {
    next(error);
  }
}

async function orgMembers(req, res, next) {
  try {
    if (!req.user.activeOrgId) {
      return res.status(403).json({ error: 'Organization context required' });
    }
    const members = await identityService.getOrgMembers(req.user.activeOrgId);
    res.json(members);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  signup,
  login,
  refresh,
  logout,
  logoutAll,
  switchOrg,
  me,
  orgMembers,
};
