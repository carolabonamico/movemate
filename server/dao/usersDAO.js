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

  // Trova utente per ID
  async getUserById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  // Trova utente per Username
  async getUserByUsername(username) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
}

module.exports = new UsersDAO();