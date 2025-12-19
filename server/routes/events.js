const express = require('express');
const router = express.Router();
const eventsController = require('@controllers/eventsController');

router.get('/', eventsController.getEvents);
router.post('/', eventsController.createEvent);
router.put('/:id/join', eventsController.joinEvent);
router.put('/:id/quit', eventsController.quitEvent);
router.put('/:id/review', eventsController.reviewEvent);

module.exports = router;