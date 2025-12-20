const eventsDAO = require('@dao/eventsDAO');
const Event = require('@models/Event');

class EventsService {
  async getAllEvents() {
    const events = await eventsDAO.getAllEvents();
    const db = require('../database');
    return await Promise.all(events.map(async (event) => {
      return new Promise((resolve) => {
        db.get('SELECT AVG(rating) as reviewScore, COUNT(*) as reviewCount FROM reviews WHERE eventId = ?', [event.id], (err, row) => {
          event.reviewScore = row && row.reviewScore !== null ? parseFloat(row.reviewScore).toFixed(2) : -1;
          event.reviewed = row && row.reviewCount > 0 ? 1 : 0;
          resolve(event);
        });
      });
    }));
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

}

module.exports = new EventsService();