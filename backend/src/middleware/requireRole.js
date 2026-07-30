function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.orgRole) {
      return res.status(403).json({ error: 'Role context missing' });
    }

    if (!allowedRoles.includes(req.orgRole)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }

    next();
  };
}

module.exports = requireRole;
