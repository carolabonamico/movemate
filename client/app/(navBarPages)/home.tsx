import { EventCard } from "@/assets/components/eventCard";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useContext, useMemo, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadingScreen } from "../../assets/components/loadingScreen";
import { useEvents } from "../../assets/utils/eventsContext";
import { getMoodEmoji } from "../../assets/utils/imageProvider";
import { CheckInContext, UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

const toColumns = <T,>(items: T[], rows = 2) => Array.from({ length: Math.ceil(items.length / rows) }, (_, i) => items.slice(i * rows, i * rows + rows));

export default function Home() {
  const router = useRouter();
  const user = useContext(UserContext);

  const [isLoading, setIsLoading] = useState(true);
  const { checkInCompleted, userMood } = useContext(CheckInContext);
  const { upcomingEvents, pastEvents, loadUpcomingEvents, loadPastEvents } = useEvents();
  const columns = useMemo(() => toColumns(upcomingEvents, 1), [upcomingEvents])

  const onEventPress = (e: Event) => {
    router.push({
      pathname: "/eventDetails",
      params: { id: String(e.id) },
    });
  };

    const getEvents = async () => {
      setIsLoading(true);
      await Promise.all([loadUpcomingEvents(), loadPastEvents()]);
      setIsLoading(false);
    };

  useFocusEffect(
    useCallback(() => {
      getEvents();
    }, [user?.id])
  );

  if (isLoading) {
    return <LoadingScreen text="Loading home page..." />;
  }

  return (
      <SafeAreaView style={styles.homeContainer}>
        <View style={{ flexDirection: "row", gap: horizontalScale(8), alignSelf: "flex-start", alignItems: "center" }}>
          <Text style={styles.welcomeHeader}>Hey {user?.name}!</Text>
          <Image source={require("../../assets/images/waving-hand.png")} style={{ width: horizontalScale(25), height: verticalScale(25) }}/>
        </View>
        <Text style={styles.welcomeSubHeader}>How are you feeling today?</Text>
        <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} style={styles.checkinCard} start={{ x: 0, y: 0}} end={{ x: 1, y: 1}}>
            {checkInCompleted ? (
              <>
                <Text style={styles.checkinText}>Today you're feeling:</Text>
                <View style={styles.moodContainer}>
                  <Text style={styles.checkinText}>{userMood}</Text>
                  <Image source={getMoodEmoji(userMood)} style={{ width: horizontalScale(30), height: verticalScale(30) }}/>
                </View>
                <Pressable style={styles.checkinButton} onPress={() => router.push("/suggestedEvents")}>
                  <Text numberOfLines={1} style={styles.checkinButtonText}>View suggested events</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.checkinText}>Daily Check-in</Text>
                  <Pressable style={styles.checkinButton} onPress={() => router.push("/checkIn")}>
                      <Text numberOfLines={2} style={styles.checkinButtonText}>Check-in to see suggested events</Text>
                  </Pressable>
              </>
            )}
              <View style={styles.checkinStreakContainer}>
                <Text style={styles.checkinStreakText}>Your move streak: {user?.streak ?? 0} day(s)!</Text>
                <Image source={require("../../assets/images/flame.png")} style={{ width: horizontalScale(25), height: verticalScale(25), marginLeft: horizontalScale(5) }}/>
              </View>
        </LinearGradient>

        <Text style={styles.upcomingEventsHeader}>Upcoming Events</Text>
        { upcomingEvents.length === 0 ? (
              <View style={styles.noEventsContainer}>
                <Text style={styles.noEventsText}>No upcoming events. Find one in the suggested events!</Text>
              </View>
            ) : (
                <FlatList data={columns} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flatlist} keyExtractor={(_, i) => `col-${i}`} renderItem={({ item: col }) => (
                    <View style={styles.upcomingEventsList}>
                        {col.map((event) => (
                          <View key={event.id} style={styles.upcomingEventCardContainer}>
                              {user?.name === event.organizerName && (
                                <View style={styles.creatorBadge}>
                                  <Image source={require("../../assets/images/label.png") } style={{ width: horizontalScale(35), height: verticalScale(35) }} />
                                </View>
                              )}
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
                                onPress={() => onEventPress(event)}
                                variant="upcoming"
                              />
                          </View>
                        ))}
                    </View>
                )}/>
            )}

            <LinearGradient colors={['#f9be7aff', '#fde68a', '#edd77eff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: "90%", borderRadius: moderateScale(30), marginTop: verticalScale(15) }} >
              <Link href="/pastEvents" asChild>
                <Pressable style={styles.pastEventsButton}>
                  <Image source={require("../../assets/images/hearth.png")} style={styles.heartIcon}/>
                  <Text adjustsFontSizeToFit numberOfLines={2} style={styles.pastEventsButtonText}>Recently, you have participated to {pastEvents.length} events!</Text>
                </Pressable>
              </Link>
            </LinearGradient>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  welcomeHeader: {
    fontSize: moderateScale(24),
    fontWeight: "800",
    color: "#111827",
    textAlign: "left",
    alignSelf: "flex-start",
    fontFamily: "Montserrat",
  },
  welcomeSubHeader: {
    fontSize: moderateScale(18),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(16),
    color: "#111827",
    textAlign: "left",
    alignSelf: "flex-start",
    fontFamily: "Montserrat",
  },
  homeContainer: {
    alignItems: "center",
    padding: horizontalScale(15),
  },
  checkinCard: {
    width: "90%",
    backgroundColor: "#F5F5F5",
    padding: horizontalScale(24),
    borderRadius: 32,
    marginBottom: verticalScale(16),
    alignItems: "center",
    minHeight: verticalScale(160),
    justifyContent: "space-between",
  },
  checkinText: {
    color: "#F5F5F5",
    fontSize: moderateScale(18),
    fontWeight: "800",
    fontFamily: "Montserrat",
  },
  moodContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: horizontalScale(12),
  },
  checkinButton: {
    backgroundColor: "#F5F5F5",
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    borderRadius: 30,
    alignSelf: "center",
    marginVertical: verticalScale(8),
  },
  checkinButtonText: {
    color: "#111827",
    fontSize: moderateScale(18),
    fontWeight: "800",
    textAlign: "center",
    fontFamily: "Montserrat",
  },
  checkinStreakContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkinStreakText: {
    color: "#F5F5F5",
    fontSize: moderateScale(16),
    fontWeight: "600",
    fontFamily: "Montserrat",
  },
  upcomingEventsHeader: {
    fontSize: moderateScale(22),
    fontWeight: "700",
    marginTop: verticalScale(6),
    alignSelf: "center",
    fontFamily: "Montserrat",
  },
  upcomingEventCardContainer: {
    position: "relative",
  },
  creatorBadge: {
    position: "absolute",
    top: verticalScale(-20),
    right: horizontalScale(-12),
    padding: horizontalScale(4),
    zIndex: 1,
  },
  flatlist: {
    paddingVertical: verticalScale(8),
    paddingLeft: horizontalScale(4),
    paddingRight: horizontalScale(16),
  },
  upcomingEventsList: {
    marginRight: horizontalScale(12),
    marginTop: verticalScale(12),
    gap: verticalScale(12),
    justifyContent: "flex-start",
  },
  pastEventsHeader: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    marginTop: verticalScale(24),
    alignSelf: "center",
    fontFamily: "Montserrat",
  },
  pastEventsButton: {
    flexDirection: "row",
    padding: horizontalScale(16),
    alignItems: "center",
  },
  pastEventsButtonText: {
    flex: 1,
    color: "#111827",
    fontSize: moderateScale(14),
    fontWeight: "800",
    fontFamily: "Montserrat",
  },
  heartIcon: {
    width: horizontalScale(35),
    height: horizontalScale(35),
    marginRight: horizontalScale(8),
  },
  noEventsContainer: {
    width: "80%",
    paddingVertical: verticalScale(32),
    marginTop: verticalScale(80),
    marginBottom: verticalScale(80),
    alignItems: "center",
    justifyContent: "center",
  },
  noEventsText: {
    fontSize: moderateScale(20),
    color: "#111827",
    fontFamily: "Montserrat",
    fontWeight: "800",
    textAlign: "center",
  },
});
