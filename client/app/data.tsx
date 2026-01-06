export type Event = {
    id: number;
    title: string;
    type: string;
    description: string;
    organizerId: number;
    organizerName: string;
    organizerSurname: string;
    organizerScore: number;
    location: string;
    latitude: number;
    longitude: number;
    date: string;
    numParticipants: number;
    maxParticipants: number;
};

export type NewEvent = {
    title: string;
    type: string;
    description: string;
    organizerId: number;
    location: string;
    latitude: number;
    longitude: number;
    date: string;
    maxParticipants: number;
};

export type CheckIn = {
    userId: number;
    mood: string;
    date: string;
}

export type ReviewStatus = {
    reviewed: boolean;
    rating: number;
}

export default function DataPage() {
    return null;
}

export type Question = {
    id: number;
    text: string;
    options: string[];
};

export type Answer = {
    questionId: number;
    answer: string;
};

export const eventTypes = [
    { key: "Nature", label: "Nature", icon: require("../assets/images/feather.png") },
    { key: "Sports", label: "Sports", icon: require("../assets/images/basketball.png") },
    { key: "Culture", label: "Culture", icon: require("../assets/images/closed-book.png") },
    { key: "Party", label: "Party", icon: require("../assets/images/musical-note.png") },
    { key: "Leisure", label: "Leisure", icon: require("../assets/images/film-projector.png") },
    { key: "Food & Drinks", label: "Food & Drinks", icon: require("../assets/images/hot-beverage.png") },
    { key: "Wellness", label: "Wellness", icon: require("../assets/images/heart-suit.png") },
    { key: "Games", label: "Games", icon: require("../assets/images/video-game.png") },
];

export const questions = [
  { id: 1, text: "What's your current mood?", options: ["Happy", "Neutral", "Sad", "Stressed"] },
  { id: 2, text: "How energetic do you feel today?", options: ["Great", "Good", "Okay", "Not great"] },
  { id: 3, text: "What's your preferred activity intensity?", options: ["High", "Medium", "Low"] },
  { id: 4, text: "Today, do you prefer indoor or outdoor activities?", options: ["Indoor", "Outdoor", "No preference"] },
  { id: 5, text: "Are you looking for social or solo activities?", options: ["Social", "Solo", "No preference"] },
  { id: 6, text: "What's your available time for activities today?", options: ["Less than 1 hour", "1-2 hours", "More than 2 hours"] },
  { id: 7, text: "How far must the events be at most from your home?", options: ["1 km", "2 km", "5 km"] },
  { id: 8, text: "Do you prefer planned activities or spontaneous ones?", options: ["Planned", "Spontaneous"] },
  { id: 9, text: "How important is trying new activities to you today?", options: ["Very important", "Somewhat important", "Not important"] },
];