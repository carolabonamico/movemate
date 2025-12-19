const db = require('../database');

class ReviewsDAO {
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