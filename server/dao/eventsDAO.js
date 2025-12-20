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
      const { title, type, description, date, location, latitude, longitude, organizerId, maxParticipants, num_participants, reviewed, reviewScore } = eventData;
      db.run(
        'INSERT INTO events (title, type, description, date, location, latitude, longitude, organizerId, maxParticipants, num_participants, reviewed, reviewScore) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [title, type, description, date, location, latitude, longitude, organizerId, maxParticipants, num_participants !== undefined ? num_participants : 0, reviewed !== undefined ? reviewed : 0, reviewScore !== undefined ? reviewScore : -1],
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
      // Aggiorna solo i campi validi per la tabella events
      const allowed = ['title','type','description','date','location','latitude','longitude','organizerId','maxParticipants','num_participants','reviewed','reviewScore'];
      const filtered = Object.keys(updates)
        .filter(key => allowed.includes(key))
        .reduce((obj, key) => { obj[key] = updates[key]; return obj; }, {});
      const fields = Object.keys(filtered).map(key => `${key} = ?`).join(', ');
      const values = Object.values(filtered);
      values.push(id);
      db.run(`UPDATE events SET ${fields} WHERE id = ?`, values, function(err) {
        if (err) reject(err);
        else resolve(this.changes > 0);
      });
    });
  }
}

module.exports = new EventsDAO();