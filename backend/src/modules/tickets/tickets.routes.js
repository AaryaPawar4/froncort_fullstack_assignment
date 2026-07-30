const express = require('express');
const router = express.Router();
const ticketsController = require('./tickets.controller');
const requireAuth = require('../../middleware/requireAuth');
const requireOrgContext = require('../../middleware/requireOrgContext');

// Use middleware for all routes in this router
router.use(requireAuth);

router.get('/shared', ticketsController.getSharedTickets);

// Apply org context to standard ticket routes
router.use(requireOrgContext);

router.get('/', ticketsController.listTickets);
router.post('/', ticketsController.createTicket);
router.get('/:id', ticketsController.getTicketById);
router.patch('/:id', ticketsController.updateTicket);
router.delete('/:id', ticketsController.deleteTicket);

router.get('/:id/comments', ticketsController.listComments);
router.post('/:id/comments', ticketsController.addComment);
router.post('/:id/share', ticketsController.shareTicket);

module.exports = router;
