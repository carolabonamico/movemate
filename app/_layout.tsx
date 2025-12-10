import { Stack } from 'expo-router';
import { createContext, useState } from 'react';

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

export default function RootLayout() {
  const [checkInCompleted, setCheckInCompleted] =  useState(false);
  const [userMood, setUserMood] = useState("");

  const setCheckInStatus = (completed: boolean, mood: string) => {
    setCheckInCompleted(completed);
    setUserMood(mood);
  };

  return (
    <UserContext.Provider value="Mattia">
      <CheckInContext.Provider value={{ checkInCompleted, userMood, setCheckInStatus }}>
        <Stack screenOptions={{
          headerStyle: { backgroundColor: '#528E5A' },
          headerTintColor: "#080808ff",
          contentStyle: { backgroundColor: '#F2C57C' },
          animation: "slide_from_right",
        }}>
          <Stack.Screen name="(navBarPages)" options={{ headerShown: false }} />
          <Stack.Screen name="(individualPages)/checkIn" options={{ title: 'Check-In' }} />
          <Stack.Screen name="(individualPages)/eventDetails" options={{ presentation: 'card', title: 'Event details' }} />
          <Stack.Screen name="(individualPages)/pastEvents" options={{ title: 'Past events '}} />
          <Stack.Screen name="(individualPages)/pastEventDetails" options={{ title: 'Past Event details' }} />
          <Stack.Screen name="(individualPages)/suggestedEvents" options={{ title: 'Suggested Events' }} />
          <Stack.Screen name="(individualPages)/notFound" options={{ title: 'Oops! Not Found' }} />
        </Stack>
      </CheckInContext.Provider>
    </UserContext.Provider>
  );
}


