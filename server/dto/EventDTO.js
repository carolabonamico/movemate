class EventDTO {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.type = data.type;
    this.description = data.description;
    this.event_creator = data.event_creator;
    this.event_creator_num_stars = data.event_creator_num_stars;
    this.location = data.location;
    this.latitude = data.latitude;
    this.longitude = data.longitude;
    this.time = data.time;
    this.num_participants = data.num_participants;
    this.maximum_num_participants = data.maximum_num_participants;
    this.reviewed = data.reviewed || false;
    this.reviewScore = data.reviewScore || -1;
    this.joined = data.joined || false;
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
      event_creator: this.event_creator,
      event_creator_num_stars: this.event_creator_num_stars,
      location: this.location,
      latitude: this.latitude,
      longitude: this.longitude,
      time: this.time,
      num_participants: this.num_participants,
      maximum_num_participants: this.maximum_num_participants,
      reviewed: this.reviewed,
      reviewScore: this.reviewScore,
      joined: this.joined,
    };
  }
}

module.exports = EventDTO;