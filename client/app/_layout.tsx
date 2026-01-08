import { API_ENDPOINTS } from '../assets/utils/apiConfig';
import { EventsProvider } from '../assets/utils/eventsContext';
import { defaultFontFamily } from "../assets/utils/fonts";
import { CheckInContext, UserContext } from '../assets/utils/userContext';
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

  const reloadUser = useCallback(async () => {
    try {
      const res = await fetch(`${API_ENDPOINTS.users}/1`);
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setCurrentUser(data);
        }
      }
    } catch (err) {
      console.error('Error reloading user:', err);
    }
  }, []);

  useEffect(() => {
    reloadUser();
  }, [reloadUser]);

  const loadCheckInStatus = useCallback(async () => {
    if (!currentUser) return;
    try {
      // Check if user has already checked in today
      const checkinRes = await fetch(`${API_ENDPOINTS.checkinToday(currentUser.id)}`);
      if (checkinRes.ok) {
        const checkinData = await checkinRes.json();
        if (checkinData.hasCheckedInToday) {
          // Get today's checkin details to get the mood
          const todaysCheckinRes = await fetch(`${API_ENDPOINTS.todaysCheckin(currentUser.id)}`);
          if (todaysCheckinRes.ok) {
            const todaysCheckin = await todaysCheckinRes.json();
            if (todaysCheckin && todaysCheckin.mood) {
              setCheckInCompleted(true);
              setUserMood(todaysCheckin.mood);
            }
          }
        }
      }
    } catch (err) {
      console.error('Error loading check-in status:', err);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadCheckInStatus();
    }
  }, [currentUser, loadCheckInStatus]);

  const setCheckInStatus = useCallback((completed: boolean, mood: string) => {
    setCheckInCompleted(completed);
    setUserMood(mood);
  }, []);

  const checkInContextValue = useMemo(() => ({
    checkInCompleted,
    userMood,
    setCheckInStatus,
    loadCheckInStatus,
  }), [checkInCompleted, userMood, setCheckInStatus, loadCheckInStatus]);

  return (
    <UserContext.Provider value={{ user: currentUser, reloadUser }}>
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


