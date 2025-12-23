import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { useRouter } from "expo-router";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { EventCard } from "../../assets/components/eventCard";
import { useEvents } from "../../assets/utils/eventsContext";
import type { Event } from "../data";


export default function PastEventsScreen() {
    const router = useRouter();

    const { pastEvents, refreshEvents } = useEvents();

    const onPastEventPress = (e: Event) => {
        router.push({
            pathname: "/pastEventDetails",
            params: { id: String(e.id) },
        });
    };


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.pastEventsList}>
                {pastEvents.map((event) => (
                    <View key={event.id} style={styles.pastEventCardContainer}>
                        { event.reviewed && (
                            <Image source={require("../../assets/images/memo.png")} style={styles.reviewedBadge}  />
                        )}
                        <EventCard
                            key={event.id}
                            title={event.title}
                            type={event.type}
                            event_creator={event.event_creator}
                            event_creator_num_stars={String(event.event_creator_num_stars)}
                            date={event.date}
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