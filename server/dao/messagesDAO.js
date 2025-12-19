const db = require('../database');

class MessagesDAO {
  async getMessagesByEvent(eventId) {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM messages WHERE eventId = ? ORDER BY createdAt ASC', [eventId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async createMessage(messageData) {
    return new Promise((resolve, reject) => {
      const { eventId, userId, userName, text, createdAt } = messageData;
      db.run(
        'INSERT INTO messages (eventId, userId, userName, text, createdAt) VALUES (?, ?, ?, ?, ?)',
        [eventId, userId, userName, text, createdAt],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...messageData });
        }
      );
    });
  }
}

module.exports = new MessagesDAO();