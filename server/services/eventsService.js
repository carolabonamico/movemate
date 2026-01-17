const eventsDAO = require('@dao/eventsDAO');
const usersDAO = require('@dao/usersDAO');
const Event = require('@models/Event'); 

class EventsService {
  
  async getAllEvents(filterType, userId) {
    if (filterType === 'history' && userId) {
        return await eventsDAO.getHistoryEvents(userId);
    } else {
        return await eventsDAO.getUpcomingEvents(null, 10);
    }
  }

  async findEventById(id) {
    return await eventsDAO.findEventById(id);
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

    async deleteEvent(id, userId) {
        const event = await this.findEventById(id);
        if (!event) {
            throw new Error("Event not found");
        }

        // Only the organizer can delete the event
        if (event.organizerId !== userId) {
            throw new Error("Only the organizer can delete this event");
        }

        const deleted = await eventsDAO.deleteEvent(id);
        if (!deleted) {
            throw new Error("Failed to delete event");
        }
        
        return { success: true, message: "Event deleted successfully" };
    }
}

module.exports = new EventsService();