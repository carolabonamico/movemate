const db = require('../database');

class EventsDAO {
  async getAllEvents() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM events', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async createEvent(eventData) {
    return new Promise((resolve, reject) => {
      const { title, type, description, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants } = eventData;
      db.run(
        'INSERT INTO events (title, type, description, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [title, type, description, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants || 0],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...eventData });
        }
      );
    });
  }

  async findEventById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM events WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  async updateParticipantCount(id, increment = true) {
     return new Promise((resolve, reject) => {
        const op = increment ? '+' : '-';
        db.run(`UPDATE events SET numParticipants = numParticipants ${op} 1 WHERE id = ?`, [id], function(err) {
            if (err) reject(err);
            else resolve(this.changes > 0);
        });
     });
  }
}

module.exports = new EventsDAO();