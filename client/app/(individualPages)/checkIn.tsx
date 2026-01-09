import { LoadingScreen } from "@/assets/components/loadingScreen";
import { horizontalScale, moderateScale, verticalScale } from "@/assets/utils/dimensions";
import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import * as Progress from 'react-native-progress';
import Animated from 'react-native-reanimated';
import { useEvents } from "../../assets/utils/eventsContext";
import { UserContext } from "../../assets/utils/userContext";
import type { Answer } from "../data";
import { questions } from "../data";

type PersistedState = {
    currentQuestionIndex: number;
    selectedMood: string;
    answers: Answer[];
};

const initialPersistedState = (): PersistedState => ({ currentQuestionIndex: 0, selectedMood: "", answers: [] });
let persistedState: PersistedState = initialPersistedState();

export default function CheckIn() {

    const { user } = useContext(UserContext)!;

    const params = useLocalSearchParams();
    const backButtonTitle = (Array.isArray(params.fromTab) ? params.fromTab[0] : params.fromTab) || "Back";

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const router = useRouter();

    const { checkIn } = useEvents();

    // State to track current question
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(persistedState.currentQuestionIndex);
    const [selectedMood, setSelectedMood] = useState(persistedState.selectedMood);
    const progress = (currentQuestionIndex + 1) / questions.length;

    // State to track answers
    const [answers, setAnswers] = useState<Answer[]>(persistedState.answers);

    // Current question
    const currentQuestion = questions[currentQuestionIndex];

    // Search the answer given to the current question, in order to show it in case of returning back to the question
    const currentAnswer = answers.find(a => a.questionId === currentQuestion.id);
    
    // Show the option selected for the current question, if any
    const selectedOption = currentAnswer?.answer || "";

    const selectedOptionGradients: string[][] = [
        ['#528E5A', '#417548', '#2D5A30'],       // Green (3 colors)
        ['#F2C57C', '#E3B764', '#D4A84B'],       // Gold (3 colors)
        ['#E15554', '#CA4847', '#B33A39'],       // Red (3 colors)
        ['#8b5cf6', '#d946ef', '#ec4899'],       // Purple/Pink (Il tuo gradiente richiesto)
    ];

    const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);
    const [showQuitConfirmation, setShowQuitConfirmation] = useState(false);

    const handleAnswer = (option: string) => {
        if (currentQuestionIndex === 0){
            setSelectedMood(option);
        }
        const updateAnswers = answers.filter(a => a.questionId !== currentQuestion.id);
        updateAnswers.push({
            questionId: currentQuestion.id,
            answer: option
        });
        setAnswers(updateAnswers);
        persistedState.answers = updateAnswers;
        persistedState.selectedMood = currentQuestionIndex === 0 ? option : persistedState.selectedMood;
    }

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            const next = currentQuestionIndex + 1;
            setCurrentQuestionIndex(next);
            persistedState.currentQuestionIndex = next;
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            const prev = currentQuestionIndex - 1;
            setCurrentQuestionIndex(prev);
            persistedState.currentQuestionIndex = prev;
        }
    };

    const handleSubmit = async () => {
        try{
            await checkIn({ userId: user.id, mood: selectedMood, date: new Date().toISOString() });
            persistedState = initialPersistedState();
            router.replace({ pathname: "/suggestedEvents", params: { fromTab: backButtonTitle } });
        }
        catch(error){
            console.error("Error during check-in submission:", error);
        }
    }

    const handleQuit = () => {
        setTimeout(() => {
            persistedState = initialPersistedState();
            router.back();
        }, 500);
    }

    const handleSubmitClosure = () => {
        setShowSubmitConfirmation(false);
    }

    const handleQuitClosure = () => {
        setShowQuitConfirmation(false);
    }

    return (
        <>
            <Stack.Screen options={{
                headerBackTitle: Array.isArray(params.fromTab) ? params.fromTab[0] : params.fromTab || "Back"
            }}/>
            <View style={styles.checkInContainer}>
                <View style={styles.progressBarContainer}>
                    <Text style={styles.progressText}>Question {currentQuestionIndex + 1} of {questions.length}</Text>
                    <View style={styles.customProgressBarBackground}>
                        <LinearGradient
                            colors={['#8b5cf6', '#d946ef', '#ec4899']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }} 
                            style={[styles.customProgressBarFill, { width: `${progress * 100}%` }]} 
                        />
                    </View>
                </View>
                <View style={styles.questionOptionsContainer}>
                    <Text style={styles.questionText}>{currentQuestion.text}</Text>
                    <Animated.View
                        style={[styles.optionsContainer,
                        currentQuestion.options.length === 2 && styles.optionsContainerTwoOptions,
                        currentQuestion.options.length === 3 && styles.optionsContainerThreeOptions,
                        currentQuestion.options.length === 4 && styles.optionsContainerFourOptions
                    ]}>
                        {currentQuestion.options.map((option, index) => (
                            <Pressable
                                key={index}
                                style={styles.optionButtonWrapper}
                                onPress={() => handleAnswer(option)}
                            >
                                <View style={[
                                    styles.optionButton, 
                                    selectedOption === option && styles.selectedOptionButton 
                                ]}>
                                    <Text style={[
                                        styles.optionText, 
                                        selectedOption === option && styles.selectedOptionText
                                    ]}>
                                        {option}
                                    </Text>
                                </View>
                            </Pressable>
                        ))}
                    </Animated.View>
                </View>

                    <View style={styles.navigationButtonsContainer}>
                        {currentQuestionIndex !== 0 && (
                            <Pressable
                                style={styles.navigationButton}
                                onPress={handlePrevious}
                            >
                                <Text style={styles.navigationButtonText}>Previous</Text>
                            </Pressable>
                        )}

                        <View style={{ flex: 1 }} />
                        {currentQuestionIndex === questions.length - 1 ? (
                            <Pressable
                                style={[styles.navigationButton, !selectedOption && styles.navigationButtonDisabled]}
                                onPress={() => setShowSubmitConfirmation(true) }
                                disabled={!selectedOption}
                            >
                                <Text style={styles.navigationButtonText}>Submit</Text>
                            </Pressable>
                        ) : (
                            <Pressable
                                style={[styles.navigationButton, !selectedOption && styles.navigationButtonDisabled]}
                                onPress={ () => handleNext() }
                                disabled={!selectedOption}
                            >
                                <Text style={styles.navigationButtonText}>Next</Text>
                            </Pressable>
                        )}
                    </View>

                    <Pressable
                        style={styles.quitButton}
                        onPress={() => setShowQuitConfirmation(true) }
                    >
                        <Text style={styles.quitButtonText}>Quit</Text>
                    </Pressable>


                    <Modal visible={showSubmitConfirmation} transparent animationType="fade" onRequestClose={() => handleSubmitClosure()}>
                        <Pressable style={styles.modalLayout} onPress={() => handleSubmitClosure()}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Do you want to submit the check-in?</Text>
                                <View style={styles.modalSubtitleContainer}>
                                    <Text adjustsFontSizeToFit style={styles.modalSubtitle}>You won't be able to edit your answers after submitting!</Text>
                                    <Image source={require("../../assets/images/warning.png")} style={{ width: 24, height: 24, }}/>
                                </View>
                                <View style={styles.modalButtons}>
                                    <Pressable style={styles.modalButtonConfirm} onPress={() => handleSubmit()}>
                                        <Text style={styles.modalButtonTextPink}>Yes</Text>
                                    </Pressable>
                                    <Pressable style={styles.modalButtonCancel} onPress={() => setShowSubmitConfirmation(false)}>
                                        <Text style={styles.modalButtonText}>No</Text>
                                    </Pressable>
                                </View>
                            </View>
                        </Pressable>
                    </Modal>

                    <Modal visible={showQuitConfirmation} transparent animationType="fade" onRequestClose={() => handleQuitClosure()}>
                        <Pressable style={styles.modalLayout} onPress={() => handleQuitClosure()}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Are you sure you want to stop compiling the check-in?</Text>
                                <View style={styles.modalSubtitleContainer}>
                                    <Text style={styles.modalSubtitle}>Your progress will not be saved!</Text>
                                    <Image source={require("../../assets/images/warning.png")} style={{ width: 24, height: 24 }}/>
                                </View>
                                <View style={styles.modalButtons}>
                                    <Pressable style={styles.modalButtonConfirm} onPress={() => handleQuit()}>
                                        <Text style={styles.modalButtonTextPink}>Yes</Text>
                                    </Pressable>
                                    <Pressable style={styles.modalButtonCancel} onPress={() => setShowQuitConfirmation(false)}>
                                        <Text style={styles.modalButtonText}>No</Text>
                                    </Pressable>
                                </View>
                            </View>
                        </Pressable>
                    </Modal>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    checkInContainer: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        padding: moderateScale(20),
    },
    progressBarContainer: {
        width: '90%',
        marginTop: "10%",
    },
    progressText: {
        fontSize: moderateScale(22),
        fontWeight: '600',
        color: '#111827',
        textAlign: 'center',
        fontFamily: defaultFontFamily,
        marginBottom: verticalScale(5),
    },
    questionOptionsContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: "100%",
        marginBottom: verticalScale(130),
    },
    questionText: {
        fontSize: moderateScale(22),
        fontWeight: "600",
        fontFamily: defaultFontFamily,
        textAlign: "center",
        paddingHorizontal: horizontalScale(20),
        marginBottom: verticalScale(30),
        textAlignVertical: "center",
    },
    optionsContainer: {
        width: '80%',
    },
    optionsContainerTwoOptions: {
        justifyContent: 'center',
        gap: verticalScale(20),
    },
    optionsContainerThreeOptions: {
        justifyContent: 'space-evenly',
    },
    optionsContainerFourOptions: {
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    optionButtonWrapper: {
        marginBottom: verticalScale(20),
    },
    optionButton: {
        padding: moderateScale(15),
        borderRadius: moderateScale(30),
        backgroundColor: '#F5F5F5',
        borderWidth: 0.5,
        borderColor: '#111827',
    },
    optionText: {
        fontSize: moderateScale(18),
        color: '#111827',
        textAlign: 'center',
        fontWeight: '600',
        fontFamily: defaultFontFamily,
    },
    selectedOptionText: {
        color: '#d946ef',
        fontWeight: '700',
        fontFamily: defaultFontFamily,
    },
    selectedOptionButton: {
        backgroundColor: '#FFFFFF',
        borderColor: '#d946ef',
        borderWidth: 0.5,
    },
    navigationButtonsContainer: {
        position: 'absolute',
        bottom: verticalScale(110),
        left: horizontalScale(20),
        right: horizontalScale(20),
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: verticalScale(50),
        gap: horizontalScale(12),
    },
    navigationButton: {
        padding: moderateScale(12),
        paddingHorizontal: horizontalScale(24),
        borderRadius: moderateScale(30),
        backgroundColor: '#ffffffff',
        borderWidth: 0.5, 
        borderColor: "#d946ef",
    },
    navigationButtonDisabled: {
        opacity: 0.3,
    },
    navigationButtonText: {
        color: '#d946ef',
        fontSize: moderateScale(18),
        fontWeight: '700',
        fontFamily: defaultFontFamily,
    },
    quitButton: {
        position: 'absolute',
        bottom: verticalScale(40),
        marginTop: verticalScale(15),
        alignItems: 'center',
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(30),
    },
    quitButtonText: {
        color: '#000000ff',
        fontSize: moderateScale(18),
        fontWeight: '700',
        fontFamily: defaultFontFamily,
    },
    modalLayout: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
    },
    modalContent: {
        backgroundColor: "#F5F5F5",
        borderRadius: moderateScale(30),
        padding: moderateScale(30),
        alignItems: "center",
        borderWidth: 0.5,
        borderColor: "#d946ef",
        maxWidth: "75%",
    },
    modalTitle: {
        fontSize: moderateScale(20),
        fontWeight: "800",
        color: "#111827",
        marginBottom: verticalScale(20),
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalSubtitleContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "flex-start",
        gap: horizontalScale(8),
        marginBottom: verticalScale(10),
    },
    modalSubtitle: {
        fontSize: moderateScale(16),
        fontWeight: "500",
        color: "#111827",
        textAlign: "center",
        fontFamily: defaultFontFamily,
    },
    modalButtons: {
        flexDirection: "row",
        gap: horizontalScale(16),
        marginTop: verticalScale(24),
    },
    modalButtonCancel: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(30),
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
    modalButtonConfirm: {
        backgroundColor: "#ffffffff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(20),
        borderRadius: moderateScale(30),
        borderWidth: 0.5,
        borderColor: "#d946ef",
    },
    modalButtonTextPink: {
        color: "#d946ef",
        fontSize: moderateScale(18),
        fontWeight: "700",
        fontFamily: defaultFontFamily,
    },
    modalButtonText: {
        color: "#000000ff",
        fontSize: moderateScale(18),
        fontWeight: "700",
        fontFamily: defaultFontFamily,
    },
    customProgressBarBackground: {
        height: verticalScale(12),
        width: '100%',
        backgroundColor: '#E5E7EB',
        borderRadius: moderateScale(10),
        overflow: 'hidden',
        borderWidth: 0.5,
        borderColor: '#E5E7EB',
        marginTop: verticalScale(10),
    },
    customProgressBarFill: {
        height: '100%',
        borderRadius: moderateScale(10),
    },
});