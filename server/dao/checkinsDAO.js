const db = require('../database');

class CheckinsDAO {
  async createCheckin(checkinData) {
    return new Promise((resolve, reject) => {
      const { userId, mood, date } = checkinData;
      const allowedMoods = ['HAPPY', 'NEUTRAL', 'SAD', 'STRESSED'];

      const normalizedMood = mood ? mood.toUpperCase() : null;

      if (normalizedMood && !allowedMoods.includes(normalizedMood)) {
          return reject(new Error(`Invalid mood. Allowed: ${allowedMoods.join(', ')}`));
      }
      
      db.run(
        'INSERT INTO checkins (userId, mood, date) VALUES (?, ?, ?)',
        [userId, normalizedMood, date],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...checkinData, mood: normalizedMood } );
        }
      );
    });
  }

  async getCheckinsByUser(userId) {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM checkins WHERE userId = ? ORDER BY date DESC', [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async hasCheckedInToday(userId, date) {
    return new Promise((resolve, reject) => {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      db.get('SELECT id FROM checkins WHERE userId = ? AND date >= ? AND date <= ?', 
        [userId, startOfDay.toISOString(), endOfDay.toISOString()], (err, row) => {
        if (err) reject(err);
        else resolve(!!row);
      });
    });
  }

  async getTodaysCheckin(userId, date) {
    return new Promise((resolve, reject) => {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      db.get('SELECT * FROM checkins WHERE userId = ? AND date >= ? AND date <= ? ORDER BY date DESC LIMIT 1', 
        [userId, startOfDay.toISOString(), endOfDay.toISOString()], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
}

module.exports = new CheckinsDAO();