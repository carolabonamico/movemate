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
}

module.exports = new CheckinsDAO();