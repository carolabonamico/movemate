import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import EventCard from "../assets/components/event-card";
import type { Event } from "./(tabs)/data";
import { pastEvents } from "./(tabs)/data";


export default function PastEventsScreen() {

    const router = useRouter();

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
            },
        });
    };


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.past_events_list}>
                {pastEvents.map((event) => (
                    <EventCard
                        key={event.id}
                        title={event.title}
                        icon={event.icon as any}
                        time={event.time}
                        location={event.location}
                        onPress={() => onPastEventPress(event)}
                        variant="past"
                    />
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F2C57C",
        alignItems: "center",
        justifyContent: "flex-start",
    },
    past_events_list: {
        flexDirection: "column",
        alignContent: "center",
        width: "90%",
        padding: 10,
    },
});