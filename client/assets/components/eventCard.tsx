import { LinearGradient } from "expo-linear-gradient";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { Image, Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import { Shadow } from "react-native-shadow-2";
import { getImageFromType } from "../utils/imageProvider";

type CardVariant = 'upcoming' | 'past' | 'suggested';

type Props = {
    title: string;
    type: string;
    event_creator: string;
    event_creator_num_stars: string;
    location: string;
    date: string;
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

export function EventCard({ title, type, event_creator, event_creator_num_stars, date, time, location, onPress, variant, style, topStyle, titleStyle, iconContainerStyle, bottomStyle, detailsStyle}: Props) {
    const variantStyles = getVariantStyles(variant);

    const icon = getImageFromType(type);
    
    const CardContent = (
        <Pressable
                onPress={onPress}
                style={({ pressed }) => [
                    styles.card,
                    variantStyles.card,
                    variant === 'upcoming' && { backgroundColor: 'transparent' },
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
                        <Image source={icon} style={{ width: variantStyles.iconSize, height: variantStyles.iconSize }} resizeMode="contain" />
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
                            <Image source={require("../../assets/images/star.png")} style={{ width: 15, height: 15}} />
                        </View>
                    )}

                    <View style={styles.row}>
                        <Image source={require("../../assets/images/alarm-clock.png")} style={{ width: 15, height: 15}} />
                        <Text
                            style={[styles.details, variantStyles.details, detailsStyle]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {date} {time}
                        </Text>
                    </View>
                    <View style={styles.row}>
                        <Image source={require("../../assets/images/pin.png")} style={{ width: 15, height: 15}} />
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

    if (variant === 'upcoming') {
        return (
            <Shadow distance={4} startColor={'#00000040'} endColor={'#00000000'} offset={[4, 2]} style={{ borderRadius: 14}}>
                <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    {CardContent}
                </LinearGradient>
            </Shadow>
        );
    }

    return (
        <View style={{ width: '100%' }}>
            <Shadow distance={4} startColor={'#00000040'} endColor={'#00000000'} offset={[4, 2]} style={{ borderRadius: 14, alignSelf: 'stretch' }}>
                {CardContent}
            </Shadow>
        </View>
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
                iconSize: 40,
                iconColor: "#F5F5F5",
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
        fontFamily: defaultFontFamily,
    },
    divider: {
        height: 1,
        backgroundColor: "#111827",
        marginVertical: 24,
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
        fontFamily: defaultFontFamily,
    },
    cardPressed: {
        opacity: 0.75,
    },
    upcomingEventsCard: {
        width: 200,
        minHeight: 240,
    },
    upcomingEventsTop: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 8,
        minHeight: 60,
    },
    upcomingEventsTitle: {
        color: "#F5F5F5",
        fontSize: 30,
        fontWeight: "700",
        lineHeight: 40,
        fontFamily: defaultFontFamily,
    },
    upcomingEventsIconContainer: {
        marginRight: 8,
    },
    upcomingEventsBottom: {
        gap: 8,
    },
    upcomingEventsDetails: {
        color: "#F5F5F5",
        fontSize: 16,
        fontStyle: "italic",
        fontWeight: "600",
        fontFamily: defaultFontFamily,
    },
    pastEventsCard: {
        width: "100%",
        minHeight: 120,
        backgroundColor: "#FAFAFA",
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
        fontFamily: defaultFontFamily,
    },
    pastEventsIconContainer: {
        marginRight: 18,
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
        fontWeight: "600",
        fontFamily: defaultFontFamily,
    },
});