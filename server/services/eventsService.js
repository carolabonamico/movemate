const eventsDAO = require('@dao/eventsDAO');
const usersDAO = require('@dao/usersDAO');
const Event = require('@models/Event');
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
        db.get('SELECT avgScore, username FROM users WHERE id = ?', [event.organizerId], (err, row) => {
            event.organizerScore = row ? row.avgScore : 0; 
            event.organizerUsername = row ? row.username : 'Unknown';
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
          'SELECT avgScore, username FROM users WHERE id = ?', 
          [event.organizerId], 
          (err, row) => {
            event.organizerScore = row ? row.avgScore : 0;
            event.organizerUsername = row ? row.username : 'Unknown';
            resolve(event);
        });
    });
  }

  async createEvent(eventData) {
    const event = new Event(eventData);
    event.validate(); 

    const organizer = await usersDAO.getUserById(eventData.organizerId);
    if (!organizer) {
        throw new Error("Organizer not found");
    }

    const eventDate = new Date(eventData.date);
    const now = new Date();
    if (eventDate <= now) {
        throw new Error("Event date must be in the future");
    }

    if (eventData.latitude < -90 || eventData.latitude > 90 || 
        eventData.longitude < -180 || eventData.longitude > 180) {
        throw new Error("Invalid coordinates");
    }

    const hasConflict = await eventsDAO.checkOrganizerConflict(eventData.organizerId, eventData.date);
    if (hasConflict) {
        throw new Error("You already have an event scheduled for this exact time");
    }

    return eventsDAO.createEvent(event.toJSON());
  }

  async updateEvent(id, eventData) {
    const currentEvent = await this.findEventById(id);
    if (!currentEvent) return null; 

    if (eventData.date) {
        const newDate = new Date(eventData.date);
        const now = new Date();
        if (newDate <= now) {
            throw new Error("Event date must be in the future");
        }

        const hasConflict = await eventsDAO.checkOrganizerConflict(currentEvent.organizerId, eventData.date, id);
        if (hasConflict) {
            throw new Error("You already have another event scheduled for this new time");
        }
    }

    if (eventData.latitude !== undefined && (eventData.latitude < -90 || eventData.latitude > 90)) {
         throw new Error("Invalid latitude");
    }
    if (eventData.longitude !== undefined && (eventData.longitude < -180 || eventData.longitude > 180)) {
         throw new Error("Invalid longitude");
    }

    if (eventData.maxParticipants !== undefined) {
        const currentParticipants = currentEvent.numParticipants || 0;
        if (eventData.maxParticipants < currentParticipants) {
            throw new Error(`Cannot reduce maxParticipants below current participant count (${currentParticipants})`);
        }
    }

    const updated = await eventsDAO.updateEvent(id, eventData);
    if (updated) {
        return await this.findEventById(id);
    }
    return null;
  }
}

module.exports = new EventsService();