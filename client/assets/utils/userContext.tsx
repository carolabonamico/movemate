import { createContext } from 'react';
import { API_ENDPOINTS } from './apiConfig';

export type User = {
  id: number;
  username: string;
  name: string;
  surname: string;
  organizerScore: number;
  streak: number;
  lastCheckin: string;
}

export const UserContext = createContext<{
  user: User | undefined;
  reloadUser: () => void;
} | undefined>(undefined);

export const getOrganizer = async (organizerId: number) : Promise<User | undefined> => {
  try {
    const res = await fetch(`${API_ENDPOINTS.users}/${organizerId}`);
    if (res.ok) {
      const user: User = await res.json();
      return user;
    }
    else {
      const error = res.json();
      console.error("Error fetching organizer:", error);
    }
  }
  catch (error) {
    console.error("Error fetching organizer:", error);
  }
}

type CheckInContext = {
  checkInCompleted: boolean;
  userMood: string;
  setCheckInStatus: (completed: boolean, mood: string) => void;
  loadCheckInStatus: () => void;
}

export const CheckInContext = createContext<CheckInContext>({
  checkInCompleted: false,
  userMood: "",
  setCheckInStatus: () => {},
  loadCheckInStatus: () => {},
});
// Default export containing both contexts
export default {
  UserContext,
  CheckInContext
};