import { Stack } from 'expo-router';
import { createContext } from 'react';

export const UserContext = createContext("Mattia");

export default function RootLayout() {
  return (
    <UserContext.Provider value="Mattia">
      <Stack screenOptions={{
        headerStyle: { backgroundColor: '#528E5A' },
        headerTintColor: "#080808ff",
        contentStyle: { backgroundColor: '#F2C57C' },
        animation: "slide_from_right",
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="event-details" options={{ presentation: 'card', title: 'Event details' }} />
        <Stack.Screen name="past-events" options={{ title: 'Past events '}} />
        <Stack.Screen name="past-events-details" options={{ title: 'Past Event details' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Oops! Not Found' }} />
      </Stack>
    </UserContext.Provider>
  );
}


