const eventsDAO = require('../dao/eventsDAO');
const Event = require('../models/Event');
const db = require('../database'); 

class EventsService {
  
  async getAllEvents() {
    const events = await eventsDAO.getAllEvents();

    return await Promise.all(events.map(async (event) => {
      return new Promise((resolve) => {
        db.get(
          'SELECT avgScore FROM users WHERE id = ?', 
          [event.organizerId], 
          (err, row) => {
            event.organizerScore = row ? row.avgScore : 0; 
            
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
          'SELECT avgScore FROM users WHERE id = ?', 
          [event.organizerId], 
          (err, row) => {
            event.organizerScore = row ? row.avgScore : 0;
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