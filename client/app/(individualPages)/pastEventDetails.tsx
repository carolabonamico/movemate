import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import StarRating from 'react-native-star-rating-widget';
import { useEvents } from "../../assets/utils/eventsContext";
import { getImageFromType } from "../../assets/utils/imageProvider";

export default function PastEventDetails() {
    const router = useRouter();
    const [tempRating, setTempRating] = useState(0);
    const [showStarRating, setShowStarRating] = useState(false);

    const { pastEvents, reviewEvent, refreshEvents } = useEvents();

    const params = useLocalSearchParams<{
        id: string;
        title: string;
        type: string;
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

    const icon = getImageFromType(params.type);

    const [isReviewed, setReviewed] = useState(params.reviewed === 'true' ? true : false);
    const [ratingGiven, setRatingGiven] = useState(isReviewed ? Number(params.reviewScore) : -1);

    const handleSubmit = () => {

        // Update the data

        const eventID = Number(params.id);

        reviewEvent(eventID, tempRating);
        setRatingGiven(tempRating);
        setTempRating(0);
        setReviewed(true);
        setShowStarRating(false);

        // Simulate the page refresh
        setTimeout(() => {
            router.back();
        }, 1000);
    }

    const handleClosure = () => {
        setTempRating(0);
        setShowStarRating(false);
    }

    return (
        <>
            <Stack.Screen/>
            <View style={styles.eventDetailsContainer}>

                <View style={styles.eventTitleContainer}>
                    <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventTitle}>{params.title}</Text>
                    <Image source={icon} style={{ width: 30, height: 30 }} />
                </View>

                <Text numberOfLines={4} adjustsFontSizeToFit style={styles.eventDescriptionHeader}>Description</Text>
                <Text adjustsFontSizeToFit style={styles.eventDescriptionText}>{params.description}</Text>

                <View style={styles.separator} />

                <View style={styles.eventCreatorSection}>
                    <Text style={styles.eventCreatorText}>Event organized by:</Text>
                    <View style={styles.eventCreatorNameContainer}>
                        <Text style={styles.eventCreatorName}>{params.event_creator} ({Number(params.event_creator_num_stars)}</Text>
                        <Image source={require("../../assets/images/star.png")} style={styles.creatorStarIcon} />
                        <Text style={styles.eventCreatorName}>)</Text>
                    </View>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventLocationSection}>
                    <Image source={require("../../assets/images/pin.png")} style={{ width: 24, height: 24}}/>
                    <Text style={styles.eventLocationText}>{params.location}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventTimeSection}>
                    <Image source={require("../../assets/images/alarm-clock.png")} style={{ width: 24, height: 24}} />
                    <Text style={styles.eventTimeText}>{params.time}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.eventParticipantsSection}>
                    <Image source={require("../../assets/images/bell.png")} style={{ width: 24, height: 24}} />
                    <Text style={styles.eventParticipantsText}>{params.num_participants} / {params.maximum_num_participants} participants</Text>
                </View>

                { params.reviewed ==='false' ? (
                    <View style={styles.buttons}>
                        <LinearGradient colors={['#f9be7aff', '#fde68a', '#edd77eff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.reviewButton} >
                            <Pressable onPress={() => { setShowStarRating(true); }}>
                                <Text style={styles.reviewButtonText}>Review</Text>
                            </Pressable>
                        </LinearGradient>
                    </View>
                ) : (
                    <View style={styles.ratingGivenContainer}>
                        <Text style={styles.ratingGiven}>You have given a score of {ratingGiven}</Text>
                        <Image source={require("../../assets/images/star.png")} style={styles.ratingStarIcon} />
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
        gap: horizontalScale(10),
    },
    eventTitle: {
        color: "#111827",
        fontWeight: "800",
        fontSize: moderateScale(28),
        fontFamily: "Montserrat",
    },
    eventDetailsContainer: {
        flex: 1,
        padding: moderateScale(28),
        gap: verticalScale(18),
    },
    eventDescriptionHeader: {
        fontSize: moderateScale(20),
        fontWeight: "800",
        marginBottom: verticalScale(10),
        textAlign: "center",
        color: "#111827",
        fontFamily: "Montserrat",
    },
    eventDescriptionText: {
        fontSize: moderateScale(18),
        marginBottom: verticalScale(18),
        color: "#111827",
        fontFamily: "Montserrat",
    },
    eventCreatorSection: {
        marginBottom: verticalScale(8),
    },
    eventCreatorText: {
        fontSize: moderateScale(20),
        fontWeight: "700",
        textAlign: "center",
        color: "#111827",
        fontFamily: "Montserrat",
    },
    eventCreatorNameContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: horizontalScale(4),
    },
    eventCreatorName: {
        fontSize: moderateScale(20),
        fontWeight: "600",
        textAlign: "center",
        color: "#111827",
        fontFamily: "Montserrat",
    },
    creatorStarIcon: {
        width: horizontalScale(16),
        height: verticalScale(16),
    },
    eventLocationSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(10),
        marginBottom: verticalScale(8),
    },
    eventLocationText: {
        fontSize: moderateScale(20),
        color: "#111827",
        fontFamily: "Montserrat",
    },
    eventTimeSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(10),
        marginBottom: verticalScale(8),
    },
    eventTimeText: {
        fontSize: moderateScale(20),
        color: "#111827",
        fontFamily: "Montserrat",
    },
    eventParticipantsSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(10),
    },
    eventParticipantsText: {
        fontSize: moderateScale(20),
        color: "#111827",
        fontFamily: "Montserrat",
    },
    buttons: {
        flexDirection: "column",
        alignItems: "center",
        marginTop: verticalScale(24),
        gap: verticalScale(16),
    },
    reviewButton: {
        marginTop: verticalScale(24),
        backgroundColor: "#DDAE7E",
        paddingVertical: verticalScale(8),
        width: "35%",
        alignSelf: "center",
        borderRadius: moderateScale(18),
    },
    reviewButtonText: {
        color: "#111827",
        fontSize: moderateScale(30),
        fontWeight: "800",
        textAlign: "center",
        fontFamily: "Montserrat",
    },
    ratingGivenContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: verticalScale(24),
        gap: horizontalScale(6),
    },
    ratingGiven: {
        fontSize: moderateScale(24),
        fontWeight: "600",
        color: "#111827",
        fontFamily: "Montserrat",
    },
    ratingStarIcon: {
        width: horizontalScale(30),
        height: verticalScale(30),
    },
    separator: {
        width: "50%",
        height: StyleSheet.hairlineWidth,
        backgroundColor: "#111827",
        marginVertical: verticalScale(6),
        marginLeft: "25%",
    },
    modalLayout: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContent: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(20),
        padding: moderateScale(30),
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#111827",
        minWidth: horizontalScale(300),
    },
    modalTitle: {
        fontSize: moderateScale(24),
        fontWeight: "800",
        color: "#111827",
        marginBottom: verticalScale(20),
        fontFamily: "Montserrat",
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
    modalButtonSubmit: {
        backgroundColor: "#528E5A",
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(12),
    },
    modalButtonText: {
        color: "#F5F5F5",
        fontSize: moderateScale(18),
        fontWeight: "700",
        fontFamily: "Montserrat",
    },
})