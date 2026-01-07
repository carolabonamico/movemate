import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { 
    ActivityIndicator, 
    Image, 
    Modal, 
    Platform, 
    Pressable, 
    ScrollView, 
    StyleSheet, 
    Text, 
    TextInput, 
    View 
} from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DateTimePicker from '@react-native-community/datetimepicker';

import { LoadingScreen } from "@/assets/components/loadingScreen";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { useEvents } from "../../assets/utils/eventsContext";
import { validateInputs } from "../../assets/utils/inputValidator";
import { horizontalScale, moderateScale, verticalScale } from "../../assets/utils/dimensions";
import type { Event } from "../data";
import { eventTypes } from "../data";

export default function EditEvent() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string; }>();
    const eventID = Number(params.id);

    const { getEventDetails, editEvent } = useEvents();

    const [event, setEvent] = useState<Event | undefined>(undefined);
    const [eventTitle, setEventTitle] = useState("");
    const [eventType, setEventType] = useState("");
    const [eventLocation, setEventLocation] = useState("");
    const [maxParticipants, setMaxParticipants] = useState("");
    const [eventDescription, setEventDescription] = useState("");
    const [dateObject, setDateObject] = useState(new Date());
    const [timeObject, setTimeObject] = useState(new Date());
    const [eventDateDisplay, setEventDateDisplay] = useState(""); 
    const [eventTimeDisplay, setEventTimeDisplay] = useState("");
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editError, setEditError] = useState("");
    const [showEditError, setShowEditError] = useState(false);
    const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);
    const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await getEventDetails(eventID);
                setEvent(data);
            } catch (error) {
                console.error("Error fetching event details:", error);
            }
        };
        loadData();
    }, [eventID]);

    useEffect(() => {
        if (event) {
            setEventTitle(event.title);
            setEventType(event.type);
            setEventDescription(event.description);
            setEventLocation(event.location);
            setMaxParticipants(event.maxParticipants.toString());
            
            const [rawDate, rawTime] = event.date.split('T');
            setEventDateDisplay(rawDate);
            setEventTimeDisplay(rawTime.substring(0, 5));

            const existingDate = new Date(event.date);
            if (!isNaN(existingDate.getTime())) {
                setDateObject(existingDate);
                setTimeObject(existingDate);
            }
        }
    }, [event]);

    if (!event) return <LoadingScreen text="Loading event details..." />;

    const onChangeDate = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') setShowDatePicker(false);
        if (selectedDate) {
            setDateObject(selectedDate);
            setEventDateDisplay(selectedDate.toISOString().split('T')[0]);
        }
    };

    const onChangeTime = (event: any, selectedTime?: Date) => {
        if (Platform.OS === 'android') setShowTimePicker(false);
        if (selectedTime) {
            setTimeObject(selectedTime);
            const hours = selectedTime.getHours().toString().padStart(2, '0');
            const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
            setEventTimeDisplay(`${hours}:${minutes}`);
        }
    };

    const handleSave = async () => {
        if (isEditing) return;

        const result = validateInputs(eventTitle, eventType, eventDescription, eventLocation, eventDateDisplay, eventTimeDisplay, maxParticipants);
        if (!result.valid) {
            setEditError(result.errorMessage || "Invalid inputs");
            setShowEditError(true);
            setShowSaveConfirmation(false);
            return;
        }

        setIsEditing(true);
        setShowSaveConfirmation(false);

        try {
            const eventDate = new Date(`${eventDateDisplay.trim()}T${eventTimeDisplay.trim()}`).toISOString();
            const editedEvent: Event = {
                ...event,
                title: eventTitle.trim(),
                type: eventType,
                description: eventDescription.trim(),
                location: eventLocation.trim(),
                date: eventDate.trim(),
                maxParticipants: Number(maxParticipants),
            };

            await editEvent(editedEvent);
            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                router.back();
            }, 2000);
        } catch (e) {
            setEditError("Could not update event.");
            setShowEditError(true);
        } finally {
            setIsEditing(false);
        }
    }

    return (
        <View style={styles.planEventPageContainer}>

            <Modal visible={showEditError} transparent animationType="fade" onRequestClose={() => setShowEditError(false)}>
                <View style={styles.modalLayout}><View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Attention</Text>
                    <Text style={styles.modalSubtitle}>{editError}</Text>
                    <Pressable onPress={() => setShowEditError(false)} style={styles.modalButtonContinue}>
                        <Text style={styles.modalButtonContinueText}>Got it</Text>
                    </Pressable>
                </View></View>
            </Modal>

            <Modal visible={showSuccess} transparent animationType="fade">
                <View style={styles.modalLayout}><View style={styles.modalContent}>
                    <Image source={require("../../assets/images/check-mark.png")} style={styles.successIcon} />
                    <Text style={styles.modalTitle}>Success!</Text>
                    <Text style={styles.modalSubtitle}>Event updated successfully.</Text>
                </View></View>
            </Modal>

            <Modal visible={showSaveConfirmation} transparent animationType="fade" onRequestClose={() => setShowSaveConfirmation(false)}>
                <Pressable style={styles.modalLayout} onPress={() => setShowSaveConfirmation(false)}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Save Changes?</Text>
                        <View style={styles.modalButtons}>
                            <Pressable style={[styles.modalButtonConfirm, isEditing && styles.buttonDisabled]} onPress={() => handleSave()} disabled={isEditing}>
                                {isEditing ? <ActivityIndicator color="#000000ff" /> : <Text style={styles.buttonPink}>Yes</Text>}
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
                        <Text style={styles.modalTitle}>Discard Changes?</Text>
                        <View style={styles.modalButtons}>
                            <Pressable style={styles.modalButtonConfirm} onPress={() => router.back()}>
                                <Text style={styles.buttonPink}>Yes</Text>
                            </Pressable>
                            <Pressable style={styles.modalButtonCancel} onPress={() => setShowCancelConfirmation(false)}>
                                <Text style={styles.modalButtonText}>No</Text>
                            </Pressable>
                        </View>
                    </View>
                </Pressable>
            </Modal>

            <KeyboardAwareScrollView 
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent} 
                keyboardShouldPersistTaps="handled" 
                enableOnAndroid={true}
                extraScrollHeight={100} 
                showsVerticalScrollIndicator={false}
            >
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

                    <Pressable style={styles.dateInput} onPress={() => setShowDatePicker(true)}>
                        <Image source={require("../../assets/images/calendar.png")} style={styles.icon} />
                        <Text style={[styles.inputText, !eventDateDisplay && {color: '#9CA3AF'}]}>
                            {eventDateDisplay || "Select Date"}
                        </Text>
                    </Pressable>
                    {showDatePicker && (
                        <DateTimePicker value={dateObject} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onChangeDate} minimumDate={new Date()} />
                    )}

                    <Pressable style={styles.timeInput} onPress={() => setShowTimePicker(true)}>
                        <Image source={require("../../assets/images/alarm-clock.png")} style={styles.icon} />
                        <Text style={[styles.inputText, !eventTimeDisplay && {color: '#9CA3AF'}]}>
                            {eventTimeDisplay || "Select Time"}
                        </Text>
                    </Pressable>
                    {showTimePicker && (
                        <DateTimePicker value={timeObject} mode="time" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onChangeTime} />
                    )}

                    {Platform.OS === 'ios' && (showDatePicker || showTimePicker) && (
                         <View style={{flexDirection:'row', justifyContent:'center', marginTop: 10}}>
                             <Pressable onPress={() => { setShowDatePicker(false); setShowTimePicker(false); }} style={{backgroundColor:'#ffffffff', paddingVertical: verticalScale(12), width: horizontalScale(120), minWidth: "35%", borderRadius: moderateScale(30), alignItems: "center", justifyContent: "center", borderWidth: 0.5, borderColor: "#d946ef"}}>
                                <Text style={{fontWeight:'700', color:'#8b5cf6'}}>Done</Text>
                             </Pressable>
                         </View>
                    )}
                </View>
                
                <View style={styles.locationInputContainer}>
                    <Text style={styles.title}>Location</Text>
                    <View style={[styles.locationInput, { position: "relative" }]}>
                        <Image source={require("../../assets/images/pin.png")} style={styles.icon} />
                        <TextInput placeholder="ex. Via Dante Alighieri 50" value={eventLocation} onChangeText={setEventLocation} style={styles.input} />
                    </View>
                </View>
                
                <View style={styles.maxParticipantsInputContainer}>
                    <Text style={styles.title}>Max Participants</Text>
                    <View style={styles.maxParticipantsInput}>
                        <Image source={require("../../assets/images/users.png")} style={styles.icon} />
                        <TextInput placeholder="ex. 12" value={maxParticipants} onChangeText={setMaxParticipants} style={styles.input} keyboardType="numeric" />
                    </View>
                </View>
                
                <View style={styles.descriptionInput}>
                    <Text numberOfLines={5} style={styles.title}>Description</Text>
                    <TextInput placeholder="Tell people what this event is about..." value={eventDescription} onChangeText={setEventDescription} style={styles.input} multiline />
                </View>

                </KeyboardAwareScrollView> 

            <View style={styles.footerContainer}>
                <View style={styles.bottomButtonsContainer}>
                    <Pressable style={styles.btnCancel} onPress={() => setShowCancelConfirmation(true)}>
                        <Text style={styles.modalButtonText}>Cancel</Text>
                    </Pressable>
                    <Pressable style={styles.btnSave} onPress={() => setShowSaveConfirmation(true)}>
                        <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btnGradient}>
                            <Text style={styles.btnTextWhite}>Save Changes</Text>
                        </LinearGradient>
                    </Pressable>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    planEventPageContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    scrollContent: {
        padding: moderateScale(20),
        paddingBottom: verticalScale(120),
        flexGrow: 1,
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
    title: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        marginBottom: verticalScale(10),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    titleInput: {
        backgroundColor: "#ffffffff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
        borderWidth: 0.5,
        borderColor: "#d946ef",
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
    locationInputContainer: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(18),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 20,
        zIndex: 9999,
        overflow: "visible",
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
    inputText: {
        flex: 1,
        fontSize: moderateScale(16),
        color: "#111827",
        fontFamily: defaultFontFamily,
        paddingHorizontal: horizontalScale(12),
        paddingVertical: verticalScale(10),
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
    locationInput: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(10),
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
        position: "relative",
        zIndex: 9999,
    },
    maxParticipantsInput: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(10),
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
    },
    eventTypesList: { flexDirection: "row", flexWrap: "wrap", gap: horizontalScale(8) },
    eventTypeItem: { alignItems: "center", marginBottom: verticalScale(15), padding: moderateScale(10), borderRadius: moderateScale(10) },
    eventTypeIcon: { width: horizontalScale(40), height: verticalScale(40), marginBottom: verticalScale(5) },
    icon: { width: horizontalScale(24), height: verticalScale(24), marginRight: horizontalScale(10), resizeMode: "contain" },
    bottomButtonsContainer: {
        flexDirection: 'row',
        gap: 15,
        marginTop: 20,
        marginBottom: 20,
    },
    btnCancel: {
        flex: 1,
        backgroundColor: "#ffffffff",
        paddingVertical: 15,
        borderRadius: moderateScale(30),
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnSave: {
        flex: 1,
        borderRadius: moderateScale(30),
        overflow: 'hidden',
    },
    btnGradient: {
        paddingVertical: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnTextWhite: {
        color: "#fff",
        fontSize: moderateScale(16),
        fontWeight: "700",
        fontFamily: defaultFontFamily,
    },
    buttonPink: {
        color: "#d946ef",
        fontSize: moderateScale(16),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalLayout: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0, 0, 0, 0.5)" },
    modalContent: { backgroundColor: "#F5F5F5", borderRadius: moderateScale(30), padding: moderateScale(30), alignItems: "center", borderWidth: 0.5, borderColor: "#d946ef", width: "80%" },
    modalTitle: { fontSize: moderateScale(18), fontWeight: "800", color: "#111827", marginBottom: verticalScale(20), fontFamily: defaultFontFamily, textAlign: "center" },
    modalSubtitle: { fontSize: moderateScale(14), fontWeight: "500", color: "#111827", textAlign: "center", fontFamily: defaultFontFamily },
    modalButtons: { flexDirection: "row", gap: horizontalScale(16), marginTop: verticalScale(24) },
    modalButtonCancel: { backgroundColor: "#ffffffff", paddingVertical: verticalScale(12), paddingHorizontal: horizontalScale(20), borderRadius: moderateScale(30), borderWidth: 0.5, borderColor: "#d946ef" },
    modalButtonConfirm: { backgroundColor: "#ffffffff", paddingVertical: verticalScale(12), paddingHorizontal: horizontalScale(20), borderRadius: moderateScale(30), borderWidth: 0.5, borderColor: "#d946ef" },
    modalButtonText: { color: "#000000ff", fontSize: moderateScale(16), fontWeight: "700", fontFamily: defaultFontFamily },
    modalButtonContinue: { backgroundColor: "#ffffffff", paddingVertical: verticalScale(12), paddingHorizontal: horizontalScale(20), marginTop: verticalScale(20), borderRadius: moderateScale(30), borderWidth: 0.5, borderColor: "#d946ef" },
    modalButtonContinueText: { color: "#d946ef", fontSize: moderateScale(16), fontWeight: "700", fontFamily: defaultFontFamily},
    successIcon: { width: horizontalScale(60), height: verticalScale(60), marginBottom: verticalScale(16) },
    buttonDisabled: { opacity: 0.6 },
});