class EventDTO {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.type = data.type;
    this.description = data.description;
    this.location = data.location;
    this.latitude = data.latitude;
    this.longitude = data.longitude;
    this.date = data.date;
    this.organizerId = data.organizerId;
    this.maxParticipants = data.maxParticipants;
    this.num_participants = data.num_participants !== undefined ? data.num_participants : 0;
    this.reviewed = typeof data.reviewed === 'boolean' ? data.reviewed : !!data.reviewed;
    this.reviewScore = typeof data.reviewScore === 'number' ? data.reviewScore : (data.reviewScore !== undefined ? Number(data.reviewScore) : -1);
  }

  // Method to validate data
  validate() {
    if (!this.title || !this.type || !this.location) {
      throw new Error('Missing required fields: title, type, location');
    }
    return true;
  }

  // Method to serialize for response
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      type: this.type,
      description: this.description,
      location: this.location,
      latitude: this.latitude,
      longitude: this.longitude,
      date: this.date,
      organizerId: this.organizerId,
      maxParticipants: this.maxParticipants,
      num_participants: this.num_participants,
      reviewed: this.reviewed,
      reviewScore: this.reviewScore,
    };
  }
}

module.exports = EventDTO;