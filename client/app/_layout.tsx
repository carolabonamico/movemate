import { API_ENDPOINTS } from '@/assets/utils/apiConfig';
import { EventsProvider } from '@/assets/utils/eventsContext';
import { defaultFontFamily } from "@/assets/utils/fonts";
import { CheckInContext, UserContext } from '@/assets/utils/userContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '../assets/utils/userContext';

const HeaderGradient = () => (
  <LinearGradient
    colors={['#8b5cf6', '#d946ef', '#ec4899']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 0 }}
    style={{ flex: 1 }}
  />
);

export default function RootLayout() {
  const [checkInCompleted, setCheckInCompleted] =  useState(false);
  const [userMood, setUserMood] = useState("");
  const [currentUser, setCurrentUser] = useState<User | undefined>(undefined);

  useEffect(() => {
    // Fetch user from backend - using user ID 1 (Mattia)
    fetch(`${API_ENDPOINTS.users}/1`)
      .then(res => res.json())
      .then(data => {
        if (data) {
          setCurrentUser(data);
        }
      })
      .catch(err => console.error('Error fetching user:', err));
  }, []);

  const setCheckInStatus = useCallback((completed: boolean, mood: string) => {
    setCheckInCompleted(completed);
    setUserMood(mood);
  }, []);

  const incrementStreak = useCallback(() => {
    setCurrentUser(prev => prev ? { ...prev, streak: prev.streak + 1, lastCheckin: new Date().toISOString() } : prev);
  }, []);

  const checkInContextValue = useMemo(() => ({
    checkInCompleted,
    userMood,
    setCheckInStatus,
    incrementStreak,
  }), [checkInCompleted, userMood, setCheckInStatus, incrementStreak]);

  return (
    <UserContext.Provider value={currentUser}>
      <CheckInContext.Provider value={checkInContextValue}>
        <EventsProvider>
          <Stack screenOptions={{ headerTintColor: "#111827", animation: "slide_from_right", headerTitleStyle: { fontFamily: defaultFontFamily }, headerBackTitle: '' }}>
            <Stack.Screen name="(navBarPages)" options={{ headerShown: false }} />
            <Stack.Screen name="(individualPages)/checkIn" options={{ title: 'Check-In', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/eventDetails" options={{ title: 'Event Details', headerBackground: HeaderGradient }} />
            <Stack.Screen name="(individualPages)/editEvent" options={{ title: 'Edit event',  headerBackground: HeaderGradient }} />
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


