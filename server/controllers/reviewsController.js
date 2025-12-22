const reviewsService = require('@services/reviewsService');

const createReview = async (req, res) => {
  try {
    const review = await reviewsService.createReview(req.body);
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateReview = async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id);
    const updates = req.body;
    
    const review = await reviewsService.updateReview(reviewId, updates);
    
    if (review) {
      res.json(review);
    } else {
      res.status(404).json({ error: 'Review not found' });
    }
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
  updateReview,
  getReviewsByEvent
};