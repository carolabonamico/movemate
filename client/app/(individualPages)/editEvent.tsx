import { defaultFontFamily } from "@/assets/utils/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { LoadingScreen } from "../../assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "../../assets/utils/dimensions";
import { useEvents } from "../../assets/utils/eventsContext";
import { getImageFromType } from "../../assets/utils/imageProvider";
import type { ValidateResult } from "../../assets/utils/inputValidator";
import { validateInputs } from "../../assets/utils/inputValidator";
import type { Event } from "../data";
import { eventTypes } from "../data";

export default function EditEvent() {
    const router = useRouter();

    const params = useLocalSearchParams<{ id: string; }>();

    const eventID = Number(params.id);

    const [event, setEvent] = useState<Event | undefined>(undefined);
    const [eventTitle, setEventTitle] = useState("");
    const [eventType, setEventType] = useState("");
    const [eventDescription, setEventDescription] = useState("");
    const [eventLocation, setEventLocation] = useState("");
    const [eventDay, setEventDay] = useState("");
    const [eventTime, setEventTime] = useState("");
    const [maxParticipants, setMaxParticipants] = useState("");

    const [isEditing, setIsEditing] = useState(false);
    const [editError, setEditError] = useState("");
    const [showTypeModal, setShowTypeModal] = useState(false);
    const [showEditError, setShowEditError] = useState(false);
    const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);
    const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const { getEventDetails, editEvent } = useEvents();

    const fetchEventDetails = async (eventID: number) => {
        try {
            const event = await getEventDetails(eventID);
            setEvent(event);
        }
        catch (error) {
            console.error("Error fetching event details:", error);
        }
    };

    useEffect(() => {
        fetchEventDetails(eventID);
    }, [eventID]);

    useEffect(() => {
        if (!event) {
            return
        }
        else{
            setEventTitle(event.title);
            setEventType(event.type);
            setEventDescription(event.description);
            setEventLocation(event.location);
            setEventDay(event.date.split('T')[0]);
            setEventTime(event.date.split('T')[1].substring(0,5));
            setMaxParticipants(event.maxParticipants.toString());
        }
    }, [event]);

    if (!event) {
        return <LoadingScreen text="Loading event details..." />;
    }

    const handleTypeSelect = (typeKey: string) => {
        setEventType(typeKey);
        setShowTypeModal(false);
    }

    const inputValidator = () => {
        const result: ValidateResult = validateInputs(eventTitle, eventType, eventDescription, eventLocation, eventDay, eventTime, maxParticipants);
        
        if (!result.valid) {
            return result.errorMessage;
        }
    }

    const handleEditButtonPress = async () => {
        if (isEditing) return;

        const error = inputValidator();

        if (error) {
            setEditError(error);
            setShowEditError(true);
            setShowSaveConfirmation(false);
            return;
        }

        setIsEditing(true);
        setShowSaveConfirmation(false);

        const eventDate = new Date(`${eventDay.trim()}T${eventTime.trim()}`).toISOString();

        const editedEvent: Event = {
            ...event,
            title: eventTitle.trim(),
            type: eventType,
            description: eventDescription.trim(),
            location: eventLocation.trim(),
            date: eventDate.trim(),
            maxParticipants: Number(maxParticipants),
        };

        try {
            await editEvent(editedEvent);
            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                router.back();
            }, 2000);
        }
        catch (e) {
            setEditError("An identical event already exists.");
            setShowEditError(true);
        }
        finally {
            setIsEditing(false);
        }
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

            <Modal visible={showSuccess} transparent animationType="fade">
                <View style={styles.errorModalLayout}>
                    <View style={styles.errorModalContent}>
                        <Image source={require("../../assets/images/check-mark.png")} style={styles.successIcon} />
                        <Text style={styles.errorModalTitle}>Event Updated Successfully!</Text>
                        <Text style={styles.errorModalSubtitle}>Your changes have been saved.</Text>
                    </View>
                </View>
            </Modal>

            <Modal visible={showSaveConfirmation} transparent animationType="fade" onRequestClose={() => setShowSaveConfirmation(false)}>
                <Pressable style={styles.modalLayout} onPress={() => setShowSaveConfirmation(false)}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Confirm the changes?</Text>
                        <View style={styles.modalButtons}>
                            <Pressable style={[styles.modalButtonConfirm, isEditing && styles.buttonDisabled]} onPress={() => handleEditButtonPress()} disabled={isEditing}>
                                {isEditing ? (
                                    <ActivityIndicator color="#111827" />
                                ) : (
                                    <Text style={styles.modalButtonText}>Yes</Text>
                                )}
                            </Pressable>
                            <Pressable style={[styles.modalButtonCancel, isEditing && styles.buttonDisabled]} onPress={() => setShowSaveConfirmation(false)} disabled={isEditing}>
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
                        <Image source={getImageFromType(eventType)} style={{ width: horizontalScale(30), height: verticalScale(30) }} resizeMode="contain" />
                    </Pressable>
                </View>

                <Text style={styles.eventDescriptionHeader}>Description</Text>
                <TextInput style={styles.eventDescriptionText} value={eventDescription} onChangeText={setEventDescription} multiline />

                <View style={styles.separator} />

                <View style={styles.eventCreatorSection}>
                    <Text style={styles.eventCreatorText}>Event organized by:</Text>
                    <Text style={styles.eventCreatorName}>{event.organizerSurname} {event.organizerName} ({Number(event.organizerScore)} ⭐)</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventLocationSection}>
                    <Image source={require("../../assets/images/pin.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }}/>
                    <TextInput style={styles.eventLocationText} value={eventLocation} onChangeText={setEventLocation}/>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventTimeSection}>
                    <Image source={require("../../assets/images/alarm-clock.png")} style={{ width: horizontalScale(24), height: verticalScale(24) }} />
                    <TextInput style={styles.eventTimeText} value={eventDay} onChangeText={setEventDay}/>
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
                    <Pressable style={[styles.saveButton, isEditing && styles.buttonDisabled]} onPress={() => setShowSaveConfirmation(true)} disabled={isEditing}>
                        <Text style={styles.saveButtonText}>Save</Text>
                    </Pressable>
                    <Pressable style={[styles.cancelButton, isEditing && styles.buttonDisabled]} onPress={() => setShowCancelConfirmation(true)} disabled={isEditing}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </Pressable>
                </View>
            </ScrollView>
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
    buttonDisabled: {
        opacity: 0.6,
    },
    successIcon: {
        width: horizontalScale(60),
        height: verticalScale(60),
        marginBottom: verticalScale(16),
    },
})