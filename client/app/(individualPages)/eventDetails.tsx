import { LoadingScreen } from "@/assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useContext, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useEvents } from "../../assets/utils/eventsContext";
import { getImageFromType } from "../../assets/utils/imageProvider";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

export default function EventDetails() {
    const user = useContext(UserContext);
    const params = useLocalSearchParams();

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
            <Stack.Screen
                options={{
                    headerBackTitle: Array.isArray(params.fromTab)
                    ? params.fromTab[0]
                    : params.fromTab || "Back"
                }}
            />
            <View style={styles.mainContainer}>
                <ScrollView 
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.cardContainer}>
                        <View style={styles.headerRow}>
                            <Text numberOfLines={3} adjustsFontSizeToFit style={styles.eventTitle}>{event.title}</Text>
                            <Image source={getImageFromType(event.type)} style={styles.typeIcon} resizeMode="contain" />
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoText}>
                                <Text style={{fontWeight: '600'}}>Organized by: </Text>
                                    {event.organizerSurname} {event.organizerName} 
                                <Text style={{fontWeight: '400', fontSize: moderateScale(14)}}> ({Number(event.organizerScore)} ⭐)</Text>
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.descriptionText}>{event.description}</Text>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Date & Time</Text>
                        <View style={styles.infoRow}>
                            <Image source={require("../../assets/images/calendar.png")} style={styles.icon} />
                            <Text style={styles.infoText}>{event.date.split('T')[0]}</Text>
                        </View>
                        <View style={[styles.infoRow, { marginTop: verticalScale(8) }]}>
                             <Image source={require("../../assets/images/alarm-clock.png")} style={styles.icon} />
                            <Text style={styles.infoText}>{event.date.split('T')[1].substring(0,5)}</Text>
                        </View>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Location</Text>
                        <View style={styles.infoRow}>
                            <Image source={require("../../assets/images/pin.png")} style={styles.icon} />
                            <Text style={styles.infoText}>{event.location}</Text>
                        </View>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Participants</Text>
                        <View style={styles.infoRow}>
                            <Image source={require("../../assets/images/users.png")} style={styles.icon} /> 
                            <Text style={styles.infoText}>{event.numParticipants} / {event.maxParticipants} joined</Text>
                        </View>
                    </View>
                </ScrollView>

                <View style={styles.footerContainer}>
                    <View style={styles.buttons}>
                        <View style={{ flexDirection: "row", gap: horizontalScale(12) }}>
                            { isOrganizer ? (
                                <>
                                    <Pressable style={styles.editButton} onPress={() => handleEditButtonPress()} >
                                        <Text style={styles.buttonPink}>Edit</Text>
                                    </Pressable>
                                    <Pressable style={styles.quitButton} onPress={() => setShowQuitConfirmation(true)}>
                                        <Text style={styles.buttonBlack}>Delete</Text>
                                    </Pressable>
                                </>
                            ) : (
                                <>
                                    {!joined ? (
                                        <Pressable style={styles.joinButton} onPress={() => setShowJoinConfirmation(true)}>
                                            <Text style={styles.buttonPink}>Join</Text>
                                        </Pressable>
                                    ) : (
                                        <Pressable style={styles.quitButton} onPress={() => setShowQuitConfirmation(true)}>
                                            <Text style={styles.buttonBlack}>Quit</Text>
                                        </Pressable>
                                    )}
                                </>
                            )}
                        </View>
                        <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.chatButtonContainer} >
                                <Pressable style={styles.chatButton} onPress={() => handleChatButtonPress() }>
                                    <Text style={styles.buttonText}>Chat</Text>
                                </Pressable>
                        </LinearGradient>
                    </View>
                </View>

                <Modal visible={showJoinConfirmation} transparent animationType="fade" onRequestClose={() => handleClosure()}>
                    <Pressable style={styles.modalLayout} onPress={() => handleClosure()}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Are you sure you want to join this event?</Text>
                            <Text style={styles.modalSubtitle}>You can quit the event later if you change your mind.</Text>
                            <View style={styles.modalButtons}>
                                <Pressable style={styles.modalButtonConfirm} onPress={() => handleJoin()}>
                                    <Text style={styles.buttonPink}>Yes</Text>
                                </Pressable>
                                <Pressable style={styles.modalButtonCancel} onPress={() => setShowJoinConfirmation(false)}>
                                    <Text style={styles.buttonBlack}>No</Text>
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
                                    <Text style={styles.buttonPink}>Yes</Text>
                                </Pressable>
                                <Pressable style={styles.modalButtonCancel} onPress={() => setShowQuitConfirmation(false)}>
                                    <Text style={styles.buttonBlack}>No</Text>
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
    mainContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    scrollContent: {
        padding: moderateScale(20),
        paddingBottom: verticalScale(120), 
    },
    footerContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#ffffffc1",
        paddingVertical: verticalScale(15),
        paddingHorizontal: horizontalScale(20),
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 10,
        zIndex: 10,
    },
    buttons: {
        flexDirection: "column",
        alignItems: "center",
        gap: verticalScale(12),
    },
    cardContainer: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(16),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: horizontalScale(10),
    },
    sectionTitle: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        marginBottom: verticalScale(10),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventTitle: {
        flex: 1,
        color: "#111827",
        fontWeight: "800",
        fontSize: moderateScale(22),
        fontFamily: defaultFontFamily,
    },
    typeIcon: {
        width: horizontalScale(40),
        height: verticalScale(40),
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    icon: {
        width: horizontalScale(24),
        height: verticalScale(24),
        marginRight: horizontalScale(10),
        resizeMode: "contain",
    },
    infoText: {
        fontSize: moderateScale(16),
        color: "#111827",
        fontFamily: defaultFontFamily,
        flex: 1,
    },
    descriptionText: {
        fontSize: moderateScale(16),
        color: "#111827",
        fontFamily: defaultFontFamily,
        lineHeight: verticalScale(22),
    },
    joinButton: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        width: horizontalScale(120),
        minWidth: "35%",
        borderRadius: moderateScale(30),
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
    quitButton: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        minWidth: "35%",
        borderRadius: moderateScale(30),
        alignItems: "center",
        justifyContent: "center",
    },
    editButton: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        minWidth: "35%",
        borderRadius: moderateScale(30),
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
    chatButtonContainer: {
        width: "35%",
        alignSelf: "center",
        borderRadius: moderateScale(30),
        overflow: 'hidden',
    },
    chatButton: {
        paddingVertical: verticalScale(12),
        alignItems: "center",
        justifyContent: "center",
        width: '100%',
    },
    buttonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(16),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    buttonBlack: {
        color: "#000000ff",
        fontSize: moderateScale(16),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    buttonPink: {
        color: "#d946ef",
        fontSize: moderateScale(16),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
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
        borderRadius: moderateScale(30),
        padding: horizontalScale(30),
        alignItems: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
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
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(30),
        alignItems: "center",
    },
    modalButtonConfirm: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(30),
        alignItems: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
});