const checkinsService = require('@services/checkinsService');

const createCheckin = async (req, res) => {
  try {
    const result = await checkinsService.createCheckin(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const hasCheckedInToday = async (req, res) => {
  try {
    const { userId } = req.params;
    const date = new Date();
    const hasChecked = await checkinsService.hasCheckedInToday(parseInt(userId), date);
    res.status(200).json({ hasCheckedInToday: hasChecked });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTodaysCheckin = async (req, res) => {
  try {
    const { userId } = req.params;
    const date = new Date();
    const checkin = await checkinsService.getTodaysCheckin(parseInt(userId), date);
    res.status(200).json(checkin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSuggestedEvents = async (req, res) => {
  try {
    const { userId, mood } = req.params;
    const date = new Date();
    const suggestedEvents = await checkinsService.generateSuggestedEvents(mood, date, parseInt(userId));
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