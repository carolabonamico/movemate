import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";

type CardVariant = 'upcoming' | 'past' | 'default';

type Props = {
    title: string;
    icon: React.ComponentProps<typeof Feather>["name"];
    time: string;
    location: string;
    onPress?: () => void;
    variant?: CardVariant;
    style?: ViewStyle;
    titleStyle?: TextStyle;
    detailsStyle?: TextStyle;
};

export default function EventCard({ title, icon, time, location, onPress, variant = 'default', style, titleStyle, detailsStyle}: Props) {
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
            <View style={styles.top}>
                <Text 
                    numberOfLines={2} 
                    ellipsizeMode="tail"
                    style={[styles.title, variantStyles.title, titleStyle]}
                >
                    {title}
                </Text>
                <View style={styles.iconContainer}>
                    <Feather name={icon} size={variantStyles.iconSize} color={variantStyles.iconColor} />
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.bottom}>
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
                card: styles.upcoming_events_card,
                title: styles.upcoming_events_title,
                details: styles.upcoming_events_details,
                iconSize: 40,
                iconColor: "#111827",
            };
        case 'past':
            return {
                card: styles.past_events_card,
                title: styles.past_events_title,
                details: styles.past_events_details,
                iconSize: 40,
                iconColor: "#111827",
            }
        default:
            return {
                card: styles.default_card,
                title: {},
                details: {},
                iconSize: 24,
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
        lineHeight: 22,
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
        alignItems: "center",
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
    default_card: {
        backgroundColor: "#F2C57C",
    },
    upcoming_events_card: {
        width: 180,
        minHeight: 160,
        backgroundColor: "#F2C57C",
    },
    upcoming_events_title: {
        color: "#111827",
        fontSize: 20,
        fontWeight: "700",
    },
    upcoming_events_details: {
        color: "#111827",
        fontSize: 12,
        fontStyle: "italic",
        fontWeight: "600"
    },
    past_events_card: {
        width: "100%",
        minHeight: 120,
        backgroundColor: "#F2C57C",
        marginBottom: 16,
    },
    past_events_title: {
        color: "#111827",
        fontSize: 24,
        fontWeight: "700",
    },
    past_events_details: {
        color: "#111827",
        fontSize: 12,
        fontStyle: "italic",
        fontWeight: "600"
    },
});