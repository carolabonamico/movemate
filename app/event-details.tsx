import Feather from "@expo/vector-icons/Feather";
import { Stack, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function EventDetails() {
    const params = useLocalSearchParams<{
        id: string;
        title: string;
        icon: React.ComponentProps<typeof Feather>['name'];
        description: string;
        event_creator: string;
        event_creator_num_stars: string;
        location: string;
        time: string;
        num_participants: string;
        maximum_num_participants: string;
    }>();

    return (
        <>
            <Stack.Screen options={{
                headerStyle: { backgroundColor: "#528E5A" },
                title: "Event details"
            }}/>
            <View style={styles.eventDetailsContainer}>
                <View style={styles.eventTitleContainer}>
                    <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventTitle}>{params.title}</Text>
                    <Feather name={params.icon as any} size={30} color="#080808ff" />
                </View>

                <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventDescriptionHeader}>Description</Text>
                <Text adjustsFontSizeToFit style={styles.eventDescriptionText}>{params.description}</Text>

                <View style={styles.separator} />

                <View style={styles.eventCreatorSection}>
                    <Text style={styles.eventCreatorText}>Event organized by:</Text>
                    <Text style={styles.eventCreatorName}>{params.event_creator} ({Number(params.event_creator_num_stars)} ⭐)</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventLocationSection}>
                    <Feather name="map-pin" size={24} color="#25292e" />
                    <Text style={styles.eventLocationText}>{params.location}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventTimeSection}>
                    <Feather name="clock" size={24} color="#25292e" />
                    <Text style={styles.eventTimeText}>{params.time}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventParticipantsSection}>
                    <Feather name="users" size={24} color="#25292e" />
                    <Text style={styles.eventParticipantsText}>{params.num_participants} / {params.maximum_num_participants} participants</Text>
                </View>

                <View style={styles.buttons}>
                    <Pressable style={styles.joinButton} onPress={() => { /* Logic to quit the event */ }}>
                        <Text style={styles.joinButtonText}>Quit</Text>
                    </Pressable>
                    <Pressable style={styles.chatButton} onPress={() => { /* Logic to join the event */ }}>
                        <Text style={styles.chatButtonText}>Chat</Text>
                    </Pressable>
                </View>
            </View>
        </>
    );
}


const styles = StyleSheet.create({
    eventTitleContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
    },
    eventTitle: {
        color: "#111827",
        fontWeight: "800",
        fontSize: 28,
    },
    eventDetailsContainer: {
        flex: 1,
        padding: 28,
        backgroundColor: "#F2C57C",
        gap: 18,
    },
    eventDescriptionHeader: {
        fontSize: 20,
        fontWeight: "800",
        marginBottom: 10,
        textAlign: "center",
        color: "#111827",
    },
    eventDescriptionText: {
        fontSize: 18,
        marginBottom: 18,
        color: "#111827",
    },
    eventCreatorSection: {
        marginBottom: 8
    },
    eventCreatorText: {
        fontSize: 20,
        fontWeight: "700",
        textAlign: "center",
        color: "#111827",
    },
    eventCreatorName: {
        fontSize: 20,
        fontWeight: "600",
        textAlign: "center",
        color: "#111827",
    },
    eventLocationSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 8,
    },
    eventLocationText: {
        fontSize: 20,
        color: "#111827",
    },
    eventTimeSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 8,
    },
    eventTimeText: {
        fontSize: 20,
        color: "#111827",
    },
    eventParticipantsSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    eventParticipantsText: {
        fontSize: 20,
        color: "#111827",
    },
    buttons: {
        flexDirection: "column",
        alignItems: "center",
        marginTop: 24,
        gap: 16,
    },
    joinButton: {
        marginTop: 24,
        backgroundColor: "#E15554",
        paddingVertical: 8,
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    joinButtonText: {
        color: "#111827",
        fontSize: 30,
        fontWeight: "800",
        textAlign: "center",
    },
    chatButton: {
        marginTop: 24,
        marginBottom: 12,
        backgroundColor: "#DDAE7E",
        paddingVertical: 8,
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    chatButtonText: {
        color: "#111827",
        fontSize: 30,
        fontWeight: "800",
        textAlign: "center",
    },
    separator: {
        width: "50%",
        height: StyleSheet.hairlineWidth,
        backgroundColor: "#111827",
        marginVertical: 6,
        marginLeft: "25%",
    }
})