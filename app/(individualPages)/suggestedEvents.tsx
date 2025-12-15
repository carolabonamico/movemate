import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { EventCard } from "../../assets/components/eventCard";
import type { Event } from "../data";
import { suggestedEvents } from "../data";


export default function suggestedEventsScreen() {
    const router = useRouter();

    // Mockup
    const [ events, setEvents ] = useState<Event[]>(suggestedEvents);

    // Refresh the events list when the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            setEvents([...suggestedEvents]);
        }, [])
    );


    const onSuggestedEventPress = (e: Event) => {
        router.push({
            pathname: "/eventDetails",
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
                joined: String(e.joined),
            },
        });
    };


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.suggestedEventsList}>
                {events.map((event) => (
                    <View key={event.id} style={styles.suggestedEventCardContainer}>
                        { event.joined && (
                            <Image source={require("../../assets/images/check-mark-2.png")} style={styles.joinBadge} />
                        )}
                        <EventCard
                            key={event.id}
                            title={event.title}
                            icon={event.icon}
                            event_creator={event.event_creator}
                            event_creator_num_stars={String(event.event_creator_num_stars)}
                            time={event.time}
                            location={event.location}
                            onPress={() => onSuggestedEventPress(event)}
                            variant="suggested"
                        />
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#F5F5F5",
        alignItems: "center",
        justifyContent: "flex-start",
        flexGrow: 1,
    },
    suggestedEventsList: {
        flexDirection: "column",
        alignContent: "center",
        width: "100%",
        paddingHorizontal: horizontalScale(20),
        paddingVertical: verticalScale(10),
        gap: verticalScale(16),
    },
    suggestedEventCardContainer: {
        position: "relative",
        width: "100%",
    },
    joinBadge: {
        position: "absolute",
        width: horizontalScale(30),
        height: verticalScale(30),
        top: verticalScale(-8),
        right: horizontalScale(-8),
        padding: moderateScale(4),
        zIndex: 1,
    },
});