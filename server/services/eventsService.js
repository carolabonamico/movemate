const eventsDAO = require('@dao/eventsDAO');
const Event = require('@models/Event');

class EventsService {
  async getAllEvents() {
    return eventsDAO.getAllEvents();
  }

  async createEvent(eventData) {
    const event = new Event(eventData);
    event.validate();
    return eventsDAO.createEvent(event.toJSON());
  }

  async joinEvent(eventId) {
    const eventData = eventsDAO.findEventById(eventId);
    if (!eventData) return null;

    const event = new Event(eventData);
    if (event.join()) {
      return eventsDAO.updateEvent(eventId, event.toJSON());
    }
    return null;
  }

  async quitEvent(eventId) {
    const eventData = eventsDAO.findEventById(eventId);
    if (!eventData) return null;

    const event = new Event(eventData);
    if (event.quit()) {
      return eventsDAO.updateEvent(eventId, event.toJSON());
    }
    return null;
  }

  async reviewEvent(eventId, score) {
    const eventData = eventsDAO.findEventById(eventId);
    if (!eventData) return null;

    const event = new Event(eventData);
    if (event.review(score)) {
      return eventsDAO.updateEvent(eventId, event.toJSON());
    }
    return null;
  }
}

module.exports = new EventsService();