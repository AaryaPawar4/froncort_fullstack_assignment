const FeatureFlag = require('../../models/FeatureFlag');

function checkFeatureFlag(flagKey) {
  return async (req, res, next) => {
    try {
      const flag = await FeatureFlag.findOne({ orgId: req.orgId, key: flagKey });
      if (!flag || !flag.enabled) {
        return res.status(403).json({ error: `Feature '${flagKey}' is not enabled for your organization` });
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = { checkFeatureFlag };
