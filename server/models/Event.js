const EventDTO = require('@dto/EventDTO');

class Event {
  constructor(data) {
    this.dto = new EventDTO(data);
  }

  // Business logic methods
  canJoin(user) {
    return !this.dto.joined && this.dto.num_participants < this.dto.maximum_num_participants;
  }

  canQuit(user) {
    return this.dto.joined;
  }

  canReview(user) {
    // Assume user is creator or participant
    return this.dto.joined && !this.dto.reviewed;
  }

  join() {
    if (this.canJoin()) {
      this.dto.joined = true;
      this.dto.num_participants += 1;
      return true;
    }
    return false;
  }

  quit() {
    if (this.canQuit()) {
      this.dto.joined = false;
      this.dto.num_participants -= 1;
      return true;
    }
    return false;
  }

  review(score) {
    if (this.canReview() && score >= 1 && score <= 5) {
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