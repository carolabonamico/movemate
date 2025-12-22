const eventsDAO = require('@dao/eventsDAO');
const reviewsDAO = require('@dao/reviewsDAO');
const Event = require('@models/Event');
const db = require('../database');

class EventsService {
  
  async getAllEvents() {
    const events = await eventsDAO.getAllEvents();

    return await Promise.all(events.map(async (event) => {
      return new Promise((resolve) => {
        db.get(
          'SELECT AVG(rating) as reviewScore, COUNT(*) as reviewCount FROM reviews WHERE eventId = ?', 
          [event.id], 
          (err, row) => {
            event.reviewScore = row && row.reviewScore !== null ? parseFloat(row.reviewScore).toFixed(1) : -1;
            event.reviewCount = row ? row.reviewCount : 0;
            resolve(event);
        });
      });
    }));
  }

  async findEventById(id) {
    const event = await eventsDAO.findEventById(id);
    if (!event) return null;
    
    return new Promise((resolve) => {
        db.get(
          'SELECT AVG(rating) as reviewScore, COUNT(*) as reviewCount FROM reviews WHERE eventId = ?', 
          [id], 
          (err, row) => {
            event.reviewScore = row && row.reviewScore !== null ? parseFloat(row.reviewScore).toFixed(1) : -1;
            event.reviewCount = row ? row.reviewCount : 0;
            resolve(event);
        });
    });
  }

  async createEvent(eventData) {
    const event = new Event(eventData);
    event.validate(); 
    
    return eventsDAO.createEvent(event.toJSON());
  }

}

module.exports = new EventsService();