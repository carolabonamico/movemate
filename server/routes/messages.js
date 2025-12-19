const express = require('express');
const router = express.Router();
const messagesController = require('@controllers/messagesController');

router.get('/:eventId', messagesController.getMessagesByEvent);
router.post('/', messagesController.createMessage);

module.exports = router;