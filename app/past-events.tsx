import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { EventCard } from "../assets/components/event-card";
import type { Event } from "./(tabs)/data";
import { pastEvents } from "./(tabs)/data";


export default function PastEventsScreen() {
    const router = useRouter();

    // Mockup
    const [ events, setEvents ] = useState<Event[]>(pastEvents);

    // Refresh the events list when the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            setEvents([...pastEvents]);
        }, [])
    );


    const onPastEventPress = (e: Event) => {
        router.push({
            pathname: "/past-events-details",
            params: {
                id: String(e.id),
                title: e.title,
                icon: e.icon,
                description: e.description,
                event_creator: e.event_creator,
                event_creator_num_stars: String(e.event_creator_num_stars),
                location: e.location,
                time: e.time,
                num_participants: String(e.num_participants),
                maximum_num_participants: String(e.maximum_num_participants),
                reviewed: String(e.reviewed),
                reviewScore: String(e.reviewScore),
            },
        });
    };


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.pastEventsList}>
                {events.map((event) => (
                    <View key={event.id} style={styles.pastEventCardContainer}>
                        { event.reviewed && (
                            <Feather style={styles.reviewedBadge} name="check-circle" size={20} color="#111827" />
                        )}
                        <EventCard
                            key={event.id}
                            title={event.title}
                            icon={event.icon as any}
                            event_creator={event.event_creator}
                            event_creator_num_stars={String(event.event_creator_num_stars)}
                            time={event.time}
                            location={event.location}
                            reviewed={event.reviewed}
                            onPress={() => onPastEventPress(event)}
                            variant="past"
                        />
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#F2C57C",
        alignItems: "center",
        justifyContent: "flex-start",
    },
    pastEventsList: {
        flexDirection: "column",
        alignContent: "center",
        width: "90%",
        padding: 10,
    },
    pastEventCardContainer: {
        position: "relative",
    },
    reviewedBadge: {
        position: "absolute",
        top: -8,
        right: -8,
        backgroundColor: "#E15554",
        padding: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#111827",
        zIndex: 1,
    },
});