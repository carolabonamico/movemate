// API Configuration
export const API_BASE_URL = 'http://10.81.146.36:3000';
export const WS_URL = 'ws://10.81.146.36:8080';

// API Endpoints
export const API_ENDPOINTS = {
  events: `${API_BASE_URL}/api/events`,
  checkin: `${API_BASE_URL}/api/checkin`,
  messages: (eventId: number) => `${API_BASE_URL}/api/chat/${eventId}`,
  sendMessage: `${API_BASE_URL}/api/chat`,
  reviews: `${API_BASE_URL}/api/reviews`,
  users: `${API_BASE_URL}/api/users`,
};
