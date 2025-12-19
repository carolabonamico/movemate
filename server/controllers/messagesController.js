const messagesService = require('@services/messagesService');

const getMessagesByEvent = async (req, res) => {
  try {
    const eventId = Number.parseInt(req.params.eventId);
    const messages = await messagesService.getMessagesByEvent(eventId);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createMessage = async (req, res) => {
  try {
    const message = await messagesService.createMessage(req.body);
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getMessagesByEvent,
  createMessage,
};