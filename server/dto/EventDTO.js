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
    this.organizerName = data.organizerName;
    this.organizerSurname = data.organizerSurname;
    this.organizerScore = data.organizerScore;
    this.maxParticipants = data.maxParticipants;
    this.numParticipants = data.numParticipants !== undefined ? data.numParticipants : 0;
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
      numParticipants: this.numParticipants,
    };
  }
}

module.exports = EventDTO;