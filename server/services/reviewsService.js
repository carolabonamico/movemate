const reviewsDAO = require('@dao/reviewsDAO');

class ReviewsService {
  async createReview(reviewData) {
    const { rating } = reviewData;
    
    // Validazione Business Logic
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    return await reviewsDAO.createReview(reviewData);
  }

  async updateReview(id, reviewData) {
    if (reviewData.rating && (reviewData.rating < 1 || reviewData.rating > 5)) {
        throw new Error('Rating must be between 1 and 5');
    }
    return await reviewsDAO.updateReview(id, reviewData);
  }

  async getReviewsByEvent(eventId) {
    return await reviewsDAO.getReviewsByEvent(eventId);
  }
}

module.exports = new ReviewsService();