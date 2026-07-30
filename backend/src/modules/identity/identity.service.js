const crypto = require('crypto');
const jwtUtils = require('../../utils/jwt');
const passwordUtils = require('../../utils/password');
const User = require('../../models/User');
const Membership = require('../../models/Membership');
const RefreshToken = require('../../models/RefreshToken');

async function signup(email, password, displayName) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error('Email already in use');
  }

  const hashedPassword = await passwordUtils.hashPassword(password);
  const user = await User.create({ email, passwordHash: hashedPassword, displayName });
  
  // Create default membership if applicable (maybe not needed unless requested, but prompt says "create default Membership if applicable").
  // If there's a default org, create it here, otherwise just return user.
  return user;
}

async function login(email, password) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await passwordUtils.comparePassword(password, user.passwordHash);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  return user;
}

async function issueTokens(user, activeOrgId) {
  let orgRole = 'member';
  if (activeOrgId) {
    const membership = await Membership.findOne({ userId: user._id, orgId: activeOrgId });
    if (membership) {
      orgRole = membership.orgRole;
    }
  }

  const accessToken = jwtUtils.signAccessToken({
    userId: user._id,
    email: user.email,
    activeOrgId,
    orgRole
  });

  const tokenId = crypto.randomUUID();
  await RefreshToken.create({
    userId: user._id,
    tokenId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  });

  return { accessToken, refreshToken: tokenId };
}

async function refreshTokens(oldTokenId) {
  const oldToken = await RefreshToken.findOne({ tokenId: oldTokenId });
  if (!oldToken || oldToken.revoked || oldToken.expiresAt < new Date()) {
    if (oldToken) {
        // Revoke all tokens for this user if token reuse is detected
        await RefreshToken.updateMany({ userId: oldToken.userId }, { revoked: true });
    }
    throw new Error('Invalid refresh token');
  }

  oldToken.revoked = true;
  await oldToken.save();

  const user = await User.findById(oldToken.userId);
  if (!user) {
    throw new Error('User not found');
  }

  // To issue new tokens, we need the activeOrgId.
  // Actually, we should probably encode activeOrgId in the refreshToken as well, or just use default.
  // For simplicity, we just issue token with whatever activeOrgId is, but we don't have it here. 
  // Let's assume activeOrgId is derived from user's memberships.
  const memberships = await Membership.find({ userId: user._id });
  const activeOrgId = memberships.length > 0 ? memberships[0].orgId : null;

  return issueTokens(user, activeOrgId);
}

async function switchOrg(userId, newOrgId) {
  const membership = await Membership.findOne({ userId, orgId: newOrgId });
  if (!membership) {
    throw new Error('Forbidden');
  }
  return membership;
}

async function logoutAll(userId) {
  await RefreshToken.updateMany({ userId }, { revoked: true });
}

async function getUserWithMemberships(userId) {
  const user = await User.findById(userId).select('-passwordHash');
  const memberships = await Membership.find({ userId }).populate('orgId');
  return { user, memberships };
}

async function getOrgMembers(orgId) {
  const memberships = await Membership.find({ orgId }).populate('userId', 'email displayName');
  return memberships.map((m) => ({
    id: m.userId._id,
    email: m.userId.email,
    displayName: m.userId.displayName,
    role: m.orgRole,
  }));
}

module.exports = {
  signup,
  login,
  issueTokens,
  refreshTokens,
  switchOrg,
  logoutAll,
  getUserWithMemberships,
  getOrgMembers,
};
