const db = require('../database');

class UsersDAO {
  
  // Crea un nuovo utente
  async createUser(userData) {
    return new Promise((resolve, reject) => {
      const { username, name, surname } = userData;
      
      db.run(
        'INSERT INTO users (username, name, surname) VALUES (?, ?, ?)',
        [username, name, surname],
        function(err) {
          if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
              reject(new Error('Username already taken'));
            } else {
              reject(err);
            }
          } else {
            resolve({ id: this.lastID, username, name, surname, avgScore: 0 });
          }
        }
      );
    });
  }

  // Aggiorna lo streak e la data dell'ultimo check-in di un utente
  async updateUserStreak(userId, newStreak, lastCheckinDate) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET streak = ?, lastCheckin = ? WHERE id = ?',
        [newStreak, lastCheckinDate, userId],
        function(err) {
          if (err) reject(err);
          else resolve(this.changes);
        }
      );
    });
  }

  // Trova utente per ID
  async getUserById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  // Aggiorna un utente
  async updateUser(id, updateData) {
    return new Promise((resolve, reject) => {
      const fields = Object.keys(updateData);
      const values = Object.values(updateData);
      const setClause = fields.map(field => `${field} = ?`).join(', ');
      
      const sql = `UPDATE users SET ${setClause} WHERE id = ?`;
      values.push(id);
      
      db.run(sql, values, function(err) {
        if (err) reject(err);
        else resolve(this.changes);
      });
    });
  }
}

module.exports = new UsersDAO();