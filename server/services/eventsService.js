const eventsDAO = require('../dao/eventsDAO');
const Event = require('../models/Event');
const db = require('../database'); 

class EventsService {
  
  async getAllEvents(filterType, userId) {
    let events = [];

    if (filterType === 'history' && userId) {
        events = await eventsDAO.getHistoryEvents(userId);
    } else {
        events = await eventsDAO.getUpcomingEvents();
    }
    
    return await Promise.all(events.map(async (event) => {
      return new Promise((resolve) => {
        db.get('SELECT avgScore FROM users WHERE id = ?', [event.organizerId], (err, row) => {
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

  async updateEvent(id, eventData) {
    const updated = await eventsDAO.updateEvent(id, eventData);
    if (updated) {
        return await this.findEventById(id);
    }
    return null;
  }
}

module.exports = new EventsService();