import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { myUpcomingEvents, mySuggestedEvents } from "../data";
import webSocketService from "@/assets/components/webSocketService";

export default function EventDetails() {
    const router = useRouter();
    const [showJoinConfirmation, setShowJoinConfirmation] = useState(false);
    const [showQuitConfirmation, setShowQuitConfirmation] = useState(false);

    // Assuming user data - in real app, get from auth/context
    const userId = 1; // Example
    const userName = 'User1'; // Example

    const params = useLocalSearchParams<{
        id: string;
        title: string;
        icon: string;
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
        const eventIndex = mySuggestedEvents.findIndex(e => e.id === Number(params.id));
        if (eventIndex !== -1) {
            mySuggestedEvents[eventIndex].joined = true;
            mySuggestedEvents[eventIndex].num_participants += 1;
            myUpcomingEvents.push(mySuggestedEvents[eventIndex]);
            
            // Send WebSocket join message when user joins event
            webSocketService.connect();
            webSocketService.joinEvent(Number(params.id));
        }

        setTimeout(() => {
            router.back();
        }, 500);
    }

    const handleQuit = () => {
        const eventIndex = myUpcomingEvents.findIndex(e => e.id === Number(params.id));
        if (eventIndex !== -1) {
            // Check if the event removed from the upcomingEvents is already in suggested events (i.e check if the user has joined an event and then quit it)
            const suggestedIndex = mySuggestedEvents.findIndex(e => e.id === eventIndex);
            if (suggestedIndex === -1) {
                // If the user removes an upcoming event from the home, repush it into the suggested events
                const event = myUpcomingEvents[eventIndex];

                event.joined = false;
                event.num_participants -= 1;

                // Remove the event from the upcoming events
                myUpcomingEvents.splice(eventIndex, 1);

                // Re-add it to the suggested events
                mySuggestedEvents.push(event);
            }
            else{
                // Update the event status to set it to not joined after the user has joined it before
                mySuggestedEvents[suggestedIndex].joined = false;
                mySuggestedEvents[suggestedIndex].num_participants -= 1;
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
            <Stack.Screen/>
            <View style={styles.eventDetailsContainer}>
                <View style={styles.eventTitleContainer}>
                    <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventTitle}>{params.title}</Text>
                    <Image source={{ uri: params.icon }} style={{ width: horizontalScale(30), height: verticalScale(30) }} resizeMode="contain" />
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
                    <Image source={require("../../assets/images/pin.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }}/>
                    <Text style={styles.eventLocationText}>{params.location}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventTimeSection}>
                    <Image source={require("../../assets/images/alarm-clock.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }} />
                    <Text style={styles.eventTimeText}>{params.time}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventParticipantsSection}>
                    <Image source={require("../../assets/images/bell.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }} />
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
                    
                    <LinearGradient colors={['#f9be7aff', '#fde68a', '#edd77eff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.chatButton} >
                        <Pressable onPress={() => router.push({ pathname: '/(individualPages)/chat', params: { eventID: params.id, eventTitle: params.title } })}>
                            <Text style={styles.chatButtonText}>Chat</Text>
                        </Pressable>
                    </LinearGradient>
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
        gap: verticalScale(10),
    },
    eventTitle: {
        color: "#111827",
        fontWeight: "800",
        fontSize: moderateScale(26),
        fontFamily: defaultFontFamily,
    },
    eventDetailsContainer: {
        flex: 1,
        padding: horizontalScale(28),
        gap: verticalScale(16),
    },
    eventDescriptionHeader: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        marginBottom: verticalScale(10),
        textAlign: "center",
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventDescriptionText: {
        fontSize: moderateScale(16),
        marginBottom: verticalScale(16),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventCreatorSection: {
        marginBottom: verticalScale(8),
    },
    eventCreatorText: {
        fontSize: moderateScale(18),
        fontWeight: "700",
        textAlign: "center",
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventCreatorName: {
        fontSize: moderateScale(18),
        fontWeight: "600",
        textAlign: "center",
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventLocationSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(10),
        marginBottom: verticalScale(8),
    },
    eventLocationText: {
        fontSize: moderateScale(18),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventTimeSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(10),
        marginBottom: verticalScale(8),
    },
    eventTimeText: {
        fontSize: moderateScale(18),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventParticipantsSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(10),
    },
    eventParticipantsText: {
        fontSize: moderateScale(18),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    buttons: {
        flexDirection: "column",
        alignItems: "center",
        marginTop: verticalScale(24),
        gap: verticalScale(12),
    },
    joinButton: {
        marginTop: verticalScale(24),
        backgroundColor: "#528E5A",
        paddingVertical: verticalScale(8),
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    joinButtonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(28),
        fontWeight: "800",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    quitButton: {
        marginTop: verticalScale(24),
        backgroundColor: "#E15554",
        paddingVertical: verticalScale(8),
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    quitButtonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(28),
        fontWeight: "800",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    chatButton: {
        marginTop: verticalScale(16),
        marginBottom: verticalScale(12),
        paddingVertical: verticalScale(8),
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    chatButtonText: {
        color: "#111827",
        fontSize: moderateScale(28),
        fontWeight: "800",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    separator: {
        width: "50%",
        height: StyleSheet.hairlineWidth,
        backgroundColor: "#111827",
        marginVertical: verticalScale(6),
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
        backgroundColor: "#F5F5F5",
        borderRadius: 20,
        padding: horizontalScale(30),
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#111827",
        maxWidth: "75%",
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        color: "#111827",
        marginBottom: verticalScale(20),
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalSubtitle: {
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#111827",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalButtons: {
        flexDirection: "row",
        gap: horizontalScale(16),
        marginTop: verticalScale(24),
    },
    modalButtonCancel: {
        backgroundColor: "#E15554",
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(20),
        borderRadius: 12,
    },
    modalButtonConfirm: {
        backgroundColor: "#528E5A",
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(20),
        borderRadius: 12,
    },
    modalButtonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(16),
        fontWeight: "700",
        fontFamily: defaultFontFamily,
    },
})