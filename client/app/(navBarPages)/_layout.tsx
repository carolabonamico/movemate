import Feather from '@expo/vector-icons/Feather';
import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import { StyleSheet, View, Text } from 'react-native';

const TabIcon = ({ name, focused, color, title }: { name: React.ComponentProps<typeof Feather>['name']; focused: boolean; color: string; title: string }) => {
    if (focused) {
        return (
            <LinearGradient colors={[ '#8b5cf6', '#d946ef', '#ec4899' ]} start={{ x: 0, y: 0}} end={{ x: 1, y: 1}} style={styles.focusedTabContainer} >
                <Feather name={name} size={24} color="#F5F5F5" />
                <Text style={styles.focusedTabText}>{title}</Text>
            </LinearGradient>
        );
    } else {
        return (
            <View style={styles.tabContainer}>
                <View style={styles.iconContainer}>
                    <Feather name={name} size={24} color="#111827" />
                </View>
                <Text style={styles.tabText}>{title}</Text>
            </View>
        );
    }
}

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#F5F5F5',
                tabBarInactiveTintColor: '#111827',
                tabBarStyle: {
                    backgroundColor: '#F5F5F5',
                    height: 75,
                },
                tabBarItemStyle: {
                    marginTop: 10,
                    paddingBottom: 10,
                    width: 80,
                    height: 60,
                },
                tabBarShowLabel: false,
                headerShown: false,
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="home" color={color} focused={focused} title="Home" />
                    ),
                }}
            />
            <Tabs.Screen
                name="map"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="map" color={color} focused={focused} title="Map" />
                    )}}
            />
            <Tabs.Screen
                name="calendar"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="calendar" color={color} focused={focused} title="Calendar" />
                    )}}
            />
            <Tabs.Screen
                name="planEvent"
                options={{
                    tabBarIcon: ({ color, focused }) => (
                        <TabIcon name="plus-circle" color={color} focused={focused} title="Plan Event" />
                    )}}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    focusedTabContainer: {
        width: 80,
        height: 60,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
    },
    tabContainer: {
        width: 80,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
    },
    iconContainer: {
        width: 50,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    focusedTabText: {
        color: '#F5F5F5',
        fontSize: 12,
        fontFamily: defaultFontFamily,
        fontWeight: '600',
        marginTop: 2,
    },
    tabText: {
        color: '#111827',
        fontSize: 12,
        fontFamily: defaultFontFamily,
        fontWeight: '600',
        marginTop: 2,
    }
})
