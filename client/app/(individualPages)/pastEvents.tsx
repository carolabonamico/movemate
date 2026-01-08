import { LoadingScreen } from "@/assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Animated, Easing, FlatList, Image, NativeScrollEvent, NativeSyntheticEvent, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { EventCard } from "../../assets/components/eventCard";
import { useEvents } from "../../assets/utils/eventsContext";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

type EventReviewStatus = {
    [eventId: number]: boolean;
}

export default function PastEventsScreen() {
    const { user } = useContext(UserContext)!;
    const params = useLocalSearchParams();

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const router = useRouter();

    const [isLoading, setIsLoading] = useState(true);
    const { pastEvents, loadPastEvents, checkIfReviewed } = useEvents();
    const [reviewStatuses, setReviewStatuses] =  useState<EventReviewStatus>({});

    const [isAtTop, setIsAtTop] = useState(true);
    const bounceValue = useRef(new Animated.Value(0)).current;
    const opacityValue = useRef(new Animated.Value(1)).current;

    const canScroll = pastEvents.length > 1;

    useEffect(() => {
        if (!canScroll) return;

        bounceValue.setValue(0);

        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(bounceValue, {
                    toValue: 6,
                    duration: 800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(bounceValue, {
                    toValue: 0,
                    duration: 800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );

        animation.start();

        return () => animation.stop();
    }, [canScroll]);

    useEffect(() => {
        Animated.timing(opacityValue, {
            toValue: isAtTop ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [isAtTop]);

    const onPastEventPress = (e: Event) => {
        router.push({
            pathname: "/pastEventDetails",
            params: { id: String(e.id) },
        });
    };

    const fetchReviewStatuses = useCallback(async () => {
        const statusPromises = pastEvents.map(event =>
            checkIfReviewed(event.id, user?.id)
                .then(reviewStatus => ({ eventId: event.id, reviewed: reviewStatus.reviewed }))
        );

        const results = await Promise.all(statusPromises);

        const statuses: EventReviewStatus = {};
        results.forEach(({ eventId, reviewed }) => {
            statuses[eventId] = reviewed;
        });
        
        setReviewStatuses(statuses);
    }, [pastEvents, checkIfReviewed, user.id]);

    const getEvents = async () => {
        setIsLoading(true);
        await loadPastEvents();
        setIsLoading(false);
    }

    useEffect(() => {
        getEvents();
    }, []);

    useEffect(() => {
        fetchReviewStatuses();
    }, [pastEvents, fetchReviewStatuses]);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        const isTop = offsetY <= 20;

        if (isTop !== isAtTop) {
            setIsAtTop(isTop);
        }
    };

    if (isLoading) {
        return <LoadingScreen text="Loading past events..." />;
    }

    if (pastEvents.length === 0) {
        return (
            <SafeAreaView style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: horizontalScale(20) }}>
                <Text numberOfLines={2} style={{ fontSize: moderateScale(20), textAlign: "center", color: "#111827", fontFamily: "Montserrat", fontWeight: "800" }}>No past events yet</Text>
            </SafeAreaView>
        );
    }

    const renderEventItem = ({ item: event }: { item: Event }) => {
        const isMine = user?.id === event.organizerId || user?.name === event.organizerName;
        return (
            <View style={styles.pastEventCardContainer}>
                { reviewStatuses[event.id] && (
                    <Image source={require("../../assets/images/memo.png")} style={styles.reviewedBadge}  />
                )}
                <EventCard
                    title={event.title}
                    type={event.type}
                    organizerId={event.organizerId}
                    organizerName={event.organizerName}
                    organizerSurname={event.organizerSurname}
                    organizerScore={String(event.organizerScore)}
                    date={event.date}
                    location={event.location}
                    onPress={() => onPastEventPress(event)}
                    variant="past"
                    isMine={isMine}
                />
            </View>
        );
    };

    return (
        <>
            <Stack.Screen options={{
                    headerBackTitle: Array.isArray(params.fromTab) ? params.fromTab[0] : params.fromTab || "Back"
            }}/>
            
            <View style={styles.container}>
                <FlatList
                    data={pastEvents}
                    renderItem={renderEventItem}
                    keyExtractor={(item) => String(item.id)}
                    contentContainerStyle={styles.flatListContent}
                    showsVerticalScrollIndicator={false}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                />

                {canScroll && (
                    <Animated.View 
                        style={[
                            styles.bottomIndicatorContainer, 
                            { opacity: opacityValue }
                        ]} 
                        pointerEvents="none"
                    >
                        <LinearGradient
                            colors={['#F5F5F500', '#F5F5F5']}
                            style={styles.gradientBottom}
                        />
                        <Animated.View style={{ transform: [{ translateY: bounceValue }] }}>
                            <Ionicons name="chevron-down" size={32} color="#d946ef" style={styles.arrowIcon} />
                        </Animated.View>
                    </Animated.View>
                )}
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F5F5",
        position: 'relative',
    },
    flatListContent: {
        paddingHorizontal: horizontalScale(20),
        paddingVertical: verticalScale(10),
        paddingBottom: verticalScale(60),
        gap: verticalScale(16),
    },
    pastEventCardContainer: {
        position: "relative",
        width: "100%",
    },
    reviewedBadge: {
        position: "absolute",
        width: horizontalScale(30),
        height: verticalScale(30),
        top: verticalScale(-8),
        right: horizontalScale(-8),
        padding: moderateScale(4),
        zIndex: 1,
    },
    bottomIndicatorContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: verticalScale(50),
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: verticalScale(10),
        zIndex: 100, 
    },
    gradientBottom: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '100%',
    },
    arrowIcon: {
        bottom: moderateScale(40),
        opacity: 0.9,
        shadowColor: "#fff",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8, 
        shadowRadius: 10,
    }
});