import { moderateScale } from "@/assets/utils/dimensions";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

interface LoadingScreenProps {
    text?: string;
}

export const LoadingScreen = ({ text = "Loading..." }: LoadingScreenProps) => {
    return (
        <View style={styles.container}>
        <Text style={styles.text}>{text}</Text>
        <ActivityIndicator size="large" color="#8b5cf6" />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        gap: 16,
    },
    text: {
        fontSize: moderateScale(18),
        fontWeight: "600",
        color: "#111827",
        fontFamily: "Montserrat",
    },
});