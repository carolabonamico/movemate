import { EventsProvider } from '@/assets/utils/eventsContext';
import { LinearGradient } from 'expo-linear-gradient';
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

const HeaderGradient = () => (
  <LinearGradient
    colors={['#f9be7aff', '#fde68a', '#edd77eff']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 0 }}
    style={{ flex: 1 }}
  />
);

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
        <EventsProvider>
          <Stack screenOptions={{ headerTintColor: "#111827", animation: "slide_from_right", headerTitleStyle: { fontFamily: 'Montserrat' }}}>
            <Stack.Screen name="(navBarPages)" options={{ headerShown: false }} />
            <Stack.Screen name="(individualPages)/checkIn" options={{ title: 'Check-In', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/eventDetails" options={{ title: 'Event details', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/editEvent" options={{ title: 'Edit event', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/pastEvents" options={{ title: 'Past events', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/pastEventDetails" options={{ title: 'Past event details', headerBackground: HeaderGradient, }} />
            <Stack.Screen name="(individualPages)/suggestedEvents" options={{ title: 'Suggested events', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/chat" options={{ title: 'Chat Room', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/notFound" options={{ title: 'Oops! Not Found', headerBackground: HeaderGradient }} />
          </Stack>
        </EventsProvider>
      </CheckInContext.Provider>
    </UserContext.Provider>
  );
}


