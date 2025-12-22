const db = require('../database');
const eventsDAO = require('./eventsDAO');

class ParticipantsDAO {
  
  async toggleJoinEvent(userId, eventId) {
    return new Promise(async (resolve, reject) => {
      db.get('SELECT joinStatus FROM participants WHERE userId = ? AND eventId = ?', [userId, eventId], (err, row) => {
        if (err) return reject(err);

        if (row) {
            const newStatus = row.joinStatus === 1 ? 0 : 1;
            db.run('UPDATE participants SET joinStatus = ? WHERE userId = ? AND eventId = ?', [newStatus, userId, eventId], async function(err) {
                if(err) return reject(err);
                
                await eventsDAO.updateParticipantCount(eventId, newStatus === 1);
                resolve({ userId, eventId, joined: newStatus === 1 });
            });
        } else {
            db.run('INSERT INTO participants (userId, eventId, joinStatus) VALUES (?, ?, 1)', [userId, eventId], async function(err) {
                if(err) return reject(err);
                
                await eventsDAO.updateParticipantCount(eventId, true);
                resolve({ userId, eventId, joined: true });
            });
        }
      });
    });
  }

  // API per sapere se un utente è joinato
  async getParticipantStatus(userId, eventId) {
    return new Promise((resolve, reject) => {
      db.get('SELECT joinStatus FROM participants WHERE userId = ? AND eventId = ?', [userId, eventId], (err, row) => {
        if (err) reject(err);
        else resolve({ joined: row ? row.joinStatus === 1 : false });
      });
    });
  }
}

module.exports = new ParticipantsDAO();