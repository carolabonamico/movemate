import { LoadingScreen } from "@/assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useContext, useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useEvents } from "../../assets/utils/eventsContext";
import { getImageFromType } from "../../assets/utils/imageProvider";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

export default function EventDetails() {
    const user = useContext(UserContext);

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [showJoinConfirmation, setShowJoinConfirmation] = useState(false);
    const [showQuitConfirmation, setShowQuitConfirmation] = useState(false);

    const [event, setEvent] = useState<Event | undefined>(undefined);
    const [joined, setJoined] = useState<boolean>(false);

    const { getEventDetails, getParticipantStatus, toggleJoinEvent, deleteEvent } = useEvents();

    const params = useLocalSearchParams<{ id: string; }>();
    const eventID = Number(params.id);

    const fetchEventDetails = useCallback(async (eventID: number) => {
        setIsLoading(true);
        try {
            const event = await getEventDetails(eventID);
            const joined = await getParticipantStatus(eventID, user?.id);
            setEvent(event);
            setJoined(joined);
        }
        catch (error) {
            console.error("Error fetching event details:", error);
        }
        finally {
            setIsLoading(false);
        }
    }, [getEventDetails, getParticipantStatus, user?.id]);

    useFocusEffect(
        useCallback(() => {
            fetchEventDetails(eventID);
        }, [eventID])
    );

    if (isLoading || !event) {
        return <LoadingScreen text="Loading event details..." />;
    }

    const isOrganizer = (event.organizerId === user?.id);

    const handleJoin = async () => {
        await toggleJoinEvent(eventID);
        await fetchEventDetails(eventID);
        setShowJoinConfirmation(false);
    }

    const handleQuit = async () => {
        if (isOrganizer) {
            await deleteEvent(eventID);
            setShowQuitConfirmation(false);
            router.back()
        }
        else{
            await toggleJoinEvent(eventID);
            await fetchEventDetails(eventID);
            setShowQuitConfirmation(false);
        }
    }

    const handleClosure = () => {
        setShowJoinConfirmation(false);
        setShowQuitConfirmation(false);
    }

    const handleEditButtonPress = () => {
        router.push({
            pathname: "/editEvent",
            params: params,
        })
    }

    const handleChatButtonPress = () => {
        router.push({
            pathname: "/chat",
            params: { eventID: eventID.toString(), eventTitle: event.title },
        });
    }

    return (
        <>
            <Stack.Screen/>
            <View style={styles.eventDetailsContainer}>
                <View style={styles.eventTitleContainer}>
                    <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventTitle}>{event.title}</Text>
                    <Image source={getImageFromType(event.type)} style={{ width: horizontalScale(30), height: verticalScale(30) }} resizeMode="contain" />
                </View>

                <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventDescriptionHeader}>Description</Text>
                <Text adjustsFontSizeToFit style={styles.eventDescriptionText}>{event.description}</Text>

                <View style={styles.separator} />

                <View style={styles.eventCreatorSection}>
                    <Text style={styles.eventCreatorText}>Event organized by:</Text>
                    <Text style={styles.eventCreatorName}>{event.organizerSurname} {event.organizerName} ({Number(event.organizerScore)} ⭐)</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventLocationSection}>
                    <Image source={require("../../assets/images/pin.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }}/>
                    <Text style={styles.eventLocationText}>{event.location}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventTimeSection}>
                    <Image source={require("../../assets/images/alarm-clock.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }} />
                    <Text style={styles.eventTimeText}>{event.date.split('T')[0]}</Text>
                    <Text style={styles.eventTimeText}>{event.date.split('T')[1].substring(0,5)}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventParticipantsSection}>
                    <Image source={require("../../assets/images/bell.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }} />
                    <Text style={styles.eventParticipantsText}>{event.numParticipants} / {event.maxParticipants} participants</Text>
                </View>

                <View style={styles.buttons}>
                    <View style={{ flexDirection: "row", gap: horizontalScale(12) }}>
                        { isOrganizer ? (
                            <>
                                <Pressable style={styles.editButton} onPress={() => handleEditButtonPress()} >
                                    <Text style={styles.editButtonText}>Edit</Text>
                                </Pressable>
                                <Pressable style={styles.quitButton} onPress={() => setShowQuitConfirmation(true)}>
                                    <Text style={styles.quitButtonText}>Delete</Text>
                                </Pressable>
                            </>
                        ) : (
                            <>
                                {!joined ? (
                                    <Pressable style={styles.joinButton} onPress={() => setShowJoinConfirmation(true)}>
                                        <Text style={styles.joinButtonText}>Join</Text>
                                    </Pressable>
                                ) : (
                                    <Pressable style={styles.quitButton} onPress={() => setShowQuitConfirmation(true)}>
                                        <Text style={styles.quitButtonText}>Quit</Text>
                                    </Pressable>
                                )}
                            </>
                        )}
                    </View>
                    
                    <LinearGradient colors={['#f9be7aff', '#fde68a', '#edd77eff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.chatButton} >
                        <Pressable onPress={() => handleChatButtonPress() }>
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
                            {isOrganizer ? (
                                <>
                                    <Text style={styles.modalTitle}>Are you sure you want to delete this event?</Text>
                                    <Text style={styles.modalSubtitle}>This action cannot be undone. All participants will lose access to this event.</Text>
                                </>
                            ) : (
                                <Text style={styles.modalTitle}>Are you sure you want to quit this event?</Text>
                            )}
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
    editButton: {
        marginTop: verticalScale(24),
        backgroundColor: "#528E5A",
        paddingVertical: verticalScale(8),
        width: "35%",
        alignSelf: "center",
        borderRadius: moderateScale(18),
    },
    editButtonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(28),
        fontWeight: "800",
        textAlign: "center",
        fontFamily: "Montserrat",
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