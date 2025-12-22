const db = require('../database');

class UsersDAO {
  
  // Crea un nuovo utente
  // NON passiamo l'ID, viene generato automaticamente dal database
  async createUser(userData) {
    return new Promise((resolve, reject) => {
      const { username } = userData;
      
      db.run(
        'INSERT INTO users (username) VALUES (?)',
        [username],
        function(err) {
          if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
              reject(new Error('Username already taken'));
            } else {
              reject(err);
            }
          } else {
            // this.lastID contiene l'ID auto-incrementato appena generato
            resolve({ id: this.lastID, username, avgScore: 0 });
          }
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

  // Utile per il login: Trova utente per Username
  async getUserByUsername(username) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  // Aggiorna utente (es. cambia username o aggiorna avgScore)
  async updateUser(id, updates) {
    return new Promise((resolve, reject) => {
      const allowed = ['username', 'avgScore'];
      
      const filteredKeys = Object.keys(updates).filter(key => allowed.includes(key));
      
      if (filteredKeys.length === 0) {
        return resolve(null);
      }

      const fields = filteredKeys.map(key => `${key} = ?`).join(', ');
      const values = filteredKeys.map(key => updates[key]);
      values.push(id);

      db.run(`UPDATE users SET ${fields} WHERE id = ?`, values, function(err) {
        if (err) reject(err);
        else if (this.changes > 0) {
          db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
            if (err) reject(err);
            else resolve(row);
          });
        } else {
          resolve(null);
        }
      });
    });
  }
}

module.exports = new UsersDAO();