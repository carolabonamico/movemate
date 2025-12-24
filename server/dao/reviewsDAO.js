const db = require('../database');

class ReviewsDAO {
  
  async createReview(reviewData) {
    return new Promise((resolve, reject) => {
      const { eventId, reviewerId, organizerId, rating } = reviewData;
      db.run(
        'INSERT INTO reviews (eventId, reviewerId, organizerId, rating) VALUES (?, ?, ?, ?)',
        [eventId, reviewerId, organizerId, rating],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...reviewData });
        }
      );
    });
  }

  async checkReviewExists(reviewerId, eventId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT id FROM reviews WHERE reviewerId = ? AND eventId = ?',
        [reviewerId, eventId],
        (err, row) => {
          if (err) reject(err);
          else resolve(!!row);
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
  
  async getOrganizerScore(organizerId) {
      return new Promise((resolve, reject) => {
        db.get('SELECT AVG(rating) as avgScore FROM reviews WHERE organizerId = ?', [organizerId], (err, row) => {
            if (err) reject(err);
            else resolve(row ? row.avgScore : 0);
        });
      });
  }
}

module.exports = new ReviewsDAO();