import { horizontalScale, verticalScale } from "@/assets/utils/dimensions";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { EventCard } from "../../assets/components/eventCard";
import { useEvents } from "../../assets/utils/eventsContext";
import type { Event } from "../data";


export default function suggestedEventsScreen() {
    const router = useRouter();

    const { suggestedEvents, refreshEvents } = useEvents();

    const onSuggestedEventPress = (e: Event) => {
        router.push({
            pathname: "/eventDetails",
            params: {
                id: String(e.id),
                title: e.title,
                type: e.type,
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
                {suggestedEvents.map((event) => (
                    <View key={event.id} style={styles.suggestedEventCardContainer}>
                        <EventCard
                            key={event.id}
                            title={event.title}
                            type={event.type}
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
});