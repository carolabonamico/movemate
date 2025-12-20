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
    const eventData = await eventsDAO.findEventById(eventId);
    if (!eventData) return null;

    const event = new Event(eventData);
    if (event.join()) {
      await eventsDAO.updateEvent(eventId, event.toJSON());
      // Ritorna l'evento aggiornato
      return await eventsDAO.findEventById(eventId);
    }
    return null;
  }

  async quitEvent(eventId) {
    const eventData = await eventsDAO.findEventById(eventId);
    if (!eventData) return null;

    const event = new Event(eventData);
    if (event.quit()) {
      await eventsDAO.updateEvent(eventId, event.toJSON());
      // Ritorna l'evento aggiornato
      return await eventsDAO.findEventById(eventId);
    }
    return null;
  }

  async reviewEvent(eventId, score) {
    const eventData = await eventsDAO.findEventById(eventId);
    if (!eventData) return null;

    const event = new Event(eventData);
    if (event.review(score)) {
      return await eventsDAO.updateEvent(eventId, event.toJSON());
    }
    return null;
  }
}

module.exports = new EventsService();