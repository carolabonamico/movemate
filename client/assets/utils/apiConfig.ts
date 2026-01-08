// IP address
const IP_ADDRESS = window.location.hostname;

// API Configuration
export const API_BASE_URL = `http://${IP_ADDRESS}:3000`;
export const WS_URL = `ws://${IP_ADDRESS}:8080`;

// API Endpoints
export const API_ENDPOINTS = {
  events: `${API_BASE_URL}/api/events`,
  checkin: `${API_BASE_URL}/api/checkin`,
  checkinToday: (userId: number) => `${API_BASE_URL}/api/checkin/today/${userId}`,
  todaysCheckin: (userId: number) => `${API_BASE_URL}/api/checkin/today/details/${userId}`,
  suggestedEvents: (userId: number, mood: string) => `${API_BASE_URL}/api/checkin/suggested/${userId}/${mood}`,
  messages: (eventId: number) => `${API_BASE_URL}/api/chat/${eventId}`,
  sendMessage: `${API_BASE_URL}/api/chat`,
  reviews: `${API_BASE_URL}/api/reviews`,
  users: `${API_BASE_URL}/api/users`,
};
