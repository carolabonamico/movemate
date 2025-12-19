const eventsService = require('@services/eventsService');

const getEvents = async (req, res) => {
  try {
    const events = await eventsService.getAllEvents();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createEvent = async (req, res) => {
  try {
    const createdEvent = await eventsService.createEvent(req.body);
    res.status(201).json(createdEvent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const joinEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const event = await eventsService.joinEvent(eventId);
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ error: 'Event not found or cannot join' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const quitEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const event = await eventsService.quitEvent(eventId);
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ error: 'Event not found or cannot quit' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const reviewEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const { score } = req.body;
    const event = await eventsService.reviewEvent(eventId, score);
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ error: 'Event not found or cannot review' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getEvents,
  createEvent,
  joinEvent,
  quitEvent,
  reviewEvent,
};