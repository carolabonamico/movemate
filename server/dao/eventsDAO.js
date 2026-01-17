const db = require('../database');

class EventsDAO {
  
  async getAllEvents() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT e.*, u.username AS organizerUsername, u.name AS organizerName, u.surname AS organizerSurname, u.avgScore AS organizerScore
        FROM events e
        JOIN users u ON e.organizerId = u.id
      `;
      db.all(sql, [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async checkOrganizerConflict(organizerId, date, excludeEventId = null) {
    return new Promise((resolve, reject) => {
      let sql = 'SELECT id FROM events WHERE organizerId = ? AND date = ?';
      const params = [organizerId, date];

      if (excludeEventId) {
        sql += ' AND id != ?';
        params.push(excludeEventId);
      }

      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(!!row);
      });
    });
  }

  async createEvent(eventData) {
    return new Promise((resolve, reject) => {
      const { title, type, description, date, location, latitude, longitude, organizerId, maxParticipants } = eventData;
      
      const sql = `
        INSERT INTO events (title, type, description, date, location, latitude, longitude, organizerId, maxParticipants)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      db.run(sql, [title, type, description, date, location, latitude, longitude, organizerId, maxParticipants], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ 
            ...eventData,
            id: this.lastID
          });
        }
      });
    });
  }

  async findEventById(id) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT e.*, u.username, u.name as organizerName, u.surname as organizerSurname, u.avgScore as organizerScore
        FROM events e
        JOIN users u ON e.organizerId = u.id
        WHERE e.id = ?
      `;
      db.get(sql, [id], (err, row) => {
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

  async updateEvent(id, eventData) {
    return new Promise((resolve, reject) => {
      const allowedFields = ['title', 'type', 'description', 'date', 'location', 'latitude', 'longitude', 'maxParticipants'];
      const updates = [];
      const values = [];

      allowedFields.forEach(field => {
        if (eventData[field] !== undefined) {
          updates.push(`${field} = ?`);
          values.push(eventData[field]);
        }
      });

      if (updates.length === 0) return resolve(null);

      values.push(id);

      const query = `UPDATE events SET ${updates.join(', ')} WHERE id = ?`;

      db.run(query, values, function(err) {
        if (err) reject(err);
        else resolve(this.changes > 0);
      });
    });
  }

  async getHistoryEvents(userId) {
    return new Promise((resolve, reject) => {
      const now = new Date().toISOString();
      const query = `
        SELECT DISTINCT e.*, u.username AS organizerUsername, u.name AS organizerName, u.surname AS organizerSurname, u.avgScore AS organizerScore FROM events e
        JOIN users u ON e.organizerId = u.id
        LEFT JOIN participants p ON e.id = p.eventId
        WHERE 
          e.date < ? 
          AND (p.userId = ? AND p.joinStatus = 1 OR e.organizerId = ?)
        ORDER BY e.date DESC
      `;
      db.all(query, [now, userId, userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async getUpcomingEvents(userId = null, limit = null) {
    return new Promise((resolve, reject) => {
      const now = new Date().toISOString();
      let sql = `
        SELECT e.*, u.username AS organizerUsername, u.name AS organizerName, u.surname AS organizerSurname, u.avgScore AS organizerScore
        FROM events e
        JOIN users u ON e.organizerId = u.id
        WHERE e.date >= ?
      `;
      const params = [now];

      if (userId) {
        sql += ` AND NOT EXISTS (
          SELECT 1 FROM participants p 
          WHERE p.eventId = e.id AND p.userId = ? AND p.joinStatus = 1
        )`;
        params.push(userId);
      }

      sql += ` ORDER BY e.date ASC`;

      if (limit) {
        sql += ` LIMIT ?`;
        params.push(limit);
      }

      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async deleteEvent(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM events WHERE id = ?', [id], function(err) {
          if (err) reject(err);
          else resolve(this.changes > 0);
        });
      });
    }
}

module.exports = new EventsDAO();