import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { EventCard } from "../../assets/components/eventCard";
import type { Event } from "../data";
import { pastEvents } from "../data";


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
            pathname: "/pastEventDetails",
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
                            <Image source={require("../../assets/images/memo.png")} style={styles.reviewedBadge}  />
                        )}
                        <EventCard
                            key={event.id}
                            title={event.title}
                            icon={event.icon}
                            event_creator={event.event_creator}
                            event_creator_num_stars={String(event.event_creator_num_stars)}
                            time={event.time}
                            location={event.location}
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
        backgroundColor: "#F5F5F5",
        alignItems: "center",
        justifyContent: "flex-start",
        flexGrow: 1,
    },
    pastEventsList: {
        flexDirection: "column",
        width: "100%",
        paddingHorizontal: horizontalScale(20),
        paddingVertical: verticalScale(10),
        gap: verticalScale(16),
    },
    pastEventCardContainer: {
        position: "relative",
        width: "100%",
    },
    reviewedBadge: {
        position: "absolute",
        width: horizontalScale(30),
        height: verticalScale(30),
        top: verticalScale(-8),
        right: horizontalScale(-8),
        padding: moderateScale(4),
        zIndex: 1,
    },
});