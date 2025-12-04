import EventCard from "@/assets/components/event-card";
import { Link, useRouter } from "expo-router";
import React, { useMemo } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Event } from "./data";
import { upcomingEvents } from "./data";

const toColumns = <T,>(items: T[], rows = 2) => Array.from({ length: Math.ceil(items.length / rows) }, (_, i) => items.slice(i * rows, i * rows + rows));

export default function Home() {

  const columns = useMemo(() => toColumns(upcomingEvents, 2), [upcomingEvents]);

  const router = useRouter();

  const onEventPress = (e: Event) => {
    router.push({
      pathname: "/event-details",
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
      },
    });
  };

  return (
    <SafeAreaView style={styles.home_container}>

      <View style={styles.checkin_card}>
        <Text style={styles.checkin_text}>How are you feeling today?</Text>
        <Link href="/map" asChild>
          <Pressable style={styles.checkin_button}>
            <Text numberOfLines={2} style={styles.checkin_buttonText}>Check-in to see suggested events</Text>
          </Pressable>
        </Link>
        <View style={styles.checkin_streak_container}>
          <Text style={styles.checkin_streak_text}>Your move streak: 8 days!</Text>
          <Image source={require("../../assets/images/flame-icon.png")} style={{ marginLeft: 3 }}/>
        </View>
      </View>

      <Text style={styles.upcoming_events_header}>Upcoming Events</Text>
      <FlatList data={columns} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flatlist} keyExtractor={(_, i) => `col-${i}`} renderItem={({ item: col }) => (
          <View style={styles.upcoming_events_list}>
            {col.map((event) => (
              <EventCard
                key={event.id}
                title={event.title}
                icon={event.icon as any}
                time={event.time}
                location={event.location}
                onPress={() => onEventPress(event)}
                variant="upcoming"
              />
            ))}
          </View>
      )}/>

      <Text style={styles.past_events_header}>You have partecipated to:</Text>
      <Link href="/past-events" asChild>
          <Pressable style={styles.pastEvents_button}>
            <Text style={styles.pastEvents_buttonText}>2 events!</Text>
          </Pressable>
      </Link>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  home_container: {
    flex: 1,
    backgroundColor: "#528E5A",
    alignItems: "center",
    padding: 20,
  },
  checkin_card: {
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
  checkin_text: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
  },
  checkin_button: {
    backgroundColor: "#DDAE7E",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    alignSelf: "center",
    marginVertical: 8,
  },
  checkin_buttonText: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  checkin_streak_container: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkin_streak_text: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "600",
  },
  upcoming_events_header: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 12,
    alignSelf: "center",
  },
  flatlist: {
    paddingVertical: 8,
    paddingLeft: 4,
    paddingRight: 16,
  },
  upcoming_events_list: {
    marginRight: 12,
    gap: 12,
    justifyContent: "flex-start",
  },
  past_events_header: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 24,
    alignSelf: "center",
  },
  pastEvents_button: {
    backgroundColor: "#DDAE7E",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    marginTop: 12,
  },
  pastEvents_buttonText: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "800",
  },
});
