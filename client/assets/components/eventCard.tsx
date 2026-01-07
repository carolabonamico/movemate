import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";
import { Shadow } from "react-native-shadow-2";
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
    style?: ViewStyle;
    topStyle?: ViewStyle;
    titleStyle?: TextStyle;
    iconContainerStyle?: ViewStyle;
    bottomStyle?: ViewStyle;
    detailsStyle?: TextStyle;
};

export function EventCard({ title, type, organizerId, organizerName, organizerSurname, organizerScore, date, location, onPress, variant, style, topStyle, titleStyle, iconContainerStyle, bottomStyle, detailsStyle}: Props) {
    const variantStyles = getVariantStyles(variant);
    const icon = getImageFromType(type);
    const day = date.split('T')[0];
    const time = date.split('T')[1].substring(0,5);
    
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
                    <View style={styles.creatorRow}>
                        <Text
                            style={[styles.details, variantStyles.details, detailsStyle, variant === 'upcoming' && styles.upcomingEventsCreator]} numberOfLines={1} ellipsizeMode="tail" adjustsFontSizeToFit minimumFontScale={0.6}
                        >
                            Organized by: {organizerSurname} {organizerName} - {organizerScore}
                        </Text>
                        <Image source={require("../../assets/images/star.png")} style={styles.creatorStar} />
                    </View>

                    <View style={styles.row}>
                        <Image source={require("../../assets/images/alarm-clock.png")} style={styles.smallIcon} />
                        <Text
                            style={[styles.details, variantStyles.details, detailsStyle, { flex: 1 }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {day}, {time}
                        </Text>
                    </View>
                    
                    <View style={styles.row}>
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
            <Shadow distance={4} startColor={'#00000040'} endColor={'#00000000'} offset={[4, 2]} style={{ borderRadius: 30}}>
                <LinearGradient colors={['#8b5cf6', '#d946ef', '#ec4899']} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    {CardContent}
                </LinearGradient>
            </Shadow>
        );
    }

    return (
        <View style={{ width: '100%' }}>
            <Shadow distance={4} startColor={'#00000040'} endColor={'#00000000'} offset={[4, 2]} style={{ borderRadius: 30, alignSelf: 'stretch' }}>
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
                iconSize: 50,
                iconColor: "#F5F5F5",
                divider: styles.dividerWhite,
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
                divider: styles.divider,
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
                divider: styles.divider,
            };
    }
}

const styles = StyleSheet.create({
    card: {
        borderRadius: moderateScale(30),
        padding: moderateScale(12),
        minHeight: verticalScale(250),
    },
    top: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: horizontalScale(8),
        marginBottom: verticalScale(10),
    },
    iconContainer: {
        paddingTop: verticalScale(2),
        minWidth: horizontalScale(24),
        alignItems: "center",
    },
    title: {
        color: "#111827",
        fontSize: horizontalScale(18),
        fontWeight: "700",
        textAlign: "left",
        flex: 1,
        flexWrap: "wrap",
        fontFamily: defaultFontFamily,
    },
    divider: {
        height: 1,
        backgroundColor: "#111827",
        marginVertical: verticalScale(20),
        opacity: 0.2,
    },
    dividerWhite: {
        height: 1,
        backgroundColor: "#F5F5F5",
        marginVertical: verticalScale(20),
        opacity: 0.3,
    },
    bottom: {
        gap: horizontalScale(6),
    },
    row: {
        flexDirection: "row",
        gap: horizontalScale(8),
        alignItems: 'flex-start',
        paddingRight: horizontalScale(4),
    },
    smallIcon: {
        width: horizontalScale(15), 
        height: verticalScale(15),
        marginTop: verticalScale(2),
    },
    details: {
        color: "#111827",
        fontSize: horizontalScale(12),
        fontStyle: "italic",
        fontWeight: "600",
        fontFamily: defaultFontFamily,
    },
    cardPressed: {
        opacity: 0.75,
    },
    upcomingEventsCard: {
        width: horizontalScale(260),
        minHeight: verticalScale(220),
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
        fontWeight: "700",
        lineHeight: moderateScale(28),
        fontFamily: defaultFontFamily,
    },
    upcomingEventsIconContainer: {
        marginRight: horizontalScale(8),
    },
    upcomingEventsBottom: {
        gap: horizontalScale(8),
    },
    upcomingEventsDetails: {
        color: "#F5F5F5",
        fontSize: moderateScale(12),
        fontStyle: "italic",
        fontWeight: "600",
        fontFamily: defaultFontFamily,
    },
    upcomingEventsCreator: {
        fontSize: moderateScale(14),
        flexShrink: 1,
        flex: 1,
        minWidth: 0,
    },
    pastEventsCard: {
        width: "100%",
        minHeight: verticalScale(120),
        backgroundColor: "#FAFAFA",
    },
    pastEventsTop: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: horizontalScale(8),
        minHeight: verticalScale(50),
    },
    pastEventsTitle: {
        color: "#111827",
        fontSize: moderateScale(22),
        fontWeight: "700",
        lineHeight: moderateScale(38),
        fontFamily: defaultFontFamily,
    },
    pastEventsIconContainer: {
        marginRight: horizontalScale(18),
    },
    pastEventsBottom: {
        gap: horizontalScale(8),
    },
    pastEventsDetails: {
        color: "#111827",
        fontSize: moderateScale(12),
        fontStyle: "italic",
        fontWeight: "600",
        fontFamily: defaultFontFamily,
    },
    creatorRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: horizontalScale(4),
        flexWrap: "nowrap",
    },
    creatorStar: {
        width: moderateScale(15),
        height: moderateScale(15),
        marginLeft: horizontalScale(2),
        flexShrink: 0,
    },
});