const participantsService = require('@services/participantsService');

const toggleJoinEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const { userId } = req.body; 

    const result = await participantsService.toggleJoinEvent(userId, eventId);
    res.json(result);

  } catch (error) {
    if (error.message === 'User not found' || error.message === 'Event not found') {
        res.status(404).json({ error: error.message });
    } else if (error.message === 'Event is full' || error.message === 'Cannot join a past event') {
        res.status(400).json({ error: error.message });
    } else {
        res.status(500).json({ error: error.message });
    }
  }
};

const getParticipantStatus = async (req, res) => {
  try {
    const eventId = Number.parseInt(req.params.id);
    if (Number.isNaN(eventId)) {
      return res.status(400).json({ error: 'Invalid event ID' });
    }
    const userId = Number.parseInt(req.query.userId);
    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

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