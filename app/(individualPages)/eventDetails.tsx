import Feather from "@expo/vector-icons/Feather";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { myUpcomingEvents, suggestedEvents } from "../data";

export default function EventDetails() {
    const router = useRouter();
    const [showJoinConfirmation, setShowJoinConfirmation] = useState(false);
    const [showQuitConfirmation, setShowQuitConfirmation] = useState(false);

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
        joined: string;
    }>();

    const handleJoin = () => {
        const eventIndex = suggestedEvents.findIndex(e => e.id === Number(params.id));
        if (eventIndex !== -1) {
            suggestedEvents[eventIndex].joined = true;
            suggestedEvents[eventIndex].num_participants += 1;
            myUpcomingEvents.push(suggestedEvents[eventIndex]);
        }

        setTimeout(() => {
            router.back();
        }, 500);
    }

    const handleQuit = () => {
        const eventIndex = myUpcomingEvents.findIndex(e => e.id === Number(params.id));
        if (eventIndex !== -1) {
            // Check if the event removed from the upcomingEvents is already in suggested events (i.e check if the user has joined an event and then quit it)
            const suggestedIndex = suggestedEvents.findIndex(e => e.id === eventIndex);
            if (suggestedIndex !== -1) {
                // Update the event status to set it to not joined after the user has joined it before
                suggestedEvents[suggestedIndex].joined = false;
                suggestedEvents[suggestedIndex].num_participants -= 1;
            }
            else{
                // If the user removes an upcoming event from the home, repush it into the suggested events
                const event = myUpcomingEvents[eventIndex];

                event.joined = false;
                event.num_participants -= 1;

                // Remove the event from the upcoming events
                myUpcomingEvents.splice(eventIndex, 1);

                // Re-add it to the suggested events
                suggestedEvents.push(event);
            }
        }

        setTimeout(() => {
            router.back();
        }, 500);
    }

    const handleClosure = () => {
        setShowQuitConfirmation(false);
    }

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
                    { params.joined === "false" ? (
                        <Pressable style={styles.joinButton} onPress={() => setShowJoinConfirmation(true)}>
                            <Text style={styles.joinButtonText}>Join</Text>
                        </Pressable>
                    ): (
                        <Pressable style={styles.quitButton} onPress={() => setShowQuitConfirmation(true)}>
                            <Text style={styles.quitButtonText}>Quit</Text>
                        </Pressable>
                    )}
                    
                    <Pressable style={styles.chatButton} onPress={() => { /* Logic to join the event chat */ }}>
                        <Text style={styles.chatButtonText}>Chat</Text>
                    </Pressable>
                </View>

                <Modal visible={showJoinConfirmation} transparent animationType="fade" onRequestClose={() => handleClosure()}>
                    <Pressable style={styles.modalLayout} onPress={() => handleClosure()}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Are you sure you want to join this event?</Text>
                            <Text style={styles.modalSubtitle}>You can quit the event later if you change your mind.</Text>
                            <View style={styles.modalButtons}>
                                <Pressable style={styles.modalButtonConfirm} onPress={() => handleJoin()}>
                                    <Text style={styles.modalButtonText}>Yes</Text>
                                </Pressable>
                                <Pressable style={styles.modalButtonCancel} onPress={() => setShowJoinConfirmation(false)}>
                                    <Text style={styles.modalButtonText}>No</Text>
                                </Pressable>
                            </View>
                        </View>
                    </Pressable>
                </Modal>

                <Modal visible={showQuitConfirmation} transparent animationType="fade" onRequestClose={() => handleClosure()}>
                    <Pressable style={styles.modalLayout} onPress={() => handleClosure()}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Are you sure you want to quit this event?</Text>
                            <View style={styles.modalButtons}>
                                <Pressable style={styles.modalButtonConfirm} onPress={() => handleQuit()}>
                                    <Text style={styles.modalButtonText}>Yes</Text>
                                </Pressable>
                                <Pressable style={styles.modalButtonCancel} onPress={() => setShowQuitConfirmation(false)}>
                                    <Text style={styles.modalButtonText}>No</Text>
                                </Pressable>
                            </View>
                        </View>
                    </Pressable>
                </Modal>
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
        backgroundColor: "#528E5A",
        paddingVertical: 8,
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    joinButtonText: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "800",
        textAlign: "center",
    },
    quitButton: {
        marginTop: 24,
        backgroundColor: "#E15554",
        paddingVertical: 8,
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    quitButtonText: {
        color: "#FFFFFF",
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
    },
    modalLayout: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
    },
    modalContent: {
        backgroundColor: "#F2C57C",
        borderRadius: 20,
        padding: 30,
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#111827",
        maxWidth: "75%",
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 20,
        textAlign: "center",
    },
    modalSubtitle: {
        fontSize: 16,
        fontWeight: "500",
        color: "#111827",
        textAlign: "center",
    },
    modalButtons: {
        flexDirection: "row",
        gap: 16,
        marginTop: 24,
    },
    modalButtonCancel: {
        backgroundColor: "#E15554",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    modalButtonConfirm: {
        backgroundColor: "#528E5A",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    modalButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
    },
})