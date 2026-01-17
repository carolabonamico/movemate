import DateTimePicker from '@react-native-community/datetimepicker';
import { useContext, useRef, useState } from "react";
import { ActivityIndicator, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import { LoadingScreen } from "@/assets/components/loadingScreen";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { CommonActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";
import { horizontalScale, moderateScale, verticalScale } from "../../assets/utils/dimensions";
import { useEvents } from "../../assets/utils/eventsContext";
import { validateInputs } from "../../assets/utils/inputValidator";
import { UserContext } from "../../assets/utils/userContext";
import type { NewEvent } from "../data";
import { eventTypes } from "../data";

export default function PlanEventScreen() {
    const { user } = useContext(UserContext)!;
    const { planEvent } = useEvents();
    const navigation = useNavigation();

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
    const [isPlanning, setIsPlanning] = useState(false);
    const [showPlanError, setShowPlanError] = useState(false);
    const [planError, setPlanError] = useState("");
    const [showCreationConfirmation, setShowCreationConfirmation] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lon: number} | null>(null);
    const locationDebounceRef = useRef<number | null>(null)

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const onChangeDate = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') setShowDatePicker(false);
        if (selectedDate) {
            setDateObject(selectedDate);
            setEventDateDisplay(selectedDate.toISOString().split('T')[0]); // YYYY-MM-DD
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

    const inputValidator = () => {
        const result = validateInputs(
            eventTitle, eventType, eventDescription, eventLocation, 
            eventDateDisplay, eventTimeDisplay, maxParticipants
        );
        if (!result.valid) return result.errorMessage;
    }

    const resetFields = () => {
        setEventTitle("");
        setEventType("");
        setEventDateDisplay("");
        setEventTimeDisplay("");
        setEventLocation("");
        setMaxParticipants("");
        setEventDescription("");
    }

    const fetchLocations = async (query: string) => {
        if (!query.trim()){
            setLocationSuggestions([]);
            return;
        }
        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(query)}`;
            const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "movemate-polito-hci-2025/1.0" } });
            const data = await response.json();
            setLocationSuggestions(Array.isArray(data) ? data : []);
        } catch (error) { 
            console.error('Error fetching locations:', error); 
            setLocationSuggestions([]); 
        }
    };

    const onLocationInputChange = (text: string) => {
        setEventLocation(text);
        setSelectedLocation(null);
        if (locationDebounceRef.current) clearTimeout(locationDebounceRef.current);
        locationDebounceRef.current = (setTimeout(() => fetchLocations(text), 500) as unknown) as number;
    }

    const handlePlanButtonPress = async () => {
        if (isPlanning) return;
        const error = inputValidator();
        if (error) {
            setPlanError(error);
            setShowPlanError(true);
            setShowCreationConfirmation(false);
            return;
        }

        setIsPlanning(true);
        setShowCreationConfirmation(false);

        const eventDateTime = new Date(`${eventDateDisplay}T${eventTimeDisplay}`).toISOString();
        
        const newEvent: NewEvent = {
            title: eventTitle.trim(),
            type: eventType,
            description: eventDescription.trim(),
            date: eventDateTime.trim(),
            location: eventLocation.trim(),
            latitude: selectedLocation ? selectedLocation.lat : 0,
            longitude: selectedLocation ? selectedLocation.lon : 0,
            organizerId: user?.id,
            maxParticipants: Number.parseInt(maxParticipants),
        };

        try {
            const result = await planEvent(newEvent);

            setShowSuccess(true);
            resetFields();

            setTimeout(() => {
                setShowSuccess(false);

                if (result !== undefined) {
                    navigation.dispatch(
                        CommonActions.reset({
                            index: 1,
                            routes: [
                                { name: '(navBarPages)', params: { screen: 'home' } },
                                { name: '(individualPages)/eventDetails', params: { id: result, fromTab: "Home" } },
                            ],
                        })
                    );
                }
            }, 2000);
        } catch (e) {
            console.error('Error planning event:', e);
            setPlanError("Failed to create event.");
            setShowPlanError(true);
        } finally {
            setIsPlanning(false);
        }
    }

    return (
        <View style={styles.planEventPageContainer}>
            
            <Modal visible={showPlanError} transparent animationType="fade" onRequestClose={() => setShowPlanError(false)}>
                <View style={styles.modalLayout}><View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Attention</Text>
                    <Text style={styles.modalSubtitle}>{planError}</Text>
                    <Pressable onPress={() => setShowPlanError(false) } style={styles.modalButtonContinue}>
                        <Text style={styles.modalButtonContinueText}>Got it</Text>
                    </Pressable>
                </View></View>
            </Modal>

            <Modal visible={showSuccess} transparent animationType="fade">
                <View style={styles.modalLayout}><View style={styles.modalContent}>
                    <Image source={require("../../assets/images/check-mark.png")} style={styles.successIcon} />
                    <Text style={styles.modalTitle}>Success!</Text>
                    <Text style={styles.modalSubtitle}>Event created.</Text>
                </View></View>
            </Modal>

            <Modal visible={showCreationConfirmation} transparent animationType="fade" onRequestClose={() => setShowCreationConfirmation(false)}>
                <Pressable style={styles.modalLayout} onPress={() => setShowCreationConfirmation(false)}><View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Plan Event?</Text>
                    <View style={styles.modalButtons}>
                        <Pressable style={[styles.modalButtonConfirm, isPlanning && styles.buttonDisabled]} onPress={() => handlePlanButtonPress()} disabled={isPlanning}>
                            {isPlanning ? <ActivityIndicator color="#111827" /> : <Text style={styles.buttonPink}>Yes</Text>}
                        </Pressable>
                        <Pressable style={[styles.modalButtonCancel, isPlanning && styles.buttonDisabled]} onPress={() => setShowCreationConfirmation(false)} disabled={isPlanning}>
                            <Text style={styles.modalButtonText}>No</Text>
                        </Pressable>
                    </View>
                </View></Pressable>
            </Modal>


            <Text style={styles.pageHeader}>Plan an Event</Text>

            <KeyboardAwareScrollView 
                contentContainerStyle={styles.scrollContent} 
                keyboardShouldPersistTaps="handled" 
                enableOnAndroid={true}
                extraScrollHeight={100} 
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.titleInput}>
                    <Text style={styles.title}>Event Title</Text>
                    <TextInput placeholder="ex. Summer Party" value={eventTitle} onChangeText={setEventTitle} style={styles.input} placeholderTextColor="#9CA3AF" />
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
                            {eventDateDisplay || "Select Date (YYYY-MM-DD)"}
                        </Text>
                    </Pressable>
                    {showDatePicker && (
                        <DateTimePicker value={dateObject} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onChangeDate} minimumDate={new Date()} />
                    )}

                    <Pressable style={styles.timeInput} onPress={() => setShowTimePicker(true)}>
                        <Image source={require("../../assets/images/alarm-clock.png")} style={styles.icon} />
                        <Text style={[styles.inputText, !eventTimeDisplay && {color: '#9CA3AF'}]}>
                            {eventTimeDisplay || "Select Time (HH:MM)"}
                        </Text>
                    </Pressable>
                    {showTimePicker && (
                        <DateTimePicker value={timeObject} mode="time" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onChangeTime} />
                    )}

                    {Platform.OS === 'ios' && (showDatePicker || showTimePicker) && (
                         <View style={{flexDirection:'row', justifyContent:'center', marginTop: 10}}>
                             <Pressable onPress={() => { setShowDatePicker(false); setShowTimePicker(false); }} style={styles.planButton}>
                                <Text style={styles.planButtonText}>Done</Text>
                             </Pressable>
                         </View>
                    )}
                </View>
                
                <View style={styles.locationInputContainer}>
                    <Text style={styles.title}>Location</Text>
                    <View style={[styles.locationInput, { position: "relative" }]}>
                        <Image source={require("../../assets/images/pin.png")} style={styles.icon} />
                        <TextInput placeholder="ex. Via Dante Alighieri 50" value={eventLocation} onChangeText={onLocationInputChange} style={styles.input} placeholderTextColor="#9CA3AF" />

                        {locationSuggestions.length > 0 && (
                            <View style={styles.locationSuggestions}>
                                <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: verticalScale(8)}}>
                                    {locationSuggestions.map(item => (
                                        <Pressable key={item.place_id} onPress={() => {
                                            setEventLocation(item.display_name);
                                            setSelectedLocation({ lat: Number.parseFloat(item.lat), lon: Number.parseFloat(item.lon) });
                                            setLocationSuggestions([]);
                                        }} style={styles.locationSuggestionItem}>
                                            <Text style={styles.locationSuggestionText}>{item.display_name}</Text>
                                        </Pressable>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </View>
                </View>
                
                <View style={styles.maxParticipantsInputContainer}>
                    <Text style={styles.title}>Max Participants</Text>
                    <View style={styles.maxParticipantsInput}>
                        <Image source={require("../../assets/images/users.png")} style={styles.icon} />
                        <TextInput placeholder="ex. 12" value={maxParticipants} onChangeText={setMaxParticipants} style={styles.input} keyboardType="numeric" placeholderTextColor="#9CA3AF" />
                    </View>
                </View>
                
                <View style={styles.descriptionInput}>
                    <Text numberOfLines={5} style={styles.title}>Description</Text>
                    <TextInput placeholder="Tell people what this event is about..." value={eventDescription} onChangeText={setEventDescription} style={styles.input} multiline placeholderTextColor="#9CA3AF" />
                </View>
            </KeyboardAwareScrollView>

            <View style={styles.footerContainer}>
                <View style={styles.buttons}>
                    <Pressable style={[styles.planButton, isPlanning && styles.buttonDisabled]} onPress={() => setShowCreationConfirmation(true)} disabled={isPlanning}>
                        <Text style={styles.planButtonText}>Plan Event</Text>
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
        paddingBottom: verticalScale(100),
        flexGrow: 1,
    },
    footerContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#ffffffc1",
        paddingVertical: verticalScale(25),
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
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: horizontalScale(12),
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
    title: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        marginBottom: verticalScale(10),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    titleInput: {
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
        marginBottom: verticalScale(10),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    input: {
        flex: 1,
        backgroundColor: "#F5F5F5",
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
    buttonPink: {
        color: "#d946ef",
        fontSize: moderateScale(16),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    eventTypesList: { flexDirection: "row", flexWrap: "wrap", gap: horizontalScale(8) },
    eventTypeItem: { alignItems: "center", marginBottom: verticalScale(15), padding: moderateScale(10), borderRadius: moderateScale(10) },
    eventTypeIcon: { width: horizontalScale(40), height: verticalScale(40), marginBottom: verticalScale(5) },
    locationSuggestions: { position: "absolute", top: verticalScale(50), left: 0, right: 0, backgroundColor: "#FFFFFF", borderRadius: moderateScale(10), maxHeight: verticalScale(180), borderWidth: 1, borderColor: "#d1d5db", zIndex: 9999, elevation: 20 },
    locationSuggestionItem: { padding: moderateScale(10), borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
    locationSuggestionText: { fontSize: moderateScale(14), color: "#111827", fontFamily: defaultFontFamily },
    icon: { width: horizontalScale(24), height: verticalScale(24), marginRight: horizontalScale(10), resizeMode: "contain" },
    planButton: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        width: horizontalScale(200),
        borderRadius: moderateScale(30),
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
        flexDirection: "row",
    },
    PlanButton: { width: horizontalScale(24), height: verticalScale(24), marginRight: horizontalScale(10), alignSelf: "center" },
    planButtonText: { color: "#d946ef", fontSize: moderateScale(18), fontWeight: "bold", letterSpacing: 1, alignSelf: "center", fontFamily: defaultFontFamily },
    modalButtons: { flexDirection: "row", gap: horizontalScale(16), marginTop: verticalScale(24) },
    modalButtonCancel: { backgroundColor: "#ffffffff", paddingVertical: verticalScale(12), paddingHorizontal: horizontalScale(20), borderRadius: moderateScale(30), borderWidth: 0.5, borderColor: "#d946ef" },
    modalButtonConfirm: { backgroundColor: "#ffffffff", paddingVertical: verticalScale(12), paddingHorizontal: horizontalScale(20), borderRadius: moderateScale(30), borderWidth: 0.5, borderColor: "#d946ef" },
    modalButtonText: { color: "#000000ff", fontSize: moderateScale(16), fontWeight: "700", fontFamily: defaultFontFamily },
    modalButtonContinue: { backgroundColor: "#ffffffff", paddingVertical: verticalScale(12), paddingHorizontal: horizontalScale(20), marginTop: verticalScale(20), borderRadius: moderateScale(30), borderWidth: 0.5, borderColor: "#d946ef" },
    modalButtonContinueText: { color: "#d946ef", fontSize: moderateScale(16), fontWeight: "700", fontFamily: defaultFontFamily },
    successIcon: { width: horizontalScale(60), height: verticalScale(60), marginBottom: verticalScale(16) },
    buttonDisabled: { opacity: 0.6 },
    modalLayout: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0, 0, 0, 0.5)" },
    modalContent: { backgroundColor: "#F5F5F5", borderRadius: moderateScale(30), padding: moderateScale(30), alignItems: "center", borderWidth: 0.5, borderColor: "#d946ef", width: "80%" },
    modalTitle: { fontSize: moderateScale(18), fontWeight: "800", color: "#111827", marginBottom: verticalScale(20), fontFamily: defaultFontFamily, textAlign: "center" },
    modalSubtitle: { fontSize: moderateScale(14), fontWeight: "500", color: "#111827", textAlign: "center", fontFamily: defaultFontFamily },
});