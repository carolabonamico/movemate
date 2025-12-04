import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { View } from 'react-native';

const TabIcon = ({ name, focused, color }: { name: React.ComponentProps<typeof Feather>['name']; focused: boolean; color: string }) => (
    <View>
        <Feather name={name} size={24} color={color} />
    </View>
)

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#F2C57C',
                tabBarInactiveTintColor: '#9ca3af',
                tabBarStyle: {
                    backgroundColor: '#25292e',
                },
                headerShown: false,
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="home" color={color} focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="map"
                options={{
                    title: 'Map',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="map" color={color} focused={focused} />
                    )}}
            />
            <Tabs.Screen
                name="calendar"
                options={{
                    title: 'Calendar',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="calendar" color={color} focused={focused} />
                    )}}
            />
            <Tabs.Screen
                name="plan-event"
                options={{
                    title: 'Plan Event',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="plus-circle" color={color} focused={focused} />
                    )}}
            />
        </Tabs>
    );
}
