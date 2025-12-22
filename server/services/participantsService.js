const participantsDAO = require('@dao/participantsDAO');

class ParticipantsService {
  
  async toggleJoinEvent(userId, eventId) {
    if (!userId || !eventId) {
        throw new Error("User ID and Event ID are required");
    }
    // Chiama il DAO che gestisce la logica toggle e l'aggiornamento contatori
    return await participantsDAO.toggleJoinEvent(userId, eventId);
  }

  async getParticipantStatus(userId, eventId) {
    return await participantsDAO.getParticipantStatus(userId, eventId);
  }
}

module.exports = new ParticipantsService();