import { LoadingScreen } from "@/assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import StarRating from 'react-native-star-rating-widget';
import { useEvents } from "../../assets/utils/eventsContext";
import { getImageFromType } from "../../assets/utils/imageProvider";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

export default function PastEventDetails() {
    const router = useRouter();
    const user = useContext(UserContext);

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const params = useLocalSearchParams<{ id: string }>();
    const eventID = Number(params.id);

    const [isLoading, setIsLoading] = useState(true);
    const [tempRating, setTempRating] = useState(0);
    const [showStarRating, setShowStarRating] = useState(false);
    const [event, setEvent] = useState<Event | undefined>(undefined);
    const [isReviewed, setReviewed] = useState(false);
    const [ratingGiven, setRatingGiven] = useState(-1);
    const [showOwnEventError, setShowOwnEventError] = useState(false);

    const { getEventDetails, reviewEvent, checkIfReviewed } = useEvents();

    const fetchEventAndReviewStatus = async () => {
        setIsLoading(true);
        try {
            const eventDetails = await getEventDetails(eventID);
            setEvent(eventDetails);

            const reviewStatus = await checkIfReviewed(eventID, user?.id);
            setReviewed(reviewStatus.reviewed);
            setRatingGiven(reviewStatus.rating);
        } catch (error) {
            console.error("Error fetching event details or review status:", error);
        }
        finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchEventAndReviewStatus();
    }, [eventID]);

    if (isLoading || !event) {
        return <LoadingScreen text="Loading event details..." />;
    }

    const handleSubmit = () => {
        reviewEvent(eventID, tempRating);
        setRatingGiven(tempRating);
        setTempRating(0);
        setReviewed(true);
        setShowStarRating(false);
        router.back();
    }

    const handleClosure = () => {
        setTempRating(0);
        setShowStarRating(false);
    }

    return (
        <>
            <Stack.Screen/>
            <View style={styles.mainContainer}>
                <ScrollView 
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.cardContainer}>
                        <View style={styles.headerRow}>
                            <Text numberOfLines={3} adjustsFontSizeToFit style={styles.eventTitle}>{event.title}</Text>
                            <Image source={getImageFromType(event.type)} style={styles.typeIcon} resizeMode="contain" />
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoText}>
                                <Text style={{fontWeight: '600'}}>Organized by: </Text>
                                    {event.organizerSurname} {event.organizerName} 
                                <Text style={{fontWeight: '400', fontSize: moderateScale(14)}}> ({Number(event.organizerScore)} ⭐)</Text>
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.descriptionText}>{event.description}</Text>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Date & Time</Text>
                        <View style={styles.infoRow}>
                            <Image source={require("../../assets/images/calendar.png")} style={styles.icon} />
                            <Text style={styles.infoText}>{event.date.split('T')[0]}</Text>
                        </View>
                        <View style={[styles.infoRow, { marginTop: verticalScale(8) }]}>
                             <Image source={require("../../assets/images/alarm-clock.png")} style={styles.icon} />
                            <Text style={styles.infoText}>{event.date.split('T')[1].substring(0,5)}</Text>
                        </View>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Location</Text>
                        <View style={styles.infoRow}>
                            <Image source={require("../../assets/images/pin.png")} style={styles.icon} />
                            <Text style={styles.infoText}>{event.location}</Text>
                        </View>
                    </View>

                    <View style={styles.cardContainer}>
                        <Text style={styles.sectionTitle}>Participants</Text>
                        <View style={styles.infoRow}>
                            <Image source={require("../../assets/images/users.png")} style={styles.icon} /> 
                            <Text style={styles.infoText}>{event.numParticipants} / {event.maxParticipants} joined</Text>
                        </View>
                    </View>
                </ScrollView>

                <View style={styles.footerContainer}>
                    { !isReviewed ? (
                        <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.reviewButtonContainer} >
                            <Pressable
                                style={styles.reviewButton}
                                onPress={() => {
                                    if (user?.id === event.organizerId) {
                                        setShowOwnEventError(true);
                                    } else {
                                        setShowStarRating(true);
                                    }
                                }}
                            >
                                <Text style={styles.reviewButtonText}>Review Event</Text>
                            </Pressable>
                        </LinearGradient>
                    ) : (
                        <View style={styles.ratingGivenContainer}>
                            <Text style={styles.ratingGivenText}>You rated this event: {ratingGiven}</Text>
                            <Image source={require("../../assets/images/star.png")} style={styles.ratingStarIcon} />
                        </View>
                    )}
                </View>

                <Modal visible={showStarRating} transparent animationType="fade" onRequestClose={() => handleClosure()}>
                        <Pressable style={styles.modalLayout} onPress={() => handleClosure()}>
                            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                                <Text style={styles.modalTitle}>Rate the organizer</Text>
                                <StarRating rating={tempRating} onChange={setTempRating} starSize={40} color="#FFD700" style={{marginBottom: verticalScale(20)}}/>
                                <View style={styles.modalButtons}>
                                    <Pressable style={styles.modalButtonCancel} onPress={() => handleClosure()}>
                                        <Text style={styles.buttonBlack}>Cancel</Text>
                                    </Pressable>

                                    <Pressable style={[styles.modalButtonSubmit, tempRating === 0 && {opacity: 0.5}]} onPress={() => {handleSubmit()}} disabled={tempRating === 0}>
                                        <Text style={styles.buttonPink}>Submit</Text>
                                    </Pressable>
                                </View>
                            </Pressable>
                        </Pressable>
                </Modal>

                <Modal visible={showOwnEventError} transparent animationType="fade" onRequestClose={() => setShowOwnEventError(false)}>
                    <Pressable style={styles.modalLayout} onPress={() => setShowOwnEventError(false)}>
                        <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
                            <Text style={styles.modalTitle}>You cannot review your own event!</Text>
                            <Pressable style={styles.modalButtonContinue } onPress={() => setShowOwnEventError(false)}>
                                <Text style={styles.modalButtonContinueText}>Got it</Text>
                            </Pressable>
                        </Pressable>
                    </Pressable>
                </Modal>
            </View>
        </>
    );
}


const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: "#F5F5F5",
    },
    scrollContent: {
        padding: moderateScale(20),
        paddingBottom: verticalScale(100),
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
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardContainer: {
        backgroundColor: "#fff",
        borderRadius: moderateScale(20),
        padding: moderateScale(18),
        marginBottom: verticalScale(16),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.08,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: horizontalScale(10),
    },
    sectionTitle: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        marginBottom: verticalScale(10),
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    eventTitle: {
        flex: 1,
        color: "#111827",
        fontWeight: "800",
        fontSize: moderateScale(22),
        fontFamily: defaultFontFamily,
    },
    typeIcon: {
        width: horizontalScale(40),
        height: verticalScale(40),
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    icon: {
        width: horizontalScale(24),
        height: verticalScale(24),
        marginRight: horizontalScale(10),
        resizeMode: "contain",
    },
    infoText: {
        fontSize: moderateScale(16),
        color: "#111827",
        fontFamily: defaultFontFamily,
        flex: 1,
    },
    descriptionText: {
        fontSize: moderateScale(16),
        color: "#111827",
        fontFamily: defaultFontFamily,
        lineHeight: verticalScale(22),
    },
    reviewButtonContainer: {
        width: "60%",
        borderRadius: moderateScale(30),
        overflow: 'hidden',
    },
    reviewButton: {
        paddingVertical: verticalScale(12),
        alignItems: "center",
        justifyContent: "center",
        width: '100%',
    },
    reviewButtonText: {
        color: "#ffffffff",
        fontSize: moderateScale(18),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    ratingGivenContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: horizontalScale(8),
        paddingVertical: verticalScale(30),
    },
    ratingGivenText: {
        fontSize: moderateScale(23),
        fontWeight: "600",
        color: "#111827",
        fontFamily: defaultFontFamily,
    },
    ratingStarIcon: {
        width: horizontalScale(24),
        height: verticalScale(24),
    },
    modalLayout: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
    },
    modalContent: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(30),
        padding: horizontalScale(30),
        alignItems: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
        maxWidth: "85%",
        width: horizontalScale(300),
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        color: "#111827",
        marginBottom: verticalScale(20),
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalButtons: {
        flexDirection: "row",
        gap: horizontalScale(16),
        marginTop: verticalScale(10),
    },
    modalButtonCancel: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(30),
        alignItems: "center",
        flex: 1,
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
    modalButtonSubmit: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(30),
        alignItems: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
        flex: 1,
    },
    buttonBlack: {
        color: "#000000ff",
        fontSize: moderateScale(16),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    buttonPink: {
        color: "#d946ef",
        fontSize: moderateScale(16),
        fontWeight: "700",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalButtonContinue: { backgroundColor: "#ffffffff", paddingVertical: verticalScale(12), paddingHorizontal: horizontalScale(20), marginTop: verticalScale(20), borderRadius: moderateScale(30), borderWidth: 0.5, borderColor: "#d946ef" },
    modalButtonContinueText: { color: "#d946ef", fontSize: moderateScale(16), fontWeight: "700", fontFamily: defaultFontFamily},
});