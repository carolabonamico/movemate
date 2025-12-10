import { EventCard } from "@/assets/components/eventCard";
import { Feather } from "@expo/vector-icons";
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

  const columns = useMemo(() => toColumns(upcomingEvents, 2), [upcomingEvents])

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

      <View style={styles.checkinCard}>
        {checkInCompleted ? (
          <>
            <Text style={styles.checkinText}>Today you're feeling:</Text>
            <View style={styles.moodContainer}>
              <Text style={styles.checkinText}>{userMood}</Text>
              <Feather name="smile" size={40} color="#111827" />
            </View>
            <Pressable style={styles.checkinButton} onPress={() => router.push("/(individualPages)/suggestedEvents")}>
              <Text numberOfLines={1} style={styles.checkinButtonText}>View suggested events</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.checkinText}>How are you feeling today?</Text>
            <Pressable style={styles.checkinButton} onPress={() => router.push("/(individualPages)/checkIn")}>
              <Text numberOfLines={2} style={styles.checkinButtonText}>Check-in to see suggested events</Text>
            </Pressable>
          </>
        )}
          <View style={styles.checkinStreakContainer}>
            <Text style={styles.checkinStreakText}>Your move streak: 8 days!</Text>
            <Image source={require("../../assets/images/flame-icon.png")} style={{ marginLeft: 3 }}/>
          </View>
      </View>

      <Text style={styles.upcomingEventsHeader}>Upcoming Events</Text>
      <FlatList data={columns} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flatlist} keyExtractor={(_, i) => `col-${i}`} renderItem={({ item: col }) => (
          <View style={styles.upcomingEventsList}>
            {col.map((event) => (
              <View key={event.id} style={styles.upcomingEventCardContainer}>
                  {user === event.event_creator && (
                    <View style={styles.creatorBadge}>
                      <Feather name="user-check" size={20} color="#111827" />
                    </View>
                  )}
                  <EventCard
                    key={event.id}
                    title={event.title}
                    icon={event.icon as any}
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

      <Text style={styles.pastEventsHeader}>You have partecipated to:</Text>
      <Link href="/pastEvents" asChild>
          <Pressable style={styles.pastEventsButton}>
            <Text style={styles.pastEventsButtonText}>{pastEvents.length} events!</Text>
          </Pressable>
      </Link>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  homeContainer: {
    flex: 1,
    backgroundColor: "#528E5A",
    alignItems: "center",
    padding: 20,
  },
  checkinCard: {
    width: "90%",
    backgroundColor: "#F2C57C",
    padding: 24,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111827",
    minHeight: 220,
    justifyContent: "space-between",
  },
  checkinText: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
  },
  moodContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkinButton: {
    backgroundColor: "#DDAE7E",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    alignSelf: "center",
    marginVertical: 8,
  },
  checkinButtonText: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  checkinStreakContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkinStreakText: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "600",
  },
  upcomingEventsHeader: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 12,
    alignSelf: "center",
  },
  upcomingEventCardContainer: {
    position: "relative",
  },
  creatorBadge: {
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
  flatlist: {
    paddingVertical: 8,
    paddingLeft: 4,
    paddingRight: 16,
  },
  upcomingEventsList: {
    marginRight: 12,
    gap: 12,
    justifyContent: "flex-start",
  },
  pastEventsHeader: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 24,
    alignSelf: "center",
  },
  pastEventsButton: {
    backgroundColor: "#DDAE7E",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    marginTop: 12,
  },
  pastEventsButtonText: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "800",
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#25292e",
    overflow: "hidden",
    padding: 12,
  },
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
    minHeight: 50,
  },
  iconContainer: {
    paddingTop: 2,
    minWidth: 24,
    alignItems: "center",
  },
  title: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "left",
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "#111827",
    marginVertical: 8,
  },
  bottom: {
    gap: 6,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  details: {
    color: "#111827",
    fontSize: 12,
    fontStyle: "italic",
    fontWeight: "600",
    flex: 1,
  },
  cardPressed: {
    opacity: 0.75,
  },
  upcomingEventsCard: {
    width: 180,
    minHeight: 160,
    backgroundColor: "#F2C57C",
  },
  upcomingEventsTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    minHeight: 60,
  },
  upcomingEventsTitle: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 24,
  },
  upcomingEventsIconContainer: {
    marginRight: 8,
  },
  upcomingEventsBottom: {
    gap: 8,
  },
  upcomingEventsDetails: {
    color: "#111827",
    fontSize: 12,
    fontStyle: "italic",
    fontWeight: "600"
  },
  pastEventsCard: {
    width: "100%",
    minHeight: 120,
    backgroundColor: "#F2C57C",
    marginBottom: 16,
  },
  pastEventsTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    minHeight: 50,
  },
  pastEventsTitle: {
    color: "#111827",
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 34,
  },
  pastEventsIconContainer: {
    marginRight: 8,
  },
  pastEventsBottom: {
    gap: 8,
  },
  pastEventsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pastEventsDetails: {
    color: "#111827",
    fontSize: 12,
    fontStyle: "italic",
    fontWeight: "600"
  },
});
