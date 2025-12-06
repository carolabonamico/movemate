import Feather from "@expo/vector-icons/Feather";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import StarRating from 'react-native-star-rating-widget';
import { pastEvents } from "./(tabs)/data";

export default function PastEventDetails() {
    const router = useRouter();
    const [tempRating, setTempRating] = useState(0);
    const [showStarRating, setShowStarRating] = useState(false);

    const params = useLocalSearchParams<{
        id: string;
        title: string;
        icon: React.ComponentProps<typeof Feather>['name'];
        description: string;
        event_creator: string;
        event_creator_num_stars: string;
        location: string;
        time: string;
        num_participants: string;
        maximum_num_participants: string;
        reviewed: string;
        reviewScore: string;
    }>();

    const [isReviewed, setReviewed] = useState(params.reviewed === 'true' ? true : false);
    const [ratingGiven, setRatingGiven] = useState(isReviewed ? Number(params.reviewScore) : -1);

    const handleSubmit = () => {

        // Update the data
        const eventIndex = pastEvents.findIndex(e => e.id === Number(params.id));
        if (eventIndex !== -1) {
            pastEvents[eventIndex].reviewed = true;
            pastEvents[eventIndex].reviewScore = tempRating;
        }

        setRatingGiven(tempRating);
        setTempRating(0);
        setReviewed(true);
        setShowStarRating(false);

        // Simulate the page refresh
        setTimeout(() => {
            router.back();
        }, 1500);
    }

    const handleClosure = () => {
        setTempRating(0);
        setShowStarRating(false);
    }

    return (
        <>
            <Stack.Screen options={{
                headerStyle: { backgroundColor: "#528E5A" },
                title: "Past event details"
            }}/>
            <View style={styles.eventDetailsContainer}>

                <View style={styles.eventTitleContainer}>
                    <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventTitle}>{params.title}</Text>
                    <Feather name={params.icon as any} size={30} color="#080808ff" />
                </View>

                <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventDescriptionHeader}>Description</Text>
                <Text adjustsFontSizeToFit style={styles.eventDescriptionText}>{params.description}</Text>

                <View style={styles.separator} />

                <View style={styles.eventCreatorSection}>
                    <Text style={styles.eventCreatorText}>Event organized by:</Text>
                    <Text style={styles.eventCreatorName}>{params.event_creator} ({Number(params.event_creator_num_stars)} ⭐)</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventLocationSection}>
                    <Feather name="map-pin" size={24} color="#25292e" />
                    <Text style={styles.eventLocationText}>{params.location}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventTimeSection}>
                    <Feather name="clock" size={24} color="#25292e" />
                    <Text style={styles.eventTimeText}>{params.time}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventParticipantsSection}>
                    <Feather name="users" size={24} color="#25292e" />
                    <Text style={styles.eventParticipantsText}>{params.num_participants} / {params.maximum_num_participants} participants</Text>
                </View>

                { params.reviewed ==='false' ? (
                    <View style={styles.buttons}>
                        <Pressable style={styles.reviewButton} onPress={() => { setShowStarRating(true); }}>
                            <Text style={styles.reviewButtonText}>Review</Text>
                        </Pressable>
                    </View>
                ) : (
                    <View>
                        <Text style={styles.ratingGiven}>You have given a score of {ratingGiven} ⭐</Text>
                    </View>
                )}

                <Modal visible={showStarRating} transparent animationType="fade" onRequestClose={() => handleClosure()}>
                        <Pressable style={styles.modalLayout} onPress={() => handleClosure()}>
                            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                                <Text style={styles.modalTitle}>Rate the event creator</Text>
                                <StarRating rating={tempRating} onChange={setTempRating} starSize={40} color="#FFD700"/>
                                <View style={styles.modalButtons}>
                                    <Pressable style={styles.modalButtonCancel} onPress={() => handleClosure()}>
                                        <Text style={styles.modalButtonText}>Cancel</Text>
                                    </Pressable>

                                    <Pressable style={styles.modalButtonSubmit} onPress={() => {handleSubmit()}} disabled={tempRating === 0}>
                                        <Text style={styles.modalButtonText}>Submit</Text>
                                    </Pressable>
                                </View>
                            </Pressable>
                        </Pressable>
                </Modal>
            </View>
        </>
    );
}


const styles = StyleSheet.create({
    eventTitleContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
    },
    eventTitle: {
        color: "#111827",
        fontWeight: "800",
        fontSize: 28,
    },
    reviewedBadge: {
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
    eventDetailsContainer: {
        flex: 1,
        padding: 28,
        backgroundColor: "#F2C57C",
        gap: 18,
    },
    eventDescriptionHeader: {
        fontSize: 20,
        fontWeight: "800",
        marginBottom: 10,
        textAlign: "center",
        color: "#111827",
    },
    eventDescriptionText: {
        fontSize: 18,
        marginBottom: 18,
        color: "#111827",
    },
    eventCreatorSection: {
        marginBottom: 8
    },
    eventCreatorText: {
        fontSize: 20,
        fontWeight: "700",
        textAlign: "center",
        color: "#111827",
    },
    eventCreatorName: {
        fontSize: 20,
        fontWeight: "600",
        textAlign: "center",
        color: "#111827",
    },
    eventLocationSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 8,
    },
    eventLocationText: {
        fontSize: 20,
        color: "#111827",
    },
    eventTimeSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 8,
    },
    eventTimeText: {
        fontSize: 20,
        color: "#111827",
    },
    eventParticipantsSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    eventParticipantsText: {
        fontSize: 20,
        color: "#111827",
    },
    buttons: {
        flexDirection: "column",
        alignItems: "center",
        marginTop: 24,
        gap: 16,
    },
    reviewButton: {
        marginTop: 24,
        backgroundColor: "#DDAE7E",
        paddingVertical: 8,
        width: "35%",
        alignSelf: "center",
        borderRadius: 18,
    },
    reviewButtonText: {
        color: "#111827",
        fontSize: 30,
        fontWeight: "800",
        textAlign: "center",
    },
    ratingGiven: {
        marginTop: 24,
        fontSize: 24,
        fontWeight: "600",
        textAlign: "center",
        color: "#111827",
    },
    separator: {
        width: "50%",
        height: StyleSheet.hairlineWidth,
        backgroundColor: "#111827",
        marginVertical: 6,
        marginLeft: "25%",
    },
    modalLayout: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContent: {
        backgroundColor: "#F2C57C",
        borderRadius: 20,
        padding: 30,
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#111827",
        minWidth: 300,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 20,
    },
    modalButtons: {
        flexDirection: "row",
        gap: 16,
        marginTop: 24,
    },
    modalButtonCancel: {
        backgroundColor: "#E15554",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    modalButtonSubmit: {
        backgroundColor: "#528E5A",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    modalButtonText: {
        color: "#111827",
        fontSize: 18,
        fontWeight: "700",
    },
})