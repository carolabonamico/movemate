const messagesDAO = require('@dao/messagesDAO');
const eventsDAO = require('@dao/eventsDAO');
const usersDAO = require('@dao/usersDAO');

class MessagesService {
  
  async createMessage(messageData) {
    const { eventId, userId, text } = messageData;

    if (!text || text.trim() === "") {
        throw new Error("Message text cannot be empty");
    }

    const event = await eventsDAO.findEventById(eventId);
    if (!event) {
        throw new Error("Event not found");
    }

    const user = await usersDAO.getUserById(userId);
    if (!user) {
        throw new Error("User not found");
    }

    const finalMessageData = {
        ...messageData,
        userName: user.username, 
        createdAt: new Date().toISOString()
    };

    return await messagesDAO.createMessage(finalMessageData);
  }

  async getMessagesByEvent(eventId) {
    const event = await eventsDAO.findEventById(eventId);
    if (!event) {
        throw new Error("Event not found");
    }

    return await messagesDAO.getMessagesByEvent(eventId);
  }
}

module.exports = new MessagesService();