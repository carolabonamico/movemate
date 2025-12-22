const reviewsService = require('@services/reviewsService');

const createReview = async (req, res) => {
  try {
    const review = await reviewsService.createReview(req.body);
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getReviewsByEvent = async (req, res) => {
  try {
      const eventId = parseInt(req.params.eventId);
      const reviews = await reviewsService.getReviewsByEvent(eventId);
      res.json(reviews);
  } catch (error) {
      res.status(500).json({ error: error.message });
  }
}

module.exports = {
  createReview,
  getReviewsByEvent
};