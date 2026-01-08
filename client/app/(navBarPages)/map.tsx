import { LoadingScreen } from "@/assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { defaultFontFamily } from "@/assets/utils/fonts";
import Feather from '@expo/vector-icons/Feather';
import { useRouter } from "expo-router";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Animated, Image, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import ClusteredMapView from 'react-native-map-clustering';
import { Marker } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context"; 

import { EventCard } from "@/assets/components/eventCard";
import { useEvents } from "@/assets/utils/eventsContext";
import { getImageFromType } from "@/assets/utils/imageProvider";
import { UserContext } from "@/assets/utils/userContext";
import type { Event } from "../data";

type EventJoinStatus = {
    [eventId: number]: boolean;
}

const CARD_ANIMATION_DURATION = 220;

export default function MapScreen() {
    const initialLatitude = 45.0703;
    const initialLongitude = 7.6869;
    const clusterRadius = moderateScale(10);
    const minClusterPoints = 2;
    const clusterZoomFactor = 1;
    const minRegionDelta = 0.01;

    const insets = useSafeAreaInsets(); 

    const router = useRouter();
    const { user } = useContext(UserContext)!;

    const { upcomingEvents, suggestedEvents, loadUpcomingEvents, getParticipantStatus } = useEvents();

    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingEvent, setIsLoadingEvent] = useState(false);
    const [searchedEventTitle, setSearchedEventTitle] = useState("");
    const [selectedEvent, setSelectedEvent] = useState<Event | undefined>(undefined);
    const [displayedEvent, setDisplayedEvent] = useState<Event | undefined>(undefined);
    const [joined, setJoined] = useState<boolean>(false);
    const [joinedStatuses, setJoinStatuses] = useState<EventJoinStatus>({});
    const [showSearchError, setShowSearchError] = useState(false);
    const [suggestions, setSuggestions] = useState<Event[]>([]);

    const markerRefs = useRef<Record<number, any>>({});
    const cardOpacity = useRef(new Animated.Value(0)).current;

    const [region, setRegion] = useState({
        latitude: initialLatitude,
        longitude: initialLongitude,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
    });

    const getEvents = async () => {
        setIsLoading(true);
        await loadUpcomingEvents();
        setIsLoading(false);
    }

    useEffect(() => {
        getEvents();
    }, []);

    
    const fetchJoinStatus = useCallback(async () => {
        const allEvents = [...upcomingEvents, ...suggestedEvents];
        const statusPromises = allEvents.map((event => getParticipantStatus(event.id, user!.id).then(isJoined => ({ eventId: event.id, isJoined }))));
        const results = await Promise.all(statusPromises);
        const statuses: EventJoinStatus = {};
        results.forEach(({ eventId, isJoined }) => {
            statuses[eventId] = isJoined;
        });
        setJoinStatuses(statuses);
    }, [upcomingEvents, suggestedEvents, getParticipantStatus, user?.id]);

    useEffect(() => {
        if (upcomingEvents.length > 0 || suggestedEvents.length > 0) {
            fetchJoinStatus();
        }
    }, [upcomingEvents, suggestedEvents, fetchJoinStatus]);

    useEffect(() => {
        if (selectedEvent && joinedStatuses[selectedEvent.id] !== undefined) {
            setJoined(joinedStatuses[selectedEvent.id]);
        }
    }, [joinedStatuses, selectedEvent]);

    useEffect(() => {
        if (selectedEvent) {
            setDisplayedEvent(selectedEvent);
            Animated.timing(cardOpacity, {
                toValue: 1,
                duration: CARD_ANIMATION_DURATION,
                useNativeDriver: true,
            }).start();
        } else if (displayedEvent) {
            Animated.timing(cardOpacity, {
                toValue: 0,
                duration: CARD_ANIMATION_DURATION,
                useNativeDriver: true,
            }).start(({ finished }) => {
                if (finished) {
                    setDisplayedEvent(undefined);
                }
            });
        }
    }, [selectedEvent, displayedEvent, cardOpacity]);

    const cardTranslateY = cardOpacity.interpolate({
        inputRange: [0, 1],
        outputRange: [verticalScale(25), 0],
    });

    const showMarker = (eventID: number) => {
        const marker = markerRefs.current[eventID];
        if (marker && typeof marker.showCallout === "function") {
            marker.showCallout();
        }
    };

    const getClusterMetrics = (count: number) => {
        const safeCount = Math.max(count, 1);
        const normalized = Math.min(safeCount / 25, 1);
        const baseSize = horizontalScale(34);
        const maxExtra = horizontalScale(26);
        const size = baseSize + normalized * maxExtra;
        const fontSize = moderateScale(12) + normalized * moderateScale(6);
        return { size, fontSize };
    };

    const handleSearch = () => {
        const searchedEvent = [...upcomingEvents, ...suggestedEvents].find(e => e.title.toLowerCase() === searchedEventTitle.toLowerCase());

        if (searchedEvent) {
            setRegion({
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
            params: { id: String(e.id), fromTab: "Map" },
        });
    };

    const searchEvent = async (title: string) => {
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
                setJoined(false);
            }
            else if (updatedEvent !== selectedEvent) {
                setSelectedEvent(updatedEvent);
            }
        }
    }, [upcomingEvents, suggestedEvents]);

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    if (isLoading) {
        return <LoadingScreen text="Loading map..." />;
    }

    return (
        <View style={[styles.mapPageContainer, { paddingTop: insets.top }]}>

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
                <TextInput style={styles.input} placeholder="Search event by title" value={searchedEventTitle} onChangeText={searchEvent} onSubmitEditing={handleSearch} returnKeyType="search" placeholderTextColor="#111827"/>
                <Pressable onPress={handleSearch}>
                    <Feather name="search" size={24} color="#111827" />
                </Pressable>

                {suggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                        {suggestions.map(event => (
                            <Pressable key={event.id} style={styles.suggestionItem} onPress={() => {
                                setRegion({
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
            
            <ClusteredMapView
                style={styles.map}
                region={region}
                showsUserLocation={true}
                radius={clusterRadius}
                minPoints={minClusterPoints}
                clusterColor="#d946ef"
                clusterTextColor="#FFFFFF"
                renderCluster={(cluster) => {
                    const { id, geometry, properties } = cluster;
                    const points = properties.point_count;
                    const { size, fontSize } = getClusterMetrics(points);
                    return (
                        <Marker
                            key={`cluster-${id}`}
                            coordinate={{
                                latitude: geometry.coordinates[1],
                                longitude: geometry.coordinates[0],
                            }}
                            onPress={() => {
                                setRegion(prevRegion => ({
                                    latitude: geometry.coordinates[1],
                                    longitude: geometry.coordinates[0],
                                    latitudeDelta: Math.max(prevRegion.latitudeDelta * clusterZoomFactor, minRegionDelta),
                                    longitudeDelta: Math.max(prevRegion.longitudeDelta * clusterZoomFactor, minRegionDelta),
                                }));
                            }}
                        >
                            <View style={[styles.clusterContainer, { width: size, height: size, borderRadius: size / 2 }]}> 
                                <Text style={[styles.clusterText, { fontSize }]}>{points}</Text>
                            </View>
                        </Marker>
                    );
                }}
                onPress={() => {
                    if (selectedEvent) {
                        setSelectedEvent(undefined);
                        setJoined(false);
                    }
                }}
            >
                <Marker
                    coordinate={{ latitude: initialLatitude, longitude: initialLongitude }}
                    title="You are here"
                >
                    <Image source={require("../../assets/images/position.png")} style={styles.markerImage} />
                </Marker>
                {upcomingEvents.map(event => {
                    return (
                        <Marker ref={ref => {markerRefs.current[event.id] = ref}} key={event.id} coordinate={{ latitude: event.latitude, longitude: event.longitude }} title={event.title} onPress={() => setSelectedEvent(event) }>
                            <Image source={getImageFromType(event.type)} style={styles.markerImage} />
                        </Marker>
                    )
                })}

                {suggestedEvents.map(event => {
                    return (
                        <Marker key={event.id} coordinate={{ latitude: event.latitude, longitude: event.longitude }} title={event.title} onPress={() => setSelectedEvent(event) } >
                            <Image source={getImageFromType(event.type)} style={styles.markerImage} />
                        </Marker>
                    )
                })}
            </ClusteredMapView>

            {displayedEvent ? (
                <Animated.View
                    style={[
                        styles.cardContainer,
                        {
                            opacity: cardOpacity,
                            transform: [{ translateY: cardTranslateY }],
                        },
                    ]}
                >
                    <View style={styles.badgesOverlay}>
                        {user?.name === displayedEvent.organizerName && (
                            <View style={styles.badge}>
                                <Image source={require("../../assets/images/label.png") } style={{ width: horizontalScale(26), height: verticalScale(26) }} />
                            </View>
                        )}
                        { joined ? (
                            <View style={styles.badge}>
                                <Image source={require("../../assets/images/alarm-clock.png") } style={{ width: horizontalScale(26), height: verticalScale(26) }} />
                            </View>
                        ): (
                            <View style={styles.badge}>
                                <Image source={require("../../assets/images/lightbulb.png") } style={{ width: horizontalScale(26), height: verticalScale(26) }} />
                            </View>
                        )}
                    </View>
                    { isLoadingEvent ? (
                        <LoadingScreen text="Loading event..." />
                    ) : (
                        (() => {
                            const isMine = user?.id === displayedEvent.organizerId || user?.name === displayedEvent.organizerName;
                            return (
                        <EventCard
                            key={displayedEvent.id}
                            title={displayedEvent.title}
                            type={displayedEvent.type}
                            organizerId={displayedEvent.organizerId}
                            organizerName={displayedEvent.organizerName}
                            organizerSurname={displayedEvent.organizerSurname}
                            organizerScore={String(displayedEvent.organizerScore)}
                            date={displayedEvent.date}
                            location={displayedEvent.location}
                            onPress={() => onMapEventPress(displayedEvent)}
                            variant="suggested"
                            isMine={isMine}
                            style={{ width: horizontalScale(350), alignSelf: "center" }}
                            />
                            );
                        })()
                    )}
                </Animated.View>
            ) : (
                <View style={styles.noSelectedEventContainer}>
                    <Text style={styles.noSelectedEventText}>Select an event marker to see details</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    mapPageContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    map: {
        flex: 1,
        width: "100%",
    },
    searchContainer: {
        alignSelf: "center",
        width: horizontalScale(300),
        flexDirection: "row",
        alignItems: "center",
        zIndex: 10,
        marginBottom: verticalScale(10),
        marginTop: verticalScale(10),
    },
    input: {
        flex: 1,
        height: verticalScale(40),
        borderColor: "#d946ef",
        borderWidth: 0.5,
        borderRadius: moderateScale(30),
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
        top: verticalScale(45),
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#DDD",
        borderRadius: moderateScale(8),
        maxHeight: verticalScale(150),
        overflow: "hidden",
        zIndex: 20, 
        elevation: 10,
    },
    suggestionItem: {
        paddingVertical: verticalScale(8),
        paddingHorizontal: horizontalScale(12),
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F0",
    },
    suggestionText: {
        fontSize: moderateScale(14),
        color: "#111827",
    },
    cardContainer: {
        position: "absolute", 
        bottom: verticalScale(20), 
        alignSelf: "center",
        width: horizontalScale(350),
        zIndex: 10, 
    },
    badgesOverlay: {
        position: "absolute",
        top: verticalScale(-14),
        right: horizontalScale(-8),
        flexDirection: "row",
        zIndex: 20,
        pointerEvents: "box-none",
    },
    badge: {
        padding: 2,
        marginLeft: horizontalScale(4),
    },
    noSelectedEventContainer: {
        position: "absolute",
        bottom: verticalScale(40),
        alignSelf: "center",
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(20),
        borderRadius: moderateScale(25),
        zIndex: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
    noSelectedEventText: {
        fontSize: moderateScale(14),
        fontWeight: "700",
        color: "#111827",
    },
    markerImage: {
        width: horizontalScale(30),
        height: verticalScale(30),
    },
    // --- STILI MODAL ---
    modalLayout: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(30),
        padding: moderateScale(30),
        alignItems: "center",
        width: "80%",
        borderWidth: 0.5,
        borderColor: "#d946ef",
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
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        marginTop: verticalScale(20),
        borderRadius: moderateScale(30),
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
    modalButtonContinueText: {
        color: "#d946ef",
        fontSize: moderateScale(16),
        fontWeight: "700",
        fontFamily: defaultFontFamily,
    },
    clusterContainer: {
        backgroundColor: "#d946ef",
        borderColor: "#8b5cf6",
        borderWidth: 2,
        borderRadius: moderateScale(20),
        width: horizontalScale(40),
        height: verticalScale(40),
        justifyContent: "center",
        alignItems: "center",
    },
    clusterText: {
        color: "#FFFFFF",
        fontSize: moderateScale(14),
        fontWeight: "bold",
        fontFamily: defaultFontFamily,
    },
});