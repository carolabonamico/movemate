const updateReview = async (req, res) => {
  try {
    const review = await reviewsService.updateReview(parseInt(req.params.id), req.body);
    if (review) {
      res.json(review);
    } else {
      res.status(404).json({ error: 'Review not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const reviewsService = require('@services/reviewsService');

const createReview = async (req, res) => {
  try {
    const review = await reviewsService.createReview(req.body);
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createReview,
  updateReview,
};