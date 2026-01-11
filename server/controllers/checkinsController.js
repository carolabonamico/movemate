const checkinsService = require('@services/checkinsService');

const createCheckin = async (req, res) => {
  try {
    const result = await checkinsService.createCheckin(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (error.message.includes('required') || error.message.includes('already checked')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
};

const hasCheckedInToday = async (req, res) => {
  try {
    const userId = Number.parseInt(req.params.userId);
    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const date = new Date();
    const hasChecked = await checkinsService.hasCheckedInToday(userId, date);
    res.status(200).json({ hasCheckedInToday: hasChecked });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTodaysCheckin = async (req, res) => {
  try {
    const userId = Number.parseInt(req.params.userId);
    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const date = new Date();
    const checkin = await checkinsService.getTodaysCheckin(userId, date);
    res.status(200).json(checkin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSuggestedEvents = async (req, res) => {
  try {
    const userId = Number.parseInt(req.params.userId);
    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const { mood } = req.params;
    if (!mood) {
      return res.status(400).json({ error: 'Mood parameter is required' });
    }
    const date = new Date();
    const suggestedEvents = await checkinsService.generateSuggestedEvents(mood, date, userId);
    res.status(200).json({ suggestedEvents });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createCheckin,
  hasCheckedInToday,
  getTodaysCheckin,
  getSuggestedEvents,
};