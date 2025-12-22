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
    res.status(400).json({ error: error.message });
  }
};

const getEventById = async (req, res) => {
  try {
     const event = await eventsService.findEventById(parseInt(req.params.id));
     if(event) res.json(event);
     else res.status(404).json({error: 'Event not found'});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

const updateEvent = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updatedEvent = await eventsService.updateEvent(id, req.body);
    
    if (updatedEvent) {
      res.json(updatedEvent);
    } else {
      res.status(404).json({ error: 'Event not found or no changes made' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getEvents,
  createEvent,
  getEventById,
  updateEvent
};