const messagesDAO = require('@dao/messagesDAO');

class MessagesService {
  async getMessagesByEvent(eventId) {
    return await messagesDAO.getMessagesByEvent(eventId);
  }

  async createMessage(messageData) {
    return await messagesDAO.createMessage(messageData);
  }
}

module.exports = new MessagesService();