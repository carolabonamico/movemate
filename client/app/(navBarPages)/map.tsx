import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { useRouter } from "expo-router";
import { useContext, useEffect, useRef, useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { EventCard } from "../../assets/components/eventCard";
import { useEvents } from "../../assets/utils/eventsContext";
import { getImageFromTypology } from "../../assets/utils/imageProvider";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

export default function MapScreen() {
    const user = useContext(UserContext);

    const { upcomingEvents, suggestedEvents, refreshEvents } = useEvents();

    const router = useRouter();

    const initialLatitude = 45.0703;
    const initialLongitude = 7.6869;

    const [searchedEventTitle, setSearchedEventTitle] = useState("");

    const [selectedEvent, setSelectedEvent] = useState<Event | undefined>(undefined);

    const [showSearchError, setShowSearchError] = useState(false);

    const [suggestions, setSuggestions] = useState<Event[]>([]);

    const markerRefs = useRef<Record<number, any>>({});

    const [region, SetRegion] = useState({
        latitude: initialLatitude,
        longitude: initialLongitude,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
    });

    const showMarker = (eventID: number) => {
        const marker = markerRefs.current[eventID];
        if (marker && typeof marker.showCallout === "function") {
            marker.showCallout();
        }
    };

    const handleSearch = () => {
        const searchedEvent = [...upcomingEvents, ...suggestedEvents].find(e => e.title.toLowerCase() === searchedEventTitle.toLowerCase());

        if (searchedEvent) {
            SetRegion({
                latitude: searchedEvent.latitude,
                longitude: searchedEvent.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
            });
            setSelectedEvent(searchedEvent);
            setTimeout(() => showMarker(searchedEvent.id), 350);
        }
        else{
            setShowSearchError(true);
        }
    }

    const onMapEventPress = (e: Event) => {
        router.push({
            pathname: "/eventDetails",
            params: { id: String(e.id) },
        });
    };

    const searchEvent = (title: string) => {
        setSearchedEventTitle(title);
        const trimmedTitle = title.trim().toLowerCase();
        if (!trimmedTitle) {
            setSuggestions([]);
            return;
        }

        const suggestions = [...upcomingEvents, ...suggestedEvents].filter(event => event.title.toLowerCase().includes(trimmedTitle));
        setSuggestions(suggestions);
    }

    useEffect(() => {
        if (selectedEvent) {
            const updatedEvent = [...upcomingEvents, ...suggestedEvents].find(e => e.id === selectedEvent.id);

            if (!updatedEvent) {
                setSelectedEvent(undefined);
            }
            else if (updatedEvent !== selectedEvent) {
                setSelectedEvent(updatedEvent);
            }
        }
    }, [upcomingEvents, suggestedEvents]);

    return (
        <View style={styles.mapPageContainer}>

            <Modal visible={showSearchError} transparent animationType="fade" onRequestClose={() => setShowSearchError(false)}>
                <View style={styles.modalLayout}>
                    <View style={styles.modalContent}>
                        {searchedEventTitle.trim() !== "" ? (
                            <>
                                <Text style={styles.modalTitle}>Event Not Found</Text>
                                <Text style={styles.modalSubtitle}>No event found with the title "{searchedEventTitle}". Please try again.</Text>
                            </>
                        ) : (
                            <>
                                <Text style={styles.modalTitle}>Event Title Not Valid</Text>
                                <Text style={styles.modalSubtitle}>Event title can't be empty. Please insert a proper event title</Text>
                            </>
                        )}
                        <Pressable onPress={() => { setShowSearchError(false); setSearchedEventTitle(""); }} style={styles.modalButtonContinue}>
                            <Text style={styles.modalButtonContinueText}>Got it</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>

            <View style={styles.searchContainer}>
                <TextInput style={styles.input} placeholder="Search event by title" value={searchedEventTitle} onChangeText={searchEvent} onSubmitEditing={handleSearch} returnKeyType="search"/>
                <Pressable onPress={handleSearch}>
                    <Image source={require("../../assets/images/search.png")} style={styles.searchIcon } />
                </Pressable>

                {suggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                        {suggestions.map(event => (
                            <Pressable key={event.id} style={styles.suggestionItem} onPress={() => {
                                SetRegion({
                                    latitude: event.latitude,
                                    longitude: event.longitude,
                                    latitudeDelta: 0.05,
                                    longitudeDelta: 0.05,
                                });
                                setSelectedEvent(event);
                                setSuggestions([]);
                                setSearchedEventTitle(event.title);
                                setTimeout(() => showMarker(event.id), 350);
                            }}>
                                <Text style={styles.suggestionText}>{event.title}</Text>
                            </Pressable>
                        ))}
                    </View>
                )}
            </View>
            
            <MapView
                style={styles.map}
                region={region}
                showsUserLocation={true}
            >
                <Marker coordinate={{ latitude: initialLatitude, longitude: initialLongitude }} title="You are here">
                    <Image source={require("../../assets/images/position.png")} style={styles.markerImage} />
                </Marker>
                {upcomingEvents.map(event => {
                    return (
                        <Marker ref={ref => {markerRefs.current[event.id] = ref}} key={event.id} coordinate={{ latitude: event.latitude, longitude: event.longitude }} title={event.title} onPress={() => setSelectedEvent(event)} >
                            <Image source={getImageFromTypology(event.typology)} style={styles.markerImage} />
                        </Marker>
                    )
                })}

                {suggestedEvents.map(event => {
                    return (
                        <Marker key={event.id} coordinate={{ latitude: event.latitude, longitude: event.longitude }} title={event.title} onPress={() => setSelectedEvent(event)} >
                            <Image source={getImageFromTypology(event.typology)} style={styles.markerImage} />
                        </Marker>
                    )
                })}

            </MapView>

            {selectedEvent ? (
                <View style={styles.cardContainer}>
                    <View style={styles.badgesOverlay}>
                        {user === selectedEvent.eventCreator && (
                            <View style={styles.badge}>
                                <Image source={require("../../assets/images/label.png") } style={{ width: horizontalScale(26), height: verticalScale(26) }} />
                            </View>
                        )}
                        {selectedEvent.joined ? (
                            <View style={styles.badge}>
                                <Image source={require("../../assets/images/alarm-clock.png") } style={{ width: horizontalScale(26), height: verticalScale(26) }} />
                            </View>
                        ): (
                            <View style={styles.badge}>
                                <Image source={require("../../assets/images/lightbulb.png") } style={{ width: horizontalScale(26), height: verticalScale(26) }} />
                            </View>
                        )}
                    </View>
                    <EventCard
                        key={selectedEvent.id}
                        title={selectedEvent.title}
                        typology={selectedEvent.typology}
                        eventCreator={selectedEvent.eventCreator}
                        avgScore={String(selectedEvent.avgScore)}
                        date={selectedEvent.date}
                        time={selectedEvent.time}
                        locationName={selectedEvent.locationName}
                        onPress={() => onMapEventPress(selectedEvent)}
                        variant="suggested"
                        style={{ width: horizontalScale(350), alignSelf: "center" }}
                    />
                </View>
            ) : (
                <View style={styles.noSelectedEventContainer}>
                    <Text style={styles.noSelectedEventText}>Select an event marker to see the event details</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    mapPageContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
        gap: verticalScale(10),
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
    searchContainer: {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "center",
        width: horizontalScale(300),
        marginTop: verticalScale(60),
        marginHorizontal: horizontalScale(10),
        zIndex: 1,
    },
    input: {
        flex: 1,
        height: verticalScale(40),
        borderColor: "#CCCCCC",
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: horizontalScale(10),
        backgroundColor: "#F5F5F5",
        marginRight: horizontalScale(8),
    },
    searchIcon: {
        width: horizontalScale(24),
        height: verticalScale(24),
    },
    suggestionsContainer: {
        position: "absolute",
        top: verticalScale(48),
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#DDD",
        borderRadius: moderateScale(8),
        maxHeight: verticalScale(150),
        overflow: "hidden",
        zIndex: 1000,
        elevation: 10,
    },
    suggestionItem: {
        paddingVertical: verticalScale(8),
        paddingHorizontal: horizontalScale(12),
        borderBottomWidth: 1,
        borderBottomColor: "#FFFFFF",
    },
    suggestionText: {
        fontSize: moderateScale(14),
        color: "#111827",
    },
    map: {
        marginTop: verticalScale(10),
        width: "100%",
        height: "55%",
    },
    markerImage: {
        width: horizontalScale(30),
        height: verticalScale(30),
    },
    cardContainer: {
        position: "relative",
        alignSelf: "center",
        width: horizontalScale(350),
        marginTop: verticalScale(10),
    },
    badgesOverlay: {
        position: "absolute",
        top: verticalScale(-14),
        right: horizontalScale(-8),
        flexDirection: "row",
        zIndex: 2,
        pointerEvents: "box-none",
    },
    badge: {
        padding: 2,
        marginLeft: horizontalScale(4),
    },
    noSelectedEventContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    noSelectedEventText: {
        fontSize: moderateScale(16),
        fontWeight: "800",
        color: "#111827",
    },
});