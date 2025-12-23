const participantsDAO = require('@dao/participantsDAO');
const eventsDAO = require('@dao/eventsDAO');
const usersDAO = require('@dao/usersDAO');

class ParticipantsService {
  
  async toggleJoinEvent(userId, eventId) {
    if (!userId || !eventId) {
        throw new Error("User ID and Event ID are required");
    }

    const user = await usersDAO.getUserById(userId);
    if (!user) {
        throw new Error("User not found");
    }

    const event = await eventsDAO.findEventById(eventId);
    if (!event) {
        throw new Error("Event not found");
    }

    const eventDate = new Date(event.date);
    const now = new Date();
    if (eventDate < now) {
        throw new Error("Cannot join a past event");
    }

    const status = await participantsDAO.getParticipantStatus(userId, eventId);
    const isCurrentlyJoined = status.joined;

    if (!isCurrentlyJoined && event.numParticipants >= event.maxParticipants) {
        throw new Error("Event is full");
    }

    return await participantsDAO.toggleJoinEvent(userId, eventId);
  }

  async getParticipantStatus(userId, eventId) {
    if (!userId || !eventId) {
        throw new Error("User ID and Event ID are required");
    }
    return await participantsDAO.getParticipantStatus(userId, eventId);
  }
}

module.exports = new ParticipantsService();