const cron = require('node-cron');
const Membership = require('../models/Membership');
const { generateDigestForUser } = require('./digest.service');

async function runDigestJob() {
  try {
    const memberships = await Membership.find({
      orgRole: { $in: ['ORG_ADMIN', 'SUPPORT_AGENT', 'REVIEWER_APPROVER', 'PLATFORM_SUPER_ADMIN'] },
    });

    for (const membership of memberships) {
      await generateDigestForUser(membership.userId, membership.orgId);
    }
    console.log('[digest] Job completed');
  } catch (error) {
    console.error('[digest] Job failed:', error.message);
  }
}

function startDigestWorker() {
  const intervalHours = Number(process.env.DIGEST_INTERVAL_HOURS || 24);
  if (intervalHours >= 24) {
    cron.schedule('0 8 * * *', runDigestJob);
  } else {
    cron.schedule(`0 */${Math.max(1, intervalHours)} * * *`, runDigestJob);
  }
  setTimeout(runDigestJob, 15000);
  console.log('[digest] Worker scheduled');
}

module.exports = { startDigestWorker, runDigestJob };
