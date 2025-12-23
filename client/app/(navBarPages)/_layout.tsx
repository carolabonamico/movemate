import Feather from '@expo/vector-icons/Feather';
import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

const TabIcon = ({ name, focused, color }: { name: React.ComponentProps<typeof Feather>['name']; focused: boolean; color: string }) => {
    return (
        (focused ? (
                <LinearGradient colors={[ '#8b5cf6', '#d946ef', '#ec4899' ]} start={{ x: 0, y: 0}} end={{ x: 1, y: 1}} style={styles.gradientBackground} >
                    <Feather name={name} size={24} color="#F5F5F5" />
                </LinearGradient>
        ) : (
            <View style={styles.iconContainer}>
                <Feather name={name} size={24} color="#111827" />
            </View>
        ))
    );
}

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#F5F5F5',
                tabBarInactiveTintColor: '#111827',
                tabBarStyle: {
                    backgroundColor: '#F5F5F5',
                },
                tabBarItemStyle: {
                    marginTop: 12,
                },
                tabBarLabelStyle: {
                    marginBottom: 12,
                    fontFamily: defaultFontFamily,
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
                name="planEvent"
                options={{
                    title: 'Plan Event',
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="plus-circle" color={color} focused={focused} />
                    )}}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    gradientBackground: {
        width: 60,
        height: 55,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        width: 50,
        height: 55,
        alignItems: 'center',
        justifyContent: 'center',
    }
})
