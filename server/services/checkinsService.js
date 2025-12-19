const checkinsDAO = require('@dao/checkinsDAO');
const eventsDAO = require('@dao/eventsDAO');

class CheckinsService {
  async createCheckin(checkinData) {
    // Logic to generate suggested events based on mood/energy
    const suggestedEvents = await this.generateSuggestedEvents(checkinData);
    await checkinsDAO.createCheckin(checkinData);
    return { message: 'Check-in saved', suggestedEvents };
  }

  async generateSuggestedEvents(checkinData) {
    // Simple logic: return some events based on mood/energy
    const allEvents = await eventsDAO.getAllEvents();
    // For prototype, return first 3 events as suggested
    return allEvents.slice(0, 3);
  }
}

module.exports = new CheckinsService();