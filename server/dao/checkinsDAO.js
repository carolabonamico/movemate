const db = require('../database');

class CheckinsDAO {
  async createCheckin(checkinData) {
    return new Promise((resolve, reject) => {
      const { userId, mood, date } = checkinData;
      
      // Validazione base per i mood consentiti
      const allowedMoods = ['SAD', 'HAPPY', 'TIRED', 'INSPIRED', 'NEUTRAL'];
      if(mood && !allowedMoods.includes(mood.toUpperCase())) {
          // Opzionale: gestire errore o default
      }

      db.run(
        'INSERT INTO checkins (userId, mood, date) VALUES (?, ?, ?)',
        [userId, mood, date],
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