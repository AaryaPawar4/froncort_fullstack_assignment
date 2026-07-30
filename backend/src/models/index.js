/**
 * Register all Mongoose models up front so populate() never hits MissingSchemaError.
 */
require('./Organization');
require('./User');
require('./Membership');
require('./OrgConnection');
require('./Ticket');
require('./TicketShare');
require('./Comment');
require('./PullRequest');
require('./PRVersion');
require('./PRShare');
require('./AuditLog');
require('./FeatureFlag');
require('./RefreshToken');
require('./Notification');
