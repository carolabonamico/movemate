const reviewsDAO = require('@dao/reviewsDAO');
const usersDAO = require('@dao/usersDAO'); 
const eventsDAO = require('@dao/eventsDAO');
const participantsDAO = require('@dao/participantsDAO');

class ReviewsService {
  
  async createReview(reviewData) {
    const { rating, organizerId, eventId, reviewerId } = reviewData;
    
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    const event = await eventsDAO.findEventById(eventId);
    if (!event) {
        throw new Error("Event not found");
    }

    if (event.organizerId !== organizerId) {
        throw new Error("The provided organizerId does not match the event organizer");
    }

    if (reviewerId === organizerId) {
        throw new Error("You cannot review your own event");
    }

    const eventDate = new Date(event.date);
    const now = new Date();
    if (eventDate > now) {
        throw new Error("Cannot review an event that hasn't happened yet");
    }

    const participation = await participantsDAO.getParticipantStatus(reviewerId, eventId);
    if (!participation.joined) {
        throw new Error("You can only review events you participated in");
    }

    const alreadyReviewed = await reviewsDAO.checkReviewExists(reviewerId, eventId);
    if (alreadyReviewed) {
        throw new Error("You have already reviewed this event");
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