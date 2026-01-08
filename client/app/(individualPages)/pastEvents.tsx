import { LoadingScreen } from "@/assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { Stack, useRouter, useLocalSearchParams} from "expo-router";
import { useCallback, useContext, useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EventCard } from "../../assets/components/eventCard";
import { useEvents } from "../../assets/utils/eventsContext";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

type EventReviewStatus = {
    [eventId: number]: boolean;
}

export default function PastEventsScreen() {
    const user = useContext(UserContext);
    const params = useLocalSearchParams();

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const router = useRouter();

    const [isLoading, setIsLoading] = useState(true);
    const { pastEvents, loadPastEvents, checkIfReviewed } = useEvents();
    const [reviewStatuses, setReviewStatuses] =  useState<EventReviewStatus>({});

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

    return (
        <>
        <Stack.Screen options={{
                headerBackTitle: Array.isArray(params.fromTab) ? params.fromTab[0] : params.fromTab || "Back"
        }}/>
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.pastEventsList}>
                {pastEvents.map((event) => (
                    <View key={event.id} style={styles.pastEventCardContainer}>
                        { reviewStatuses[event.id] && (
                            <Image source={require("../../assets/images/memo.png")} style={styles.reviewedBadge}  />
                        )}
                        {(() => {
                            const isMine = user?.id === event.organizerId || user?.name === event.organizerName;
                            return (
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
                            onPress={() => onPastEventPress(event)}
                            variant="past"
                            isMine={isMine}
                        />
                            );
                        })()}
                    </View>
                ))}
            </View>
        </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#F5F5F5",
        alignItems: "center",
        justifyContent: "flex-start",
        flexGrow: 1,
    },
    pastEventsList: {
        flexDirection: "column",
        width: "100%",
        paddingHorizontal: horizontalScale(20),
        paddingVertical: verticalScale(10),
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
});