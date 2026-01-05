const express = require('express');
const router = express.Router();

const eventsController = require('@controllers/eventsController');
const participantsController = require('@controllers/participantsController');

router.get('/', eventsController.getEvents);
router.post('/', eventsController.createEvent);

router.get('/:id', eventsController.getEventById);
router.patch('/:id', eventsController.updateEvent);
router.post('/:id/join', participantsController.toggleJoinEvent);
router.get('/:id/status', participantsController.getParticipantStatus);
router.delete('/:id', eventsController.deleteEvent);

module.exports = router;