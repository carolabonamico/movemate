import { EventCard } from "@/assets/components/eventCard";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useContext, useMemo, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CheckInContext, UserContext } from "../_layout";
import type { Event } from "../data";
import { myUpcomingEvents, pastEvents } from "../data";

const toColumns = <T,>(items: T[], rows = 2) => Array.from({ length: Math.ceil(items.length / rows) }, (_, i) => items.slice(i * rows, i * rows + rows));

export default function Home() {
  const router = useRouter();

  const user = useContext(UserContext);
  const { checkInCompleted, userMood, setCheckInStatus } = useContext(CheckInContext);

  // Mockup
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>(myUpcomingEvents);

  // Refresh the events list when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      setUpcomingEvents([...myUpcomingEvents]);
    }, [])
  );

  const columns = useMemo(() => toColumns(upcomingEvents, 1), [upcomingEvents])

  const onEventPress = (e: Event) => {
    router.push({
      pathname: "/eventDetails",
      params: {
        id: String(e.id),
        title: e.title,
        icon: e.icon,
        description: e.description,
        event_creator: e.event_creator,
        event_creator_num_stars: String(e.event_creator_num_stars),
        location: e.location,
        time: e.time,
        num_participants: String(e.num_participants),
        maximum_num_participants: String(e.maximum_num_participants),
        joined: String(e.joined),
      },
    });
  };

  return (
      <SafeAreaView style={styles.homeContainer}>
        <Text style={styles.welcomeHeader}>Hey {user}! 👋</Text>
        <Text style={styles.welcomeSubHeader}>How are you feeling today?</Text>
        <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} style={styles.checkinCard} start={{ x: 0, y: 0}} end={{ x: 1, y: 1}}>
            {checkInCompleted ? (
              <>
                <Text style={styles.checkinText}>Today you're feeling:</Text>
                <View style={styles.moodContainer}>
                  <Text style={styles.checkinText}>{userMood}</Text>
                  <Image source={require("../../assets/images/smile.png")} style={{ width: 40, height: 40 }}/>
                </View>
                <Pressable style={styles.checkinButton} onPress={() => router.push("/(individualPages)/suggestedEvents")}>
                  <Text numberOfLines={1} style={styles.checkinButtonText}>View suggested events</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.checkinText}>Daily Check-in</Text>
                  <Pressable style={styles.checkinButton} onPress={() => router.push("/(individualPages)/checkIn")}>
                      <Text numberOfLines={2} style={styles.checkinButtonText}>Check-in to see suggested events</Text>
                  </Pressable>
              </>
            )}
              <View style={styles.checkinStreakContainer}>
                <Text style={styles.checkinStreakText}>Your move streak: 8 days!</Text>
                <Image source={require("../../assets/images/flame.png")} style={{ width: 20, height: 20, marginLeft: 5 }}/>
              </View>
        </LinearGradient>

        <Text style={styles.upcomingEventsHeader}>Upcoming Events</Text>
        <FlatList data={columns} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flatlist} keyExtractor={(_, i) => `col-${i}`} renderItem={({ item: col }) => (
            <View style={styles.upcomingEventsList}>
              {col.map((event) => (
                <View key={event.id} style={styles.upcomingEventCardContainer}>
                    {user === event.event_creator && (
                      <View style={styles.creatorBadge}>
                        <Image source={require("../../assets/images/label.png") } style={{ width: 35, height: 35 }} />
                      </View>
                    )}
                    <EventCard
                      key={event.id}
                      title={event.title}
                      icon={event.icon}
                      event_creator={event.event_creator}
                      event_creator_num_stars={String(event.event_creator_num_stars)}
                      time={event.time}
                      location={event.location}
                      onPress={() => onEventPress(event)}
                      variant="upcoming"
                    />
                </View>
              ))}
            </View>
        )}/>

        
          
            <LinearGradient colors={['#f9be7aff', '#fde68a', '#edd77eff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: "90%", borderRadius: 30, marginTop: 32 }} >
              <Link href="/pastEvents" asChild>
                <Pressable style={styles.pastEventsButton}>
                  <Image source={require("../../assets/images/hearth.png")} style={styles.heartIcon}/>
                  <Text adjustsFontSizeToFit numberOfLines={2} style={styles.pastEventsButtonText}>Recently, you have partecipated to {pastEvents.length} events!</Text>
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
    marginBottom: verticalScale(16),
    color: "#111827",
    textAlign: "left",
    alignSelf: "flex-start",
    fontFamily: "Montserrat",
  },
  welcomeSubHeader: {
    fontSize: moderateScale(18),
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
  }
});
