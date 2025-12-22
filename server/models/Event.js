const EventDTO = require('@dto/EventDTO');

class Event {
  constructor(data) {
    this.dto = new EventDTO(data);
  }

  // Business logic methods
  canJoin() {
    return this.dto.numParticipants < this.dto.maxParticipants;
  }

  canQuit() {
    return this.dto.numParticipants > 0;
  }

  toJSON() {
    return this.dto.toJSON();
  }

  validate() {
    return this.dto.validate();
  }
}

module.exports = Event;