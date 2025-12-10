import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";

type CardVariant = 'upcoming' | 'past' | 'suggested';

type Props = {
    title: string;
    icon: React.ComponentProps<typeof Feather>['name'];
    event_creator: string;
    event_creator_num_stars: string;
    location: string;
    time: string;
    onPress?: () => void;
    variant: CardVariant;
    style?: ViewStyle;
    topStyle?: ViewStyle;
    titleStyle?: TextStyle;
    iconContainerStyle?: ViewStyle;
    bottomStyle?: ViewStyle;
    detailsStyle?: TextStyle;
};

export function EventCard({ title, icon, event_creator, event_creator_num_stars, time, location, onPress, variant, style, topStyle, titleStyle, iconContainerStyle, bottomStyle, detailsStyle}: Props) {
    const variantStyles = getVariantStyles(variant);

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                variantStyles.card,
                style,
                pressed && styles.cardPressed
            ]}
        >
            <View style={[styles.top, variantStyles.top, topStyle]}>
                <Text
                    numberOfLines={2}
                    ellipsizeMode="tail"
                    style={[styles.title, variantStyles.title, titleStyle]}
                >
                    {title}
                </Text>
                <View style={[styles.iconContainer, variantStyles.iconContainer, iconContainerStyle]}>
                    <Feather name={icon} size={variantStyles.iconSize} color={variantStyles.iconColor} />
                </View>
            </View>

            <View style={styles.divider} />

            <View style={[styles.bottom, variantStyles.bottom, bottomStyle]}>
                { variant === 'past' && (
                    <View style={styles.pastEventsRow}>
                        <Text
                            style={[styles.details, variantStyles.details, detailsStyle]}
                        >
                            Organized by: {event_creator} - {event_creator_num_stars}
                        </Text>
                        <Feather name="star" size={15} color="#111827" />
                    </View>
                )}

                <View style={styles.row}>
                    <Feather name="clock" size={15} color="#111827" />
                    <Text
                        style={[styles.details, variantStyles.details, detailsStyle]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {time}
                    </Text>
                </View>
                <View style={styles.row}>
                    <Feather name="map-pin" size={15} color="#111827" />
                    <Text
                        style={[styles.details, variantStyles.details, detailsStyle]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {location}
                    </Text>
                </View>
            </View>
        </Pressable>
    );
}

function getVariantStyles(variant: CardVariant) {
    switch (variant) {
        case 'upcoming':
            return {
                card: styles.upcomingEventsCard,
                top: styles.upcomingEventsTop,
                title: styles.upcomingEventsTitle,
                iconContainer: styles.upcomingEventsIconContainer,
                bottom: styles.upcomingEventsBottom,
                details: styles.upcomingEventsDetails,
                iconSize: 45,
                iconColor: "#111827",
            };
        case 'past':
            return {
                card: styles.pastEventsCard,
                top: styles.pastEventsTop,
                title: styles.pastEventsTitle,
                iconContainer: styles.pastEventsIconContainer,
                bottom: styles.pastEventsBottom,
                details: styles.pastEventsDetails,
                iconSize: 50,
                iconColor: "#111827",
            };
        case 'suggested':
            return {
                card: styles.pastEventsCard,
                top: styles.pastEventsTop,
                title: styles.pastEventsTitle,
                iconContainer: styles.pastEventsIconContainer,
                bottom: styles.pastEventsBottom,
                details: styles.pastEventsDetails,
                iconSize: 50,
                iconColor: "#111827",
            };
    }
}

const styles = StyleSheet.create({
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
        flexWrap: "wrap",
    },
    pastEventsDetails: {
        color: "#111827",
        fontSize: 12,
        fontStyle: "italic",
        fontWeight: "600"
    },
});