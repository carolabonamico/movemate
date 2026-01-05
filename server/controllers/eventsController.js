const eventsService = require('@services/eventsService');

const getEvents = async (req, res) => {
  try {
    const { type, userId } = req.query;
    const events = await eventsService.getAllEvents(type, userId);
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
    if (error.message === 'Organizer not found') {
        res.status(404).json({ error: error.message });
    } else if (
        error.message.includes('future') ||
        error.message.includes('Invalid') ||
        error.message.includes('required') ||
        error.message.includes('already have an event')
    ) {
        res.status(400).json({ error: error.message });
    } else {
        res.status(500).json({ error: error.message });
    }
  }
};

const getEventById = async (req, res) => {
  try {
     const event = await eventsService.findEventById(Number.parseInt(req.params.id));
     if(event) res.json(event);
     else res.status(404).json({error: 'Event not found'});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

const updateEvent = async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id);
    const updatedEvent = await eventsService.updateEvent(id, req.body);
    
    if (updatedEvent) {
      res.json(updatedEvent);
    } else {
      res.status(404).json({ error: 'Event not found or no changes made' });
    }
  } catch (error) {
    if (
        error.message.includes('future') ||
        error.message.includes('Invalid') ||
        error.message.includes('already have another event') ||
        error.message.includes('Cannot reduce maxParticipants')
    ) {
        res.status(400).json({ error: error.message });
    } else {
        res.status(500).json({ error: error.message });
    }
  }
};

const deleteEvent = async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id);
    const { userId } = req.body;
    
    const result = await eventsService.deleteEvent(id, userId);
    res.json(result);
  } catch (error) {
    if (error.message === 'Event not found') {
      res.status(404).json({ error: error.message });
    } else if (error.message.includes('Only the organizer')) {
      res.status(403).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = {
  getEvents,
  createEvent,
  getEventById,
  updateEvent,
  deleteEvent,
};
