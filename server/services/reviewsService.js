const reviewsDAO = require('@dao/reviewsDAO');

class ReviewsService {
  async createReview(reviewData) {
    return await reviewsDAO.createReview(reviewData);
  }

  async getReviewsByEvent(eventId) {
    return await reviewsDAO.getReviewsByEvent(eventId);
  }
}

module.exports = new ReviewsService();