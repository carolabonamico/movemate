import { useLocalSearchParams, useRouter } from "expo-router";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { useState } from "react";
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { horizontalScale, moderateScale, verticalScale } from "../../assets/utils/dimensions";
import { useEvents } from "../../assets/utils/eventsContext";
import { getImageFromTypology } from "../../assets/utils/imageProvider";
import type { ValidateResult } from "../../assets/utils/inputValidator";
import { validateInputs } from "../../assets/utils/inputValidator";
import type { Event } from "../data";
import { eventTypes } from "../data";

export default function EditEvent() {
    const router = useRouter();

    const params = useLocalSearchParams<{ id: string; }>();

    const eventID = Number(params.id);

    const { findEvent, checkIfEventAlreadyExists, editEvent } = useEvents();

    const event = findEvent(eventID);

    if (!event) {
        return (
            <View>
                <Text>Loading event...</Text>
            </View>
        );
    }

    const [eventTitle, setEventTitle] = useState(event.title);
    const [eventType, setEventType] = useState(event.typology);
    const [eventDescription, setEventDescription] = useState(event.description);
    const [eventLocationName, setEventLocationName] = useState(event.locationName);
    const [eventDate, setEventDate] = useState(event.date);
    const [eventTime, setEventTime] = useState(event.time);
    const [maxParticipants, setMaxParticipants] = useState(String(event.maxParticipants));

    const [editError, setEditError] = useState("");
    const [showTypeModal, setShowTypeModal] = useState(false);
    const [showEditError, setShowEditError] = useState(false);
    const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);
    const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);

    const handleTypeSelect = (typeKey: string) => {
        setEventType(typeKey);
        setShowTypeModal(false);
    }

    const inputValidator = () => {
        const result: ValidateResult = validateInputs(eventTitle, eventType, eventDescription, eventLocationName, eventDate, eventTime, maxParticipants);
        
        if (!result.valid) {
            return result.errorMessage;
        }
    }

    const handleEditButtonPress = () => {

        const error = inputValidator();

        if (error) {
            setEditError(error);
            setShowEditError(true);
            setShowSaveConfirmation(false);
            return;
        }

        const editedEvent: Event = {
            ...event,
            title: eventTitle.trim(),
            typology: eventType,
            description: eventDescription.trim(),
            locationName: eventLocationName.trim(),
            date: eventDate.trim(),
            time: eventTime.trim(),
            maxParticipants: Number(maxParticipants),
        };

        if (checkIfEventAlreadyExists(editedEvent)) {
            setEditError("An identical event already exists.");
            setShowEditError(true);
            return;
        }

        editEvent(editedEvent);
        router.back();
    }

    const handleCancelButtonPress = () => {
        router.back();
    }

    return (
        <KeyboardAvoidingView style={styles.editEventPageContainer} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 20}>
            <Modal visible={showEditError} transparent animationType="fade" onRequestClose={() => setShowEditError(false)}>
                <View style={styles.errorModalLayout}>
                    <View style={styles.errorModalContent}>
                        <Text style={styles.errorModalTitle}>Event Modification Failure</Text>
                        <Text style={styles.errorModalSubtitle}>The event was not edited. {editError} </Text>
                        <Pressable onPress={() => setShowEditError(false) } style={styles.errorModalButtonContinue}>
                            <Text style={styles.errorModalButtonContinueText}>Got it</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>

            <Modal visible={showTypeModal} transparent animationType="fade" onRequestClose={() => setShowTypeModal(false)}>
                <Pressable style={styles.typeModalBackdrop} onPress={() => setShowTypeModal(false)}>
                    <View style={styles.typeModalContent}>
                        <Text style={styles.modalTitle}>Select event type</Text>
                        <ScrollView horizontal contentContainerStyle={styles.typeOptionsList} showsHorizontalScrollIndicator={false}>
                            {eventTypes.map((type) => (
                                <Pressable key={type.key} onPress={() => handleTypeSelect(type.key)} style={[styles.typeOption, eventType === type.key ? styles.typeOptionActive : null]}>
                                    <Image source={type.icon} style={styles.typeIcon} />
                                    <Text style={[styles.typeLabel, eventType === type.key ? { color: "#fff" } : null]}>{type.label}</Text>
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>

            <ScrollView style={styles.editPageContent} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === "ios" ? "on-drag" : "interactive"} showsVerticalScrollIndicator={false}>
                <View style={styles.eventTitleContainer}>
                    <TextInput numberOfLines={4} style={styles.eventTitle} value={eventTitle} onChangeText={setEventTitle}/>
                    <Pressable onPress={() => setShowTypeModal(true)} style={{ backgroundColor: "#FFFFFF", padding: horizontalScale(6), borderRadius: moderateScale(12) }}>
                        <Image source={getImageFromTypology(eventType)} style={{ width: horizontalScale(30), height: verticalScale(30) }} resizeMode="contain" />
                    </Pressable>
                </View>

                <Text style={styles.eventDescriptionHeader}>Description</Text>
                <TextInput style={styles.eventDescriptionText} value={eventDescription} onChangeText={setEventDescription} multiline />

                <View style={styles.separator} />

                <View style={styles.eventCreatorSection}>
                    <Text style={styles.eventCreatorText}>Event organized by:</Text>
                    <Text style={styles.eventCreatorName}>{event.eventCreator} ({Number(event.avgScore)} ⭐)</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventLocationSection}>
                    <Image source={require("../../assets/images/pin.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }}/>
                    <TextInput style={styles.eventLocationText} value={eventLocationName} onChangeText={setEventLocationName}/>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventTimeSection}>
                    <Image source={require("../../assets/images/alarm-clock.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }} />
                    <TextInput style={styles.eventTimeText} value={eventDate} onChangeText={setEventDate}/>
                    <TextInput style={styles.eventTimeText} value={eventTime} onChangeText={setEventTime}/>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventParticipantsSection}>
                    <Image source={require("../../assets/images/bell.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }} />
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Text style={styles.eventParticipantsText}>{event.numParticipants} / </Text>
                        <TextInput style={styles.eventParticipantsInputText} value={maxParticipants} onChangeText={setMaxParticipants} keyboardType="numeric" />
                    </View>
                </View>

                <View style={styles.buttons}>
                    <Pressable style={styles.saveButton} onPress={() => setShowSaveConfirmation(true)}>
                        <Text style={styles.saveButtonText}>Save</Text>
                    </Pressable>
                    <Pressable style={styles.cancelButton} onPress={() => setShowCancelConfirmation(true)}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </Pressable>
                </View>
            </ScrollView>

            <Modal visible={showSaveConfirmation} transparent animationType="fade" onRequestClose={() => setShowSaveConfirmation(false)}>
                <Pressable style={styles.modalLayout} onPress={() => setShowSaveConfirmation(false)}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Confirm the changes?</Text>
                        <View style={styles.modalButtons}>
                            <Pressable style={styles.modalButtonConfirm} onPress={() => handleEditButtonPress()}>
                                <Text style={styles.modalButtonText}>Yes</Text>
                            </Pressable>
                            <Pressable style={styles.modalButtonCancel} onPress={() => setShowSaveConfirmation(false)}>
                                <Text style={styles.modalButtonText}>No</Text>
                            </Pressable>
                        </View>
                    </View>
                </Pressable>
            </Modal>

            <Modal visible={showCancelConfirmation} transparent animationType="fade" onRequestClose={() => setShowCancelConfirmation(false)}>
                <Pressable style={styles.modalLayout} onPress={() => setShowCancelConfirmation(false)}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Discard the changes?</Text>
                        <View style={styles.modalButtons}>
                            <Pressable style={styles.modalButtonConfirm} onPress={() => handleCancelButtonPress()}>
                                <Text style={styles.modalButtonText}>Yes</Text>
                            </Pressable>
                            <Pressable style={styles.modalButtonCancel} onPress={() => setShowCancelConfirmation(false)}>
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
    editEventPageContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    eventTitleContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: horizontalScale(10),
    },
    eventTitle: {
        color: "#111827",
        fontWeight: "800",
        fontSize: moderateScale(26),
        fontFamily: defaultFontFamily,
        backgroundColor: "#FFFFFF",
        borderRadius: moderateScale(20),
        paddingHorizontal: horizontalScale(10),
    },
    typeModalBackdrop: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    typeModalContent: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(16),
        padding: horizontalScale(16),
        borderWidth: 2,
        borderColor: "#111827",
        width: "90%",
        alignItems: "center",
    },
    typeOptionsList: {
        paddingVertical: verticalScale(12),
        alignItems: "center",
        gap: horizontalScale(12),
    },
    typeOption: {
        alignItems: "center",
        justifyContent: "center",
        padding: moderateScale(10),
        borderRadius: moderateScale(12),
        marginHorizontal: horizontalScale(8),
        backgroundColor: "#FFFFFF",
    },
    typeOptionActive: {
        backgroundColor: "#8b5cf6",
    },
    typeIcon: {
        width: horizontalScale(42),
        height: verticalScale(42),
        marginBottom: verticalScale(6),
        resizeMode: "contain",
    },
    typeLabel: {
        fontSize: moderateScale(14),
        color: "#111827",
        fontFamily: defaultFontFamily,
        fontWeight: "600",
    },
    editPageContent: {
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
        backgroundColor: "#FFFFFF",
        borderRadius: moderateScale(20),
        paddingHorizontal: horizontalScale(10),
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
        backgroundColor: "#FFFFFF",
        borderRadius: moderateScale(20),
        paddingHorizontal: horizontalScale(10),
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
        backgroundColor: "#FFFFFF",
        borderRadius: moderateScale(20),
        paddingHorizontal: horizontalScale(10),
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
    eventParticipantsInputText: {
        fontSize: moderateScale(18),
        color: "#111827",
        fontFamily: defaultFontFamily,
        backgroundColor: "#FFFFFF",
        borderRadius: moderateScale(20),
        paddingHorizontal: horizontalScale(10),
    },
    buttons: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: verticalScale(4),
        gap: verticalScale(12),
    },
    saveButton: {
        marginTop: verticalScale(24),
        backgroundColor: "#528E5A",
        paddingVertical: verticalScale(8),
        width: "35%",
        alignSelf: "center",
        borderRadius: moderateScale(18),
    },
    saveButtonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(28),
        fontWeight: "800",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    cancelButton: {
        marginTop: verticalScale(24),
        backgroundColor: "#E15554",
        paddingVertical: verticalScale(8),
        width: "35%",
        alignSelf: "center",
        borderRadius: moderateScale(18),
    },
    cancelButtonText: {
        color: "#F5F5F5",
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
    errorModalLayout: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    errorModalContent: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(20),
        padding: moderateScale(30),
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#111827",
        width: "80%",
    },
    errorModalTitle: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        color: "#111827",
        marginBottom: verticalScale(20),
        fontFamily: defaultFontFamily,
        textAlign: "center",
    },
    errorModalSubtitle: {
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#111827",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    errorModalButtonContinue: {
        backgroundColor: "#4e4ec2ff",
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(20),
        marginTop: verticalScale(20),
        borderRadius: moderateScale(12),
    },
    errorModalButtonContinueText: {
        color: "#F5F5F5",
        fontSize: moderateScale(16),
        fontWeight: "700",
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
        borderRadius: moderateScale(20),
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
})