import { createContext } from 'react';

export const UserContext = createContext("Mattia");

type CheckInContext = {
  checkInCompleted: boolean;
  userMood: string;
  setCheckInStatus: (completed: boolean, mood: string) => void;
}

export const CheckInContext = createContext<CheckInContext>({
  checkInCompleted: false,
  userMood: "",
  setCheckInStatus: () => {},
});
// Default export containing both contexts
export default {
  UserContext,
  CheckInContext
};