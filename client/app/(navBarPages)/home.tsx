import { EventCard } from "@/assets/components/eventCard";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadingScreen } from "../../assets/components/loadingScreen";
import { useEvents } from "../../assets/utils/eventsContext";
import { getMoodEmoji } from "../../assets/utils/imageProvider";
import { CheckInContext, UserContext } from "../../assets/utils/userContext";
import type { Event } from "../data";

type EventJoinStatus = {
  [eventId: number]: boolean;
}

const toColumns = <T,>(items: T[], rows = 2) => Array.from({ length: Math.ceil(items.length / rows) }, (_, i) => items.slice(i * rows, i * rows + rows));

export default function Home() {
  const router = useRouter();
  const { user } = useContext(UserContext)!;

  const [isLoading, setIsLoading] = useState(true);
  const { checkInCompleted, userMood } = useContext(CheckInContext);
  
  // 1. AGGIUNTO 'suggestedEvents' QUI
  const { upcomingEvents, suggestedEvents, pastEvents, loadUpcomingEvents, loadPastEvents, getParticipantStatus } = useEvents();
  
  const columns = useMemo(() => toColumns(upcomingEvents, 1), [upcomingEvents]);
  
  const [joinedStatuses, setJoinStatuses] = useState<EventJoinStatus>({});

  const onEventPress = (e: Event) => {
    router.push({
      pathname: "/eventDetails",
      params: { id: String(e.id), fromTab: "Home" },
    });
  };

  const getEvents = async () => {
    setIsLoading(true);
    await Promise.all([loadUpcomingEvents(), loadPastEvents()]);
    setIsLoading(false);
  };

  const fetchJoinStatus = useCallback(async () => {
      if (!user?.id || upcomingEvents.length === 0) return;

      const statusPromises = upcomingEvents.map((event => 
          getParticipantStatus(event.id, user.id).then(isJoined => ({ eventId: event.id, isJoined }))
      ));

      const results = await Promise.all(statusPromises);

      const statuses: EventJoinStatus = {};
      results.forEach(({ eventId, isJoined }) => {
          statuses[eventId] = isJoined;
      });

      setJoinStatuses(statuses);
  }, [upcomingEvents, getParticipantStatus, user?.id]);

  useFocusEffect(
    useCallback(() => {
      getEvents();
    }, [user?.id])
  );

  useEffect(() => {
      fetchJoinStatus();
  }, [fetchJoinStatus]);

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
                <Pressable style={styles.checkinButton} onPress={() => router.push({ pathname: "/suggestedEvents", params: { fromTab: "Home" } })}>
                  <Text numberOfLines={1} style={styles.checkinButtonText}>View suggested events</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.checkinText}>Daily Check-In</Text>
                  <Pressable style={styles.checkinButton} onPress={() => router.push({ pathname: "/checkIn", params: { fromTab: "Home" } })}>
                      <Text numberOfLines={2} style={styles.checkinButtonText}>Check-in to see suggested events</Text>
                  </Pressable>
              </>
            )}
              <View style={styles.checkinStreakContainer}>
                <Text style={styles.checkinStreakText}>Your move streak: {user?.streak ?? 0} {user?.streak === 1 ? 'day' : 'days'}!</Text>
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
                        {col.map((event) => {
                          const isOrganizer = user?.id === event.organizerId || user?.name === event.organizerName;
                          const isJoined = joinedStatuses[event.id];
                          const isSuggested = suggestedEvents.some(s => s.id === event.id);

                          return (
                          <View key={event.id} style={styles.upcomingEventCardContainer}>
                              <View style={styles.badgesOverlay}>
                                  {isOrganizer ? (
                                    <View style={styles.badge}>
                                      <Image source={require("../../assets/images/label.png") } style={styles.badgeIcon} />
                                    </View>
                                  ) : isJoined ? (
                                    <View style={styles.badge}>
                                       <Image source={require("../../assets/images/check-mark.png") } style={styles.badgeIcon} />
                                     </View>
                                  ) : isSuggested ? (
                                    <View style={styles.badge}>
                                       <Image source={require("../../assets/images/lightbulb.png") } style={styles.badgeIcon} />
                                     </View>
                                  ) : null}
                              </View>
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
                                isMine={isOrganizer}
                              />
                          </View>
                        )})}
                    </View>
                )}/>
            )}

            <Link href={{ pathname: "/pastEvents", params: { fromTab: "Home" } }} asChild>
              <Pressable style={styles.pastEventsButton}>
                <Image source={require("../../assets/images/hearth.png")} style={styles.heartIcon}/>
                <Text adjustsFontSizeToFit numberOfLines={2} style={styles.pastEventsButtonText}>You have participated to {pastEvents.length} events!</Text>
              </Pressable>
            </Link>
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
    paddingBottom: verticalScale(120),
  },
  checkinCard: {
    width: "90%",
    backgroundColor: "#F5F5F5",
    padding: horizontalScale(24),
    borderRadius: moderateScale(30),
    marginBottom: verticalScale(16),
    alignItems: "center",
    minHeight: verticalScale(160),
    justifyContent: "space-between",
  },
  checkinText: {
    color: "#F5F5F5",
    fontSize: moderateScale(18),
    fontWeight: "700",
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
    borderRadius: moderateScale(30),
    alignSelf: "center",
    marginVertical: verticalScale(8),
  },
  checkinButtonText: {
    color: "#111827",
    fontSize: moderateScale(18),
    fontWeight: "600",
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
  badgesOverlay: {
    position: "absolute",
    top: verticalScale(-8),
    right: horizontalScale(-6),
    zIndex: 10,
    flexDirection: 'row',
  },
  badge: {
    padding: 2,
  },
  badgeIcon: {
    width: horizontalScale(28), 
    height: verticalScale(28),
    resizeMode: "contain",
  },
  flatlist: {
    paddingVertical: verticalScale(4),
    paddingLeft: horizontalScale(2),
    paddingRight: horizontalScale(8),
  },
  upcomingEventsList: {
    marginRight: horizontalScale(8),
    marginTop: verticalScale(6),
    gap: verticalScale(8),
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
    padding: horizontalScale(12),
    alignItems: "center",
    borderColor: "#d946ef",
    borderWidth: 0.5,
    borderRadius: moderateScale(30),
    marginTop: verticalScale(10),
    marginBottom: verticalScale(100),
    alignSelf: "center",
    width: "90%",
  },
  pastEventsButtonText: {
    flex: 1,
    color: "#d946ef",
    fontSize: moderateScale(14),
    fontWeight: "800",
    fontFamily: "Montserrat",
    textAlign: "center",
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