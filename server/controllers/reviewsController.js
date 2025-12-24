const reviewsService = require('@services/reviewsService');

const createReview = async (req, res) => {
  try {
    const review = await reviewsService.createReview(req.body);
    res.status(201).json(review);
  } catch (error) {
    if (error.message === 'Event not found') {
        res.status(404).json({ error: error.message });
    } 
    else if (
        error.message.includes('Rating') || 
        error.message.includes('match') ||
        error.message.includes('already reviewed') ||
        error.message.includes('hasn\'t happened yet')
    ) {
        res.status(400).json({ error: error.message });
    } 
    else if (error.message.includes('cannot review your own event')) {
        res.status(403).json({ error: error.message });
    }
    else {
        res.status(500).json({ error: error.message });
    }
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