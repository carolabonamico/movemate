import { LinearGradient } from "expo-linear-gradient";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { useContext, useState } from "react";
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { horizontalScale, moderateScale, verticalScale } from "../../assets/utils/dimensions";
import { useEvents } from "../../assets/utils/eventsContext";
import type { ValidateResult } from "../../assets/utils/inputValidator";
import { validateInputs } from "../../assets/utils/inputValidator";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";
import { eventTypes } from "../data";

export default function PlanEventScreen() {

    const user = useContext(UserContext);

    const { upcomingEvents, checkIfEventAlreadyExists, planEvent } = useEvents();

    const [eventTitle, setEventTitle] = useState("");
    const [eventType, setEventType] = useState("");
    const [eventDate, setEventDate] = useState("");
    const [eventTime, setEventTime] = useState("");
    const [eventLocation, setEventLocation] = useState("");
    const [maxParticipants, setMaxParticipants] = useState("");
    const [eventDescription, setEventDescription] = useState("");

    const [showPlanError, setShowPlanError] = useState(false);
    const [planError, setPlanError] = useState("");
    const [showCreationConfirmation, setShowCreationConfirmation] = useState(false);

    const inputValidator = () => {
        const result: ValidateResult = validateInputs(eventTitle, eventType, eventDescription, eventLocation, eventDate, eventTime, maxParticipants);

        if (!result.valid) {
            return result.errorMessage;
        }
    }

    const resetFields = () => {
        setEventTitle("");
        setEventType("");
        setEventDate("");
        setEventTime("");
        setEventLocation("");
        setMaxParticipants("");
        setEventDescription("");
    }

    const handlePlanButtonPress = () => {

        const error = inputValidator();

        if (error) {
            setPlanError(error);
            setShowPlanError(true);
            setShowCreationConfirmation(false);
            return;
        }

        const newEvent: Event = {
            id: upcomingEvents.length + 1,
            title: eventTitle.trim(),
            type: eventType,
            description: eventDescription.trim(),
            event_creator: user,
            event_creator_num_stars: 3.0,
            location: eventLocation.trim(),
            latitude: 0.0,
            longitude: 0.0,
            date: eventDate.trim(),
            time: eventTime.trim(),
            num_participants: 1,
            maximum_num_participants: parseInt(maxParticipants),
            reviewed: false,
            reviewScore: 0,
            joined: true,
        };

        if (checkIfEventAlreadyExists(newEvent)) {
            setPlanError("You have already planned this event");
            setShowPlanError(true);
            return;
        }

        planEvent(newEvent);
        setShowCreationConfirmation(false);
        resetFields();
    }

    return (
        <KeyboardAvoidingView style={styles.planEventPageContainer} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 20}>

            <Modal visible={showPlanError} transparent animationType="fade" onRequestClose={() => setShowPlanError(false)}>
                <View style={styles.modalLayout}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Event Creation Failure</Text>
                        <Text style={styles.modalSubtitle}>The event was not planned. {planError} </Text>
                        <Pressable onPress={() => setShowPlanError(false) } style={styles.modalButtonContinue}>
                            <Text style={styles.modalButtonContinueText}>Got it</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>


            <Text style={styles.pageHeader}>Plan an Event</Text>
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === "ios" ? "on-drag" : "interactive"} showsVerticalScrollIndicator={false}>
                <View style={styles.titleInput}>
                    <Text style={styles.title}>Event Title</Text>
                    <TextInput placeholder="ex. Summer Party" value={eventTitle} onChangeText={setEventTitle} style={styles.input} />
                </View>
                <View style={styles.eventTypeContainer}>
                    <Text style={styles.title}>Event Type</Text>
                    <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginVertical: 10 }}>
                        <View style={styles.eventTypesList}>
                            {eventTypes.map((type) => (
                                <Pressable key={type.key} onPress={() => setEventType(type.key)} style={[styles.eventTypeItem, { backgroundColor: eventType === type.key ? "#8b5cf6" : "#F3F4F6" }]}>
                                    <Image source={type.icon} style={styles.eventTypeIcon} />
                                    <Text style={{ color: eventType === type.key ? "#FFFFFF" : "#111827", fontWeight: "600" }}>{type.label}</Text>
                                </Pressable>
                            ))}
                        </View>
                    </ScrollView>
                </View>
                <View style={styles.dateTimeInputContainer}>
                    <Text style={styles.title}>Date & Time</Text>
                    <View style={styles.dateInput}>
                        <Image source={require("../../assets/images/calendar.png")} style={styles.icon} />
                        <TextInput placeholder="aaaa-mm-gg" value={eventDate} onChangeText={setEventDate} style={styles.input} />
                    </View>
                    <View style={styles.timeInput}>
                        <Image source={require("../../assets/images/alarm-clock.png")} style={styles.icon} />
                        <TextInput placeholder="hh:mm" value={eventTime} onChangeText={setEventTime} style={styles.input} />
                    </View>
                </View>
                <View style={styles.locationInputContainer}>
                    <Text style={styles.title}>Location</Text>
                    <View style={styles.locationInput}>
                        <Image source={require("../../assets/images/pin.png")} style={styles.icon} />
                        <TextInput placeholder="Enter Location" value={eventLocation} onChangeText={setEventLocation} style={styles.input} />
                    </View>
                </View>
                <View style={styles.maxParticipantsInputContainer}>
                    <Text style={styles.title}>Max Participants</Text>
                    <View style={styles.maxParticipantsInput}>
                        <Image source={require("../../assets/images/users.png")} style={styles.icon} />
                        <TextInput placeholder="ex. 12" value={maxParticipants} onChangeText={setMaxParticipants} style={styles.input} />
                    </View>
                </View>
                <View style={styles.descriptionInput}>
                    <Text numberOfLines={5} style={styles.title}>Description</Text>
                    <TextInput placeholder="Tell people what this event is about..." value={eventDescription} onChangeText={setEventDescription} style={styles.input} />
                </View>

                <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.PlanButtonContainer}>
                    <Pressable style={styles.PlanButtonContent} onPress={() => setShowCreationConfirmation(true)}>
                        <Image source={require("../../assets/images/glowing-star.png")} style={styles.PlanButton} />
                        <Text style={styles.planButtonText}>Plan Event</Text>
                    </Pressable>
                </LinearGradient>
            </ScrollView>

            <Modal visible={showCreationConfirmation} transparent animationType="fade" onRequestClose={() => setShowCreationConfirmation(false)}>
                <Pressable style={styles.modalLayout} onPress={() => setShowCreationConfirmation(false)}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Are you sure you want to plan this event?</Text>
                        <View style={styles.modalButtons}>
                            <Pressable style={styles.modalButtonConfirm} onPress={() => handlePlanButtonPress()}>
                                <Text style={styles.modalButtonText}>Yes</Text>
                            </Pressable>
                            <Pressable style={styles.modalButtonCancel} onPress={() => setShowCreationConfirmation(false)}>
                                <Text style={styles.modalButtonText}>No</Text>
                            </Pressable>
                        </View>
                    </View>
                </Pressable>
            </Modal>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    planEventPageContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
        justifyContent: "flex-end",
    },
    modalLayout: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(20),
        padding: moderateScale(30),
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#111827",
        width: "80%",
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        color: "#111827",
        marginBottom: verticalScale(20),
        fontFamily: defaultFontFamily,
        textAlign: "center",
    },
    modalSubtitle: {
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#111827",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalButtonContinue: {
        backgroundColor: "#4e4ec2ff",
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(20),
        marginTop: verticalScale(20),
        borderRadius: moderateScale(12),
    },
    modalButtonContinueText: {
        color: "#F5F5F5",
        fontSize: moderateScale(16),
        fontWeight: "700",
        fontFamily: defaultFontFamily,
    },
    pageHeader: {
        fontSize: moderateScale(28),
        fontWeight: "700",
        marginTop: verticalScale(60),
        marginBottom: verticalScale(20),
        marginLeft: horizontalScale(20),
        color: "#111827",
        alignSelf: "center",
        fontFamily: defaultFontFamily,
    },
    scrollContent: {
        padding: moderateScale(20),
        paddingBottom: verticalScale(120),
        flexGrow: 1,
    },
    titleInput: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    title: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        marginBottom: verticalScale(10),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventTypeContainer: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    eventTypesList: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: horizontalScale(8),
    },
    eventTypeItem: {
        alignItems: "center",
        marginBottom: verticalScale(15),
        padding: moderateScale(10),
        borderRadius: moderateScale(10),
    },
    eventTypeIcon: {
        width: horizontalScale(40),
        height: verticalScale(40),
        marginBottom: verticalScale(5),
    },
    dateTimeInputContainer: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    dateInput: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: verticalScale(10),
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(10),
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
    },
    timeInput: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(10),
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
    },
    locationInputContainer: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    locationInput: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(10),
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
    },
    maxParticipantsInputContainer: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    maxParticipantsInput: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(10),
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
    },
    descriptionInput: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    input: {
        flex: 1,
        backgroundColor: "transparent",
        borderRadius: moderateScale(10),
        paddingHorizontal: horizontalScale(12),
        paddingVertical: verticalScale(10),
        fontSize: moderateScale(16),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    icon: {
        width: horizontalScale(24),
        height: verticalScale(24),
        marginRight: horizontalScale(10),
        resizeMode: "contain",
    },
    PlanButtonContainer : {
        alignSelf: "center",
        padding: moderateScale(16),
        borderRadius: moderateScale(30),
    },
    PlanButtonContent: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    PlanButton: {
        width: horizontalScale(24),
        height: verticalScale(24),
        marginRight: horizontalScale(10),
        alignSelf: "center",
    },
    planButtonText: {
        color: "#fff",
        fontSize: moderateScale(18),
        fontWeight: "bold",
        letterSpacing: 1,
        alignSelf: "center",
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
        borderRadius: moderateScale(12),
    },
    modalButtonConfirm: {
        backgroundColor: "#528E5A",
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(12),
    },
    modalButtonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(16),
        fontWeight: "700",
        fontFamily: defaultFontFamily,
    },
});