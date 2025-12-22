const reviewsDAO = require('@dao/reviewsDAO');
const usersDAO = require('@dao/usersDAO'); 

class ReviewsService {
  
  async createReview(reviewData) {
    const { rating, organizerId } = reviewData;
    
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    const newReview = await reviewsDAO.createReview(reviewData);
    const newAvgScore = await reviewsDAO.getOrganizerScore(organizerId);

    if (newAvgScore !== null) {
        const roundedScore = parseFloat(newAvgScore).toFixed(2);
        await usersDAO.updateUser(organizerId, { avgScore: roundedScore });
    }

    return newReview;
  }

  async getReviewsByEvent(eventId) {
    return await reviewsDAO.getReviewsByEvent(eventId);
  }
}

module.exports = new ReviewsService();