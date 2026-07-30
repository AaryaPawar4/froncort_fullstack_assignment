const Membership = require('../models/Membership');

async function requireOrgContext(req, res, next) {
  try {
    if (!req.user || !req.user.activeOrgId) {
      return res.status(403).json({ error: 'Organization context required' });
    }

    const { userId, activeOrgId } = req.user;
    
    // Verify Membership exists
    const membership = await Membership.findOne({ userId, orgId: activeOrgId });
    if (!membership) {
      return res.status(403).json({ error: 'Forbidden: You are not a member of this organization' });
    }

    req.orgId = activeOrgId;
    req.orgRole = membership.orgRole;
    
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = requireOrgContext;
