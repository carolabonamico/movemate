import { EventCard } from "@/assets/components/eventCard";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Event } from "../data";
import { myUpcomingEvents } from "../data";

type MarkedDates = {
    [date: string]: {
        marked: boolean;
        dotColor: string;
        selected: boolean;
        selectedColor?: string;
    };
}

export default function CalendarScreen() {

    const router = useRouter();

    // Mockup
    const [upcomingEvents, setUpcomingEvents] = useState<Event[]>(myUpcomingEvents);

    const [markedDates, setMarkedDates] = useState<MarkedDates>({});

    const [selectedDateEvents, setSelectedDateEvents] = useState<Event[]>([]);

    const selectedDateRef = useRef<string>(new Date().toISOString().split('T')[0]);

    // From the upcoming events, retrieve the dates so that they can be marked on the calendar
    const retrieveMarkedDates = (events: Event[]) => {
        const dictionary: MarkedDates = {};

        events.forEach((event) => {
            // Extract the data
            const date = event.time.split(',')[0].trim();

            // Add the date to the dictionary
            dictionary[date] = {
                marked: true,
                dotColor: "#ca3919ff",
                selected: false,
            };
        });

        // If today is marked because has any event (so it exists in dictionary), select it by default
        const selectedDate = selectedDateRef.current;
        if (dictionary[selectedDate]) {
            dictionary[selectedDate].selected = true;
            dictionary[selectedDate].selectedColor = "#DDAE7E";
        }
        else{
            dictionary[selectedDate] = {
                marked: false,
                dotColor: "#ca3919ff",
                selected: true,
                selectedColor: "#DDAE7E",
            };
        }

        setMarkedDates(dictionary);
    };

    const retrieveSelectedDateEvents = (date: string) => {
        setSelectedDateEvents(
            upcomingEvents.filter((event) => {
                const eventDate = event.time.split(',')[0].trim();
                return eventDate === date;
            })
        );
    }

    // Refresh the events list when the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            setUpcomingEvents([...myUpcomingEvents]);
            retrieveMarkedDates(upcomingEvents);
            retrieveSelectedDateEvents(selectedDateRef.current);
        }, [])
    );

    const handleDayPress = (day: DateData) => {

        const selectedDate = day.dateString;

        const prevDate = selectedDateRef.current;

        const updatedMarkedDates = { ...markedDates };

        // Unselect the previously selected date
        if (updatedMarkedDates[prevDate]) {
            updatedMarkedDates[prevDate] = {
                ...updatedMarkedDates[prevDate],
                selected: false,
            };
            delete updatedMarkedDates[prevDate].selectedColor;
        }

        // If the current selected date is within the marked dates, select it
        if (updatedMarkedDates[selectedDate]) {
            updatedMarkedDates[selectedDate] = {
                ...updatedMarkedDates[selectedDate],
                selected: true,
                selectedColor: "#DDAE7E",
            };
        }
        else {
            updatedMarkedDates[selectedDate] = {
                marked: false,
                dotColor: "#ca3919ff",
                selected: true,
                selectedColor: "#DDAE7E",
            };
        }

        selectedDateRef.current = selectedDate;

        setMarkedDates(updatedMarkedDates);

        retrieveSelectedDateEvents(selectedDate);
    }

    const onSelectedDateEventPress = (e: Event) => {
        router.push({
            pathname: "/eventDetails",
            params: {
                id: String(e.id),
                title: e.title,
                icon: e.icon,
                description: e.description,
                event_creator: e.event_creator,
                event_creator_num_stars: String(e.event_creator_num_stars),
                location: e.location,
                time: e.time,
                num_participants: String(e.num_participants),
                maximum_num_participants: String(e.maximum_num_participants),
                joined: String(e.joined),
            },
        });
    };

    return (
        <SafeAreaView style={styles.calendarPageContainer}>
            <View style={styles.calendarContainer}>
                <Calendar style={styles.calendar}
                    markedDates={markedDates}
                    onDayPress={(day: DateData) => handleDayPress(day)}
                    theme={{
                        arrowColor: "#111827",
                        backgroundColor: "#F2C57C",
                        calendarBackground: "#F2C57C",
                        textSectionTitleColor: "#111827",
                        selectedDayBackgroundColor: "#DDAE7E",
                        selectedDayTextColor: "#FFFFFF",
                        todayTextColor: "#e12222ff",
                        dotColor: "#ca3919ff",
                        selectedDotColor: "#111827",
                        textDisabledColor: "#9ca3af",
                }}/>
            </View>

            <ScrollView style={styles.selectedDateEventsContainer} contentContainerStyle={[styles.selectedDateEventsContent, selectedDateEvents.length === 0 && { flex: 1, justifyContent: 'center' }]}>
                {selectedDateEvents.length === 0 ? (
                    <Text style={styles.noSelectedDateEventsText}>No events for the selected date</Text>
                ) : (
                    <View style={styles.selectedDateEventsList}>
                        {selectedDateEvents.map((event) => (
                            <View key={event.id} style={styles.selectedDateEventCardContainer}>
                                { event.joined && (
                                    <Feather style={styles.joinBadge} name="check-circle" size={20} color="#111827" />
                                )}
                                <EventCard
                                    key={event.id}
                                    title={event.title}
                                    icon={event.icon as any}
                                    event_creator={event.event_creator}
                                    event_creator_num_stars={String(event.event_creator_num_stars)}
                                    time={event.time}
                                    location={event.location}
                                    onPress={() => onSelectedDateEventPress(event)}
                                    variant="past"
                                />
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    calendarPageContainer: {
        flex: 1,
        backgroundColor: "#528E5A",
    },
    calendarContainer: {
        backgroundColor: "#528E5A",
        paddingHorizontal: 16,
        paddingVertical: 16,
    },
    calendar: {
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#111827",
        overflow: "hidden",
    },
    selectedDateEventsContainer: {
        width: "92%",
        backgroundColor: "#F2C57C",
        alignSelf: "center",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#111827",
        overflow: "hidden",
    },
    selectedDateEventsContent: {
        alignItems: "center",
        paddingVertical: 16,
    },
    selectedDateEventsList: {
        flexDirection: "column",
        width: "85%",
    },
    selectedDateEventCardContainer: {
        position: "relative",
        marginBottom: 10,
    },
    joinBadge: {
        position: "absolute",
        top: -8,
        right: -8,
        backgroundColor: "#E15554",
        padding: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#111827",
        zIndex: 1,
    },
    noSelectedDateEventsText: {
        fontSize: 20,
        color: "#111827",
        fontWeight: "800",
        alignSelf: "center",
    },
});