const db = require('../database');

class CheckinsDAO {
  async createCheckin(checkinData) {
    return new Promise((resolve, reject) => {
      const { userId, mood, energy, date } = checkinData;
      db.run(
        'INSERT INTO checkins (userId, mood, energy, date) VALUES (?, ?, ?, ?)',
        [userId, mood, energy, date],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...checkinData });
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