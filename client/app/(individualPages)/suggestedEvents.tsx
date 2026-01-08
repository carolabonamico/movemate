import { horizontalScale, verticalScale } from "@/assets/utils/dimensions";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useContext } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EventCard } from "../../assets/components/eventCard";
import { moderateScale } from "../../assets/utils/dimensions";
import { useEvents } from "../../assets/utils/eventsContext";
import { UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";


export default function SuggestedEventsScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { suggestedEvents } = useEvents();
    const user = useContext(UserContext);

    const onSuggestedEventPress = (e: Event) => {
        router.push({
            pathname: "/eventDetails",
            params: { id: String(e.id), fromTab: "Home" },
        });
    };

    if (suggestedEvents.length === 0) {
        return (
            <SafeAreaView style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: horizontalScale(20) }}>
                <Text numberOfLines={2} style={{ fontSize: moderateScale(20), textAlign: "center", color: "#111827", fontFamily: "Montserrat", fontWeight: "800" }}>No suggested events available at the moment. Please check back later!</Text>
            </SafeAreaView>
        );
    }

    return (
        <>
            <Stack.Screen options={{
                headerBackTitle: Array.isArray(params.fromTab) ? params.fromTab[0] : params.fromTab || "Back"
            }}/>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.suggestedEventsList}>
                    {suggestedEvents.map((event) => (
                        <View key={event.id} style={styles.suggestedEventCardContainer}>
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
                                onPress={() => onSuggestedEventPress(event)}
                                variant="suggested"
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
    suggestedEventsList: {
        flexDirection: "column",
        alignContent: "center",
        width: "100%",
        paddingHorizontal: horizontalScale(20),
        paddingVertical: verticalScale(10),
        gap: verticalScale(16),
    },
    suggestedEventCardContainer: {
        position: "relative",
        width: "100%",
    },
});