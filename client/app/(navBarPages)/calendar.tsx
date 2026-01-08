import { EventCard } from "@/assets/components/eventCard";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, Dimensions } from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadingScreen } from "../../assets/components/loadingScreen";
import { useEvents } from "../../assets/utils/eventsContext";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

type MarkedDates = {
    [date: string]: {
        marked: boolean;
        dotColor: string;
        selected: boolean;
        selectedColor?: string;
    };
}

type EventJoinStatus = {
    [eventId: number]: boolean;
}

export default function CalendarScreen() {
    const user = useContext(UserContext);

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const router = useRouter();

    // 1. IMPORTIAMO ANCHE suggestedEvents
    const { upcomingEvents, suggestedEvents, loadUpcomingEvents, getParticipantStatus } = useEvents();

    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingEvents, setIsLoadingEvents] = useState(false);
    const [markedDates, setMarkedDates] = useState<MarkedDates>({});
    const [selectedDateEvents, setSelectedDateEvents] = useState<Event[]>([]);
    const [joinStatuses, setJoinStatuses] = useState<EventJoinStatus>({});

    const selectedDateRef = useRef<string>(new Date().toISOString().split('T')[0]);

    const retrieveMarkedDates = useCallback((events: Event[]) => {
        const dictionary: MarkedDates = {};

        events.forEach((event) => {
            const day = event.date.split('T')[0];
            dictionary[day] = {
                marked: true,
                dotColor: "#8b5cf6",
                selected: false,
            };
        });

        const selectedDate = selectedDateRef.current;
        if (dictionary[selectedDate]) {
            dictionary[selectedDate].selected = true;
            dictionary[selectedDate].selectedColor = "#d846ef66";
        }
        else{
            dictionary[selectedDate] = {
                marked: false,
                dotColor: "#8b5cf6",
                selected: true,
                selectedColor: "#d846ef66",
            };
        }

        setMarkedDates(dictionary);
    }, [selectedDateRef]);

    const retrieveSelectedDateEvents = useCallback((date: string) => {
        setSelectedDateEvents(
            upcomingEvents.filter((event) => {
                return event.date.split('T')[0] === date;
            })
        );
    }, [upcomingEvents]);

    const fetchJoinStatus = useCallback(async () => {
        const statusPromises = upcomingEvents.map((event => getParticipantStatus(event.id, user?.id).then(isJoined => ({ eventId: event.id, isJoined }))));
        const results = await Promise.all(statusPromises);
        const statuses: EventJoinStatus = {};
        results.forEach(({ eventId, isJoined }) => {
            statuses[eventId] = isJoined;
        });
        setJoinStatuses(statuses);
    }, [upcomingEvents, getParticipantStatus, user?.id]);

    const getEvents = async () => {
        setIsLoading(true);
        await loadUpcomingEvents();
        setIsLoading(false);
    }

    useFocusEffect(
        useCallback(() => {
            getEvents();
        }, [])
    );

    useEffect(() => {
        if (upcomingEvents.length > 0) {
            retrieveMarkedDates(upcomingEvents);
            retrieveSelectedDateEvents(selectedDateRef.current);
            fetchJoinStatus();
        }
        setIsLoadingEvents(false);
    }, [upcomingEvents, retrieveMarkedDates, retrieveSelectedDateEvents, fetchJoinStatus]);

    const handleDayPress = (day: DateData) => {
        setIsLoadingEvents(true);
        const selectedDate = day.dateString;
        const prevDate = selectedDateRef.current;
        const updatedMarkedDates = { ...markedDates };

        if (updatedMarkedDates[prevDate]) {
            updatedMarkedDates[prevDate] = {
                ...updatedMarkedDates[prevDate],
                selected: false,
            };
            delete updatedMarkedDates[prevDate].selectedColor;
        }

        if (updatedMarkedDates[selectedDate]) {
            updatedMarkedDates[selectedDate] = {
                ...updatedMarkedDates[selectedDate],
                selected: true,
                selectedColor: "#d846ef66",
            };
        }
        else {
            updatedMarkedDates[selectedDate] = {
                marked: false,
                dotColor: "#8b5cf6",
                selected: true,
                selectedColor: "#d846ef66",
            };
        }

        selectedDateRef.current = selectedDate;
        setMarkedDates(updatedMarkedDates);

        retrieveSelectedDateEvents(selectedDate);
        setTimeout(() => setIsLoadingEvents(false), 300);
    }

    const onSelectedDateEventPress = (e: Event) => {
        router.push({
            pathname: "/eventDetails",
            params: { id: String(e.id), fromTab: "Calendar" },
        });
    };

    if (isLoading) {
        return <LoadingScreen text="Loading calendar..." />;
    }

    return (
        <SafeAreaView style={styles.calendarPageContainer}>
            <View style={styles.calendarContainer}>
                <View style={styles.calendarShadow} >
                    <Calendar
                        style={styles.calendar}
                        markedDates={markedDates}
                        onDayPress={(day: DateData) => handleDayPress(day)}
                        firstDay={1}
                        hideDayNames={true}
                        customHeader={({ month, addMonth }: { month: any; addMonth: (num: number) => void }) => {
                            const monthName = month.toString('MMMM');
                            const year = month.toString('yyyy');
                            return (
                                <View style={styles.customHeaderContainer}>
                                    <View style={styles.customHeader}>
                                        <Pressable onPress={() => addMonth(-1)} style={styles.arrowButton}>
                                            <Ionicons name="chevron-back" size={24} color="#111827" />
                                        </Pressable>
                                        <Text style={styles.monthYearText}>{monthName} {year}</Text>
                                        <Pressable onPress={() => addMonth(1)} style={styles.arrowButton}>
                                            <Ionicons name="chevron-forward" size={24} color="#111827" />
                                        </Pressable>
                                    </View>
                                    <View style={styles.dayNamesContainer}>
                                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                                            <Text key={day} style={styles.dayName}>{day}</Text>
                                        ))}
                                    </View>
                                </View>
                            );
                        }}
                        theme={{
                            arrowColor: "#111827",
                            backgroundColor: "#F5F5F5",
                            calendarBackground: "#F5F5F5",
                            textSectionTitleColor: "#111827",
                            selectedDayBackgroundColor: "#d846ef66",
                            selectedDayTextColor: "#F5F5F5",
                            todayTextColor: "#8b5cf6",
                            dayTextColor: "#111827",
                            textDisabledColor: "#9ca3af",
                            monthTextColor: "#111827",
                            textMonthFontWeight: "bold",
                            textMonthFontSize: 18,
                            dotColor: "#8b5cf6",
                            selectedDotColor: "#111827",
                    }}/>
                </View>
            </View>

            { isLoadingEvents ? (
                <LoadingScreen text="Loading events..." />
            ) :
                selectedDateEvents.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: 'center' }}>
                        <Text style={styles.noSelectedDateEventsText}>No events for the selected date</Text>
                    </View>
                ) : (
                    <>
                        <Text style={styles.selectedDateEventsHeader}>Events on this day</Text>
                        <ScrollView
                            style={styles.selectedDateEventsContainer}
                            contentContainerStyle={styles.selectedDateEventsContent}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={styles.selectedDateEventsList}>
                                {selectedDateEvents.map((event) => {
                                    // LOGICA DEI BADGE AGGIORNATA
                                    const isOrganizer = user?.id === event.organizerId || user?.name === event.organizerName;
                                    const isJoined = joinStatuses[event.id];
                                    
                                    // 2. Controllo vero: l'evento è nella lista dei suggeriti?
                                    const isSuggested = suggestedEvents.some(suggested => suggested.id === event.id);
                                    const isMine = isOrganizer;

                                    return (
                                        <View key={event.id} style={styles.selectedDateEventCardContainer}>
                                            
                                            {/* Caso 1: Organizer */}
                                            {isOrganizer ? (
                                                <Image source={require("../../assets/images/label.png")} style={styles.badge} />
                                            ) : isJoined ? (
                                            /* Caso 2: Joined */
                                                <Image source={require("../../assets/images/check-mark.png")} style={styles.badge} />
                                            ) : isSuggested ? (
                                            /* Caso 3: Solo se è VERAMENTE SUGGESTED */
                                                <Image source={require("../../assets/images/lightbulb.png")} style={styles.badge} />
                                            ) : null /* Caso 4: Evento normale, nessun badge */}

                                            <EventCard
                                                key={event.id}
                                                title={event.title}
                                                type={event.type}
                                                organizerId={event.organizerId}
                                                organizerName={event.organizerName}
                                                organizerSurname={event.organizerSurname}
                                                organizerScore={String(event.organizerScore)}
                                                date={event.date}
                                                location={event.location}
                                                onPress={() => onSelectedDateEventPress(event)}
                                                variant="past"
                                                isMine={isMine}
                                                style={{ width: horizontalScale(350), alignSelf: "center" }}
                                            />
                                        </View>
                                    )})}
                            </View>
                        </ScrollView>
                    </>
                )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    calendarPageContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    calendarShadow: {
        borderRadius: moderateScale(30),
        backgroundColor: "#F5F5F5",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.1,
        shadowRadius: moderateScale(4),
        elevation: 5,
    },
    calendarContainer: {
        backgroundColor: "#F5F5F5",
        paddingHorizontal: horizontalScale(16),
        paddingVertical: verticalScale(16),
    },
    calendar: {
        borderRadius: moderateScale(30),
        borderWidth: 1,
        borderColor: "transparent",
        overflow: "hidden",
    },
    customHeaderContainer: {
        paddingHorizontal: horizontalScale(10),
        paddingTop: verticalScale(10),
        paddingBottom: verticalScale(20),
    },
    customHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(30),
        borderColor: "#d946ef",
        borderWidth: 0.5,
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(16),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.1,
        shadowRadius: moderateScale(4),
        elevation: 3,
    },
    arrowButton: {
        padding: moderateScale(4),
    },
    monthYearText: {
        fontSize: moderateScale(18),
        fontWeight: "600",
        color: "#111827",
    },
    dayNamesContainer: {
        flexDirection: "row",
        justifyContent: "space-around",
        paddingTop: verticalScale(16),
        gap: "4%",
    },
    dayName: {
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#111827",
        width: horizontalScale(28),
        textAlign: "center",
    },
    selectedDateEventsHeader: {
        fontSize: moderateScale(20),
        color: "#111827",
        fontWeight: "800",
        marginBottom: verticalScale(12),
        textAlign: "center",
        marginTop: verticalScale(16),
    },
    selectedDateEventsContainer: {
        width: "100%",
        height: verticalScale(230),
        maxHeight: verticalScale(230),
        minHeight: verticalScale(230),
        backgroundColor: "#F5F5F5",
        alignSelf: "stretch",
        borderRadius: moderateScale(16),
        overflow: "visible",
    },
    selectedDateEventsContent: {
        alignItems: "center",
        paddingBottom: verticalScale(8),
        paddingTop: verticalScale(8),
        paddingHorizontal: horizontalScale(12),
    },
    selectedDateEventsList: {
        flexDirection: "column",
        width: "100%",
        paddingBottom: verticalScale(16),
        alignItems: "center",
        gap: verticalScale(12),
    },
    selectedDateEventCardContainer: {
        position: "relative",
        marginBottom: verticalScale(8),
        width: "100%",
        alignItems: "center",
    },
    badge: {
        position: "absolute",
        width: horizontalScale(30),
        height: verticalScale(30),
        top: verticalScale(-8),
        right: horizontalScale(-8),
        padding: moderateScale(4),
        zIndex: 1,
    },
    noSelectedDateEventsText: {
        fontSize: moderateScale(20),
        color: "#111827",
        fontWeight: "800",
        alignSelf: "center",
    },
});