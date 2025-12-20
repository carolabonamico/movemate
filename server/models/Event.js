const EventDTO = require('@dto/EventDTO');

class Event {
  constructor(data) {
    this.dto = new EventDTO(data);
  }

  // Business logic methods
  canJoin(user) {
    // Permetti join solo se non superato il massimo
    return this.dto.num_participants < this.dto.maxParticipants;
  }

  canQuit(user) {
    // Puoi sempre "quit" se almeno 1 partecipante
    return this.dto.num_participants > 0;
  }

  canReview(user) {
    // Assume che si possa recensire solo se non già recensito
    return !this.dto.reviewed;
  }

  join() {
    if (this.canJoin()) {
      if (typeof this.dto.num_participants !== 'number' || isNaN(this.dto.num_participants)) {
        this.dto.num_participants = 0;
      }
      this.dto.num_participants += 1;
      return true;
    }
    return false;
  }

  quit() {
    if (this.canQuit()) {
      if (typeof this.dto.num_participants !== 'number' || isNaN(this.dto.num_participants)) {
        this.dto.num_participants = 0;
      }
      if (this.dto.num_participants > 0) {
        this.dto.num_participants -= 1;
      }
      return true;
    }
    return false;
  }

  review(score) {
    if (this.canReview() && typeof score === 'number' && score >= 1 && score <= 5) {
      this.dto.reviewed = true;
      this.dto.reviewScore = score;
      return true;
    }
    return false;
  }

  toJSON() {
    return this.dto.toJSON();
  }

  validate() {
    return this.dto.validate();
  }
}

module.exports = Event;