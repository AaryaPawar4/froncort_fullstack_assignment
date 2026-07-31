/**
 * Seed script for UnifiedPlatform
 * Creates: 2 orgs, 1 accepted OrgConnection, 5 users across roles,
 * sample tickets/PRs, 1 cross-org shared ticket, audit log entries,
 * and feature flags.
 *
 * Run: node backend/src/scripts/seed.js  (from project root)
 *   or: npm run seed                      (from backend/)
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
require('../models');
const mongoose = require('mongoose');
const { hashPassword } = require('../utils/password');

// Models
const Organization = require('../models/Organization');
const User = require('../models/User');
const Membership = require('../models/Membership');
const OrgConnection = require('../models/OrgConnection');
const Ticket = require('../models/Ticket');
const TicketShare = require('../models/TicketShare');
const Comment = require('../models/Comment');
const PullRequest = require('../models/PullRequest');
const PRVersion = require('../models/PRVersion');
const AuditLog = require('../models/AuditLog');
const FeatureFlag = require('../models/FeatureFlag');
const RefreshToken = require('../models/RefreshToken');
const Notification = require('../models/Notification');

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Dropping existing data...');

  // Clear all collections
  // AuditLog.deleteMany is blocked by append-only hooks, so we drop it natively
  await Promise.all([
    Organization.deleteMany({}),
    User.deleteMany({}),
    Membership.deleteMany({}),
    OrgConnection.deleteMany({}),
    Ticket.deleteMany({}),
    TicketShare.deleteMany({}),
    Comment.deleteMany({}),
    PullRequest.deleteMany({}),
    PRVersion.deleteMany({}),
    mongoose.connection.db.collection('auditlogs').drop().catch(() => {}),
    FeatureFlag.deleteMany({}),
    RefreshToken.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  // ── Organizations ──────────────────────────────────────────────
  console.log('Creating organizations...');
  const [orgAcme, orgGlobotech] = await Organization.insertMany([
    { name: 'Acme Corp' },
    { name: 'Globotech Industries' },
  ]);

  // ── Users ──────────────────────────────────────────────────────
  console.log('Creating users...');
  const defaultPwd = await hashPassword('password123');

  const [alice, bob, carol, dave, eve] = await User.insertMany([
    { email: 'alice@acme.com', passwordHash: defaultPwd, displayName: 'Alice Johnson' },
    { email: 'bob@acme.com', passwordHash: defaultPwd, displayName: 'Bob Smith' },
    { email: 'carol@globotech.com', passwordHash: defaultPwd, displayName: 'Carol Williams' },
    { email: 'dave@globotech.com', passwordHash: defaultPwd, displayName: 'Dave Brown' },
    { email: 'eve@admin.com', passwordHash: defaultPwd, displayName: 'Eve (Super Admin)' },
  ]);

  // ── Memberships ────────────────────────────────────────────────
  console.log('Creating memberships...');
  await Membership.insertMany([
    // Acme Corp
    { userId: alice._id, orgId: orgAcme._id, orgRole: 'ORG_ADMIN' },
    { userId: bob._id, orgId: orgAcme._id, orgRole: 'SUPPORT_AGENT' },
    // Globotech Industries
    { userId: carol._id, orgId: orgGlobotech._id, orgRole: 'ORG_ADMIN' },
    { userId: dave._id, orgId: orgGlobotech._id, orgRole: 'REVIEWER_APPROVER' },
    // Eve is super admin in both orgs
    { userId: eve._id, orgId: orgAcme._id, orgRole: 'PLATFORM_SUPER_ADMIN' },
    { userId: eve._id, orgId: orgGlobotech._id, orgRole: 'PLATFORM_SUPER_ADMIN' },
    // Carol also has a CROSS_ORG_GUEST membership at Acme (for shared tickets)
    // This will be created after the OrgConnection is established
  ]);

  // ── Org Connection ─────────────────────────────────────────────
  console.log('Creating org connection...');
  const connection = await OrgConnection.create({
    orgAId: orgAcme._id,
    orgBId: orgGlobotech._id,
    status: 'APPROVED',
    requestedBy: alice._id,
  });

  // Now add Carol as a cross-org guest at Acme
  await Membership.create({
    userId: carol._id,
    orgId: orgAcme._id,
    orgRole: 'CROSS_ORG_GUEST',
  });

  // ── Tickets (Acme) ────────────────────────────────────────────
  console.log('Creating tickets...');
  const acmeTickets = await Ticket.insertMany([
    {
      orgId: orgAcme._id,
      title: 'Login page shows blank screen on Safari',
      description: 'Users on Safari 16.x report a white screen after entering credentials. Console shows a CORS error.',
      status: 'open',
      priority: 'critical',
      assigneeId: bob._id,
      createdById: alice._id,
    },
    {
      orgId: orgAcme._id,
      title: 'Update billing FAQ section',
      description: 'Several customers have asked about the new pricing tiers. Update the FAQ to reflect Q3 changes.',
      status: 'in-progress',
      priority: 'medium',
      assigneeId: bob._id,
      createdById: alice._id,
    },
    {
      orgId: orgAcme._id,
      title: 'Add dark mode to customer portal',
      description: 'Feature request from enterprise clients. Should respect OS-level preference.',
      status: 'open',
      priority: 'low',
      assigneeId: null,
      createdById: bob._id,
    },
  ]);

  // ── Tickets (Globotech) ────────────────────────────────────────
  const globoTickets = await Ticket.insertMany([
    {
      orgId: orgGlobotech._id,
      title: 'API rate limiting returns wrong error code',
      description: 'Expecting 429 but getting 500 when rate limit is exceeded on /api/v2/widgets.',
      status: 'open',
      priority: 'high',
      assigneeId: dave._id,
      createdById: carol._id,
    },
    {
      orgId: orgGlobotech._id,
      title: 'Onboarding email template broken',
      description: 'HTML rendering issue in Outlook clients, buttons not clickable.',
      status: 'resolved',
      priority: 'medium',
      assigneeId: carol._id,
      createdById: dave._id,
    },
  ]);

  // ── Cross-org Ticket Share ─────────────────────────────────────
  console.log('Creating cross-org ticket share...');
  const sharedTicket = acmeTickets[0]; // Safari bug shared with Carol at Globotech
  await TicketShare.create({
    ticketId: sharedTicket._id,
    sharedWithUserId: carol._id,
    sharedWithOrgId: orgGlobotech._id,
    sharedByUserId: alice._id,
  });

  // ── Comments ───────────────────────────────────────────────────
  console.log('Creating comments...');
  await Comment.insertMany([
    {
      ticketId: acmeTickets[0]._id,
      orgId: orgAcme._id,
      authorId: bob._id,
      body: 'I can reproduce this on Safari 16.4. Investigating the CORS preflight configuration.',
    },
    {
      ticketId: acmeTickets[0]._id,
      orgId: orgAcme._id,
      authorId: alice._id,
      body: 'This is blocking 3 enterprise clients. Please prioritize.',
    },
    {
      ticketId: acmeTickets[0]._id,
      orgId: orgGlobotech._id, // Cross-org comment by Carol (via share)
      authorId: carol._id,
      body: 'We saw a similar issue last quarter — it was a missing Access-Control-Allow-Headers for the auth token.',
    },
    {
      ticketId: globoTickets[0]._id,
      orgId: orgGlobotech._id,
      authorId: dave._id,
      body: 'The rate limiter middleware is catching the error before our custom handler. Fixing now.',
    },
  ]);

  // ── Pull Requests (Acme) ───────────────────────────────────────
  console.log('Creating pull requests...');
  const acmePRs = await PullRequest.insertMany([
    {
      orgId: orgAcme._id,
      title: 'Fix CORS headers for Safari compatibility',
      description: 'Adds missing Access-Control-Allow-Headers and fixes preflight handling for Safari 16.x.',
      status: 'in-review',
      authorId: bob._id,
      requiredApprovals: 1,
      reviewers: [
        { userId: alice._id, decision: 'pending' },
      ],
    },
    {
      orgId: orgAcme._id,
      title: 'Refactor billing module for new pricing tiers',
      description: 'Restructures the billing calculation engine to support tiered pricing introduced in Q3.',
      status: 'approved',
      authorId: alice._id,
      requiredApprovals: 1,
      reviewers: [
        { userId: bob._id, decision: 'approved', reviewedAt: new Date() },
      ],
    },
  ]);

  // ── Pull Requests (Globotech) ──────────────────────────────────
  const globoPRs = await PullRequest.insertMany([
    {
      orgId: orgGlobotech._id,
      title: 'Fix rate limiter error codes',
      description: 'Updates rate limiter middleware to return 429 instead of 500 when limits are exceeded.',
      status: 'draft',
      authorId: dave._id,
      requiredApprovals: 2,
      reviewers: [
        { userId: carol._id, decision: 'pending' },
      ],
    },
  ]);

  // ── PR Versions ────────────────────────────────────────────────
  console.log('Creating PR versions...');
  await PRVersion.insertMany([
    {
      prId: acmePRs[0]._id,
      versionNum: 1,
      title: 'Fix CORS headers for Safari compatibility',
      description: 'Adds missing Access-Control-Allow-Headers and fixes preflight handling for Safari 16.x.',
      diff: {
        files: ['src/middleware/cors.js'],
        additions: 12,
        deletions: 3,
        summary: 'Added Safari-specific headers to CORS middleware config',
      },
    },
  ]);

  // ── Feature Flags ──────────────────────────────────────────────
  console.log('Creating feature flags...');
  await FeatureFlag.insertMany([
    { orgId: orgAcme._id, key: 'dark_mode', enabled: false },
    { orgId: orgAcme._id, key: 'ai_digest', enabled: true },
    { orgId: orgAcme._id, key: 'ticket_attachments', enabled: true },
    { orgId: orgGlobotech._id, key: 'dark_mode', enabled: true },
    { orgId: orgGlobotech._id, key: 'ai_digest', enabled: true },
    { orgId: orgGlobotech._id, key: 'ticket_attachments', enabled: false },
  ]);

  // ── Audit Logs ─────────────────────────────────────────────────
  console.log('Creating audit log entries...');
  await AuditLog.insertMany([
    {
      orgId: orgAcme._id,
      actorUserId: alice._id,
      action: 'ticket.create',
      entityType: 'Ticket',
      entityId: acmeTickets[0]._id,
      metadata: { title: acmeTickets[0].title },
    },
    {
      orgId: orgAcme._id,
      actorUserId: alice._id,
      action: 'ticket.create',
      entityType: 'Ticket',
      entityId: acmeTickets[1]._id,
      metadata: { title: acmeTickets[1].title },
    },
    {
      orgId: orgAcme._id,
      actorUserId: bob._id,
      action: 'ticket.create',
      entityType: 'Ticket',
      entityId: acmeTickets[2]._id,
      metadata: { title: acmeTickets[2].title },
    },
    {
      orgId: orgAcme._id,
      actorUserId: alice._id,
      action: 'ticket.share',
      entityType: 'Ticket',
      entityId: acmeTickets[0]._id,
      metadata: { sharedWith: carol.email, targetOrg: orgGlobotech.name },
    },
    {
      orgId: orgGlobotech._id,
      actorUserId: carol._id,
      action: 'ticket.create',
      entityType: 'Ticket',
      entityId: globoTickets[0]._id,
      metadata: { title: globoTickets[0].title },
    },
    {
      orgId: orgAcme._id,
      actorUserId: alice._id,
      action: 'org.connection.request',
      entityType: 'OrgConnection',
      entityId: connection._id,
      metadata: { targetOrg: orgGlobotech.name },
    },
    {
      orgId: orgAcme._id,
      actorUserId: bob._id,
      action: 'pr.create',
      entityType: 'PullRequest',
      entityId: acmePRs[0]._id,
      metadata: { title: acmePRs[0].title },
    },
    {
      orgId: orgGlobotech._id,
      actorUserId: dave._id,
      action: 'pr.create',
      entityType: 'PullRequest',
      entityId: globoPRs[0]._id,
      metadata: { title: globoPRs[0].title },
    },
  ]);

  // ── Notifications ──────────────────────────────────────────────
  console.log('Creating notifications...');
  await Notification.insertMany([
    {
      userId: alice._id,
      orgId: orgAcme._id,
      type: 'digest',
      title: 'Daily digest',
      body: 'You have 2 open tickets in Acme Corp.',
      read: false,
    },
    {
      userId: bob._id,
      orgId: orgAcme._id,
      type: 'assignment',
      title: 'Ticket assigned',
      body: 'Login page shows blank screen on Safari has been assigned to you.',
      read: false,
    },
    {
      userId: dave._id,
      orgId: orgGlobotech._id,
      type: 'digest',
      title: 'Daily digest',
      body: '1 PR is awaiting your review.',
      read: true,
    },
  ]);

  // ── Summary ────────────────────────────────────────────────────
  console.log('\n✅ Seed complete!\n');
  console.log('Organizations:');
  console.log(`  • ${orgAcme.name} (${orgAcme._id})`);
  console.log(`  • ${orgGlobotech.name} (${orgGlobotech._id})`);
  console.log(`\nOrgConnection: ${orgAcme.name} ↔ ${orgGlobotech.name} [APPROVED]`);
  console.log('\nUsers (all password: "password123"):');
  console.log(`  • alice@acme.com     — ORG_ADMIN @ Acme`);
  console.log(`  • bob@acme.com       — SUPPORT_AGENT @ Acme`);
  console.log(`  • carol@globotech.com — ORG_ADMIN @ Globotech, CROSS_ORG_GUEST @ Acme`);
  console.log(`  • dave@globotech.com  — REVIEWER_APPROVER @ Globotech`);
  console.log(`  • eve@admin.com       — PLATFORM_SUPER_ADMIN @ both orgs`);
  console.log(`\nTickets: ${acmeTickets.length} (Acme) + ${globoTickets.length} (Globotech)`);
  console.log(`Cross-org share: "${sharedTicket.title}" shared with carol@globotech.com`);
  console.log(`PRs: ${acmePRs.length} (Acme) + ${globoPRs.length} (Globotech)`);
  console.log(`Audit log entries: 8`);
  console.log(`Feature flags: 6 (3 per org)\n`);

  await mongoose.disconnect();
  console.log('Disconnected from MongoDB.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
