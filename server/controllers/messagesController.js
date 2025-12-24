const messagesService = require('@services/messagesService');

const getMessagesByEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.eventId);
    const messages = await messagesService.getMessagesByEvent(eventId);
    res.json(messages);
  } catch (error) {
    if (error.message === 'Event not found') {
        res.status(404).json({ error: error.message });
    } else {
        res.status(500).json({ error: error.message });
    }
  }
};

const createMessage = async (req, res) => {
  try {
    const message = await messagesService.createMessage(req.body);
    res.status(201).json(message);
  } catch (error) {
    if (error.message === 'Event not found' || error.message === 'User not found') {
        res.status(404).json({ error: error.message });
    } 
    else if (error.message.includes('empty')) {
        res.status(400).json({ error: error.message });
    }
    else {
        res.status(500).json({ error: error.message });
    }
  }
};

module.exports = {
  getMessagesByEvent,
  createMessage,
};