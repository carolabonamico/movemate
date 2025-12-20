const db = require('../database');

class ReviewsDAO {
    async updateReview(id, reviewData) {
      return new Promise((resolve, reject) => {
        const allowed = ['rating', 'comment'];
        const filtered = Object.keys(reviewData)
          .filter(key => allowed.includes(key))
          .reduce((obj, key) => { obj[key] = reviewData[key]; return obj; }, {});
        if (Object.keys(filtered).length === 0) return resolve(null);
        const fields = Object.keys(filtered).map(key => `${key} = ?`).join(', ');
        const values = Object.values(filtered);
        values.push(id);
        db.run(`UPDATE reviews SET ${fields} WHERE id = ?`, values, function(err) {
          if (err) reject(err);
          else if (this.changes > 0) {
            db.get('SELECT * FROM reviews WHERE id = ?', [id], (err, row) => {
              if (err) reject(err);
              else resolve(row);
            });
          } else {
            resolve(null);
          }
        });
      });
    }
  async createReview(reviewData) {
    return new Promise((resolve, reject) => {
      const { eventId, reviewerId, rating, comment } = reviewData;
      db.run(
        'INSERT INTO reviews (eventId, reviewerId, rating, comment) VALUES (?, ?, ?, ?)',
        [eventId, reviewerId, rating, comment],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...reviewData });
        }
      );
    });
  }

  async getReviewsByEvent(eventId) {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM reviews WHERE eventId = ?', [eventId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
}

module.exports = new ReviewsDAO();