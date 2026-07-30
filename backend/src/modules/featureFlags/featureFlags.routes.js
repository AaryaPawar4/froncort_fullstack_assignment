const express = require('express');
const router = express.Router();
const FeatureFlag = require('../../models/FeatureFlag');
const requireAuth = require('../../middleware/requireAuth');
const requireOrgContext = require('../../middleware/requireOrgContext');

router.use(requireAuth);
router.use(requireOrgContext);

router.get('/', async (req, res, next) => {
  try {
    const flags = await FeatureFlag.find({ orgId: req.orgId });
    res.json(flags);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
