const participantsService = require('@services/participantsService');

const toggleJoinEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const { userId } = req.body; 

    // Chiama il service
    const result = await participantsService.toggleJoinEvent(userId, eventId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getParticipantStatus = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const userId = req.query.userId;

    const status = await participantsService.getParticipantStatus(userId, eventId);
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  toggleJoinEvent,
  getParticipantStatus
};