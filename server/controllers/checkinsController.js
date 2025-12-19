const checkinsService = require('@services/checkinsService');

const createCheckin = async (req, res) => {
  try {
    const result = await checkinsService.createCheckin(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createCheckin,
};