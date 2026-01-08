import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import { horizontalScale, moderateScale, verticalScale } from "../utils/dimensions";
import { getImageFromType } from "../utils/imageProvider";

type CardVariant = 'upcoming' | 'past' | 'suggested';

type Props = {
    title: string;
    type: string;
    organizerId: number;
    location: string;
    organizerName: string;
    organizerSurname: string;
    organizerScore: string;
    date: string;
    onPress?: () => void;
    variant: CardVariant;
    isMine?: boolean;
    style?: ViewStyle;
    topStyle?: ViewStyle;
    titleStyle?: TextStyle;
    iconContainerStyle?: ViewStyle;
    bottomStyle?: ViewStyle;
    detailsStyle?: TextStyle;
};

export function EventCard(props: Readonly<Props>) {
    const { title, type, organizerName, organizerSurname, organizerScore, date, location, onPress, variant, isMine = false, style, topStyle, titleStyle, iconContainerStyle, bottomStyle, detailsStyle } = props;
    const variantStyles = getVariantStyles(variant);
    const icon = getImageFromType(type);
    const day = date.split('T')[0];
    const time = date.split('T')[1].substring(0,5);
    const hostLabel = isMine ? `Organized by me • ${organizerScore}` : `Organized by ${organizerSurname} ${organizerName} • ${organizerScore}`;
    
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

                <View style={variantStyles.divider} />

                <View style={[styles.bottom, variantStyles.bottom, bottomStyle]}>
                    <View style={[styles.row, { backgroundColor: variantStyles.chipBackground }]}>
                        <Text
                            style={[styles.details, variantStyles.details, detailsStyle, variant === 'upcoming' && styles.upcomingEventsCreator]} numberOfLines={1} ellipsizeMode="tail" adjustsFontSizeToFit minimumFontScale={0.6}
                        >
                            {hostLabel}
                        </Text>
                        <Image source={require("../../assets/images/star.png")} style={styles.creatorStar} />
                    </View>

                    <View style={[styles.row, { backgroundColor: variantStyles.rowBackground }]}>
                        <Image source={require("../../assets/images/alarm-clock.png")} style={styles.smallIcon} />
                        <Text
                            style={[styles.details, variantStyles.details, detailsStyle, { flex: 1 }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {day}, {time}
                        </Text>
                    </View>
                    
                    <View style={[styles.row, { backgroundColor: variantStyles.rowBackground }]}>
                        <Image source={require("../../assets/images/pin.png")} style={styles.smallIcon} />
                        <Text
                            style={[styles.details, variantStyles.details, detailsStyle, { flex: 1 }]}
                            numberOfLines={2} 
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
            <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                {CardContent}
            </LinearGradient>
        );
    }

    return (
        <View style={{ width: '100%' }}>
            {CardContent}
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
                chipBackground: "rgba(255, 255, 255, 0.14)",
                rowBackground: "rgba(255, 255, 255, 0.16)",
                iconSize: 50,
                iconColor: "#F5F5F5",
                divider: styles.dividerWhite,
            };
        case 'past':
        case 'suggested':
            return {
                card: styles.pastEventsCard,
                top: styles.pastEventsTop,
                title: styles.pastEventsTitle,
                iconContainer: styles.pastEventsIconContainer,
                bottom: styles.pastEventsBottom,
                details: styles.pastEventsDetails,
                chipBackground: "#F8FAFC",
                rowBackground: "#F8FAFC",
                iconSize: 50,
                iconColor: "#111827",
                divider: styles.divider,
            };
    }
}

const styles = StyleSheet.create({
    card: {
        borderRadius: moderateScale(30),
        padding: moderateScale(14),
        height: verticalScale(260),
        minHeight: verticalScale(230),
        maxHeight: verticalScale(260),
    },
    top: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: horizontalScale(8),
        marginBottom: verticalScale(8),
    },
    iconContainer: {
        padding: moderateScale(8),
        minWidth: horizontalScale(24),
        alignItems: "center",
        borderRadius: moderateScale(16),
    },
    title: {
        color: "#0f172a",
        fontSize: horizontalScale(20),
        fontWeight: "800",
        textAlign: "left",
        flex: 1,
        flexWrap: "wrap",
        fontFamily: defaultFontFamily,
        letterSpacing: 0.1,
        lineHeight: moderateScale(24),
    },
    divider: {
        height: 1,
        backgroundColor: "#0f172a",
        marginVertical: verticalScale(10),
        opacity: 0.08,
    },
    dividerWhite: {
        height: 1,
        backgroundColor: "#F5F5F5",
        marginVertical: verticalScale(10),
        opacity: 0.35,
    },
    bottom: {
        gap: horizontalScale(8),
    },
    row: {
        flexDirection: "row",
        gap: horizontalScale(8),
        alignItems: 'flex-start',
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
        borderRadius: moderateScale(14),
    },
    smallIcon: {
        width: horizontalScale(15), 
        height: verticalScale(15),
        marginTop: verticalScale(1),
        opacity: 0.8,
    },
    details: {
        color: "#0f172a",
        fontSize: horizontalScale(12.5),
        fontWeight: "600",
        fontFamily: defaultFontFamily,
        letterSpacing: 0.1,
    },
    cardPressed: {
        opacity: 0.75,
    },
    upcomingEventsCard: {
        width: horizontalScale(260),
        minHeight: verticalScale(200),
        borderWidth: 0,
    },
    upcomingEventsTop: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: horizontalScale(8),
        minHeight: verticalScale(60),
    },
    upcomingEventsTitle: {
        color: "#F5F5F5",
        fontSize: moderateScale(22),
        fontWeight: "800",
        lineHeight: moderateScale(28),
        fontFamily: defaultFontFamily,
    },
    upcomingEventsIconContainer: {
        marginRight: horizontalScale(8),
        backgroundColor: "rgba(255, 255, 255, 0.16)",
        borderColor: "rgba(255, 255, 255, 0.28)",
    },
    upcomingEventsBottom: {
        gap: horizontalScale(8),
    },
    upcomingEventsDetails: {
        color: "#F5F5F5",
        fontSize: moderateScale(12),
        fontWeight: "600",
        fontFamily: defaultFontFamily,
        letterSpacing: 0.1,
    },
    upcomingEventsCreator: {
        flexShrink: 1,
       fontWeight: "600",
        fontFamily: defaultFontFamily,
        letterSpacing: 0.1,
    },
    pastEventsCard: {
        width: "100%",
        minHeight: verticalScale(120),
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        padding: verticalScale(18),
    },
    pastEventsTop: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: horizontalScale(8),
        minHeight: verticalScale(50),
    },
    pastEventsTitle: {
        color: "#0f172a",
        fontSize: moderateScale(21),
        fontWeight: "800",
        lineHeight: moderateScale(30),
        fontFamily: defaultFontFamily,
        letterSpacing: 0.1,
    },
    pastEventsIconContainer: {
        marginRight: horizontalScale(18),
        backgroundColor: "#EEF2FF",
    },
    pastEventsBottom: {
        gap: horizontalScale(10),
    },
    pastEventsDetails: {
        color: "#0f172a",
        fontSize: moderateScale(13),
        fontWeight: "600",
        fontFamily: defaultFontFamily,
        letterSpacing: 0.1,
    },
    creatorRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(4),
        flexWrap: "nowrap",
        paddingHorizontal: horizontalScale(10),
        paddingVertical: verticalScale(8),
        borderRadius: moderateScale(14),
        borderWidth: 1,
    },
    creatorStar: {
        width: moderateScale(15),
        height: moderateScale(15),
        marginLeft: horizontalScale(2),
        flexShrink: 0,
    },
});