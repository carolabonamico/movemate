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
      const { title, description, typology, date, locationName, latitude, longitude, organizerId, maxParticipants } = eventData;
      db.run(
        'INSERT INTO events (title, description, typology, date, locationName, latitude, longitude, organizerId, maxParticipants) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [title, description, typology, date, locationName, latitude, longitude, organizerId, maxParticipants],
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

  async updateEvent(id, updates) {
    return new Promise((resolve, reject) => {
      const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
      const values = Object.values(updates);
      values.push(id);
      db.run(`UPDATE events SET ${fields} WHERE id = ?`, values, function(err) {
        if (err) reject(err);
        else resolve(this.changes > 0);
      });
    });
  }
}

module.exports = new EventsDAO();