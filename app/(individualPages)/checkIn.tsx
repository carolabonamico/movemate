import { Feather } from '@expo/vector-icons';
import { Stack, useRouter } from "expo-router";
import { useContext, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import * as Progress from 'react-native-progress';
import Animated from 'react-native-reanimated';
import { CheckInContext } from '../_layout';
import type { Answer } from "../data";
import { questions } from "../data";

export default function CheckIn() {
    const router = useRouter();

    const { checkInCompleted, userMood, setCheckInStatus } = useContext(CheckInContext);

    // State to track current question
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const progress = (currentQuestionIndex + 1) / questions.length;

    // State to track answers
    const [answers, setAnswers] = useState<Answer[]>([]);

    // Current question
    const currentQuestion = questions[currentQuestionIndex];

    // Search the answer given to the current question, in order to show it in case of returning back to the question
    const currentAnswer = answers.find(a => a.questionId === currentQuestion.id);
    
    // Show the option selected for the current question, if any
    const selectedOption = currentAnswer?.answer || "";

    const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);
    const [showQuitConfirmation, setShowQuitConfirmation] = useState(false);

    const handleAnswer = (option: string) => {
        const updateAnswers = answers.filter(a => a.questionId !== currentQuestion.id);
        updateAnswers.push({
            questionId: currentQuestion.id,
            answer: option
        });
        setAnswers(updateAnswers);
    }

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handleSubmit = () => {
        setCheckInStatus(true, "Happy");

        setTimeout(() => {
            router.replace("/(individualPages)/suggestedEvents");
        }, 500);
    }

    const handleQuit = () => {
        setTimeout(() => {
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
                headerStyle: { backgroundColor: "#528E5A" },
                title: "Daily Check-In",
                contentStyle: { backgroundColor: '#F2C57C' },
            }}/>
            <View style={styles.checkInContainer}>
                <View style={styles.progressBarContainer}>
                    <Text style={styles.progressText}>Question {currentQuestionIndex + 1} of {questions.length}</Text>
                    <Progress.Bar
                        progress={progress}
                        width={null}
                        height={15}
                        color="#528E5A"
                        unfilledColor="#DDAE7E"
                        borderColor="111827"
                        borderWidth={1}
                        borderRadius={10}
                    />
                </View>
                    <Animated.View
                        style={[styles.optionsContainer,
                        currentQuestion.options.length === 2 && styles.optionsContainerTwoOptions,
                        currentQuestion.options.length === 3 && styles.optionsContainerThreeOptions,
                        currentQuestion.options.length === 4 && styles.optionsContainerFourOptions
                    ]}>
                        {currentQuestion.options.map((option, index) => (
                            <Pressable
                                key={index}
                                style={[
                                    styles.optionButton,
                                    selectedOption === option && styles.selectedOptionButton
                                ]}
                                onPress={() => handleAnswer(option)}
                            >
                                <Text style={[
                                    styles.optionText,
                                    selectedOption === option && styles.selectedOptionText
                                ]}>
                                    {option}
                                </Text>
                            </Pressable>
                        ))}
                    </Animated.View>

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
                                    <Feather name="alert-triangle" size={24} color="#111827"/>
                                </View>
                                <View style={styles.modalButtons}>
                                    <Pressable style={styles.modalButtonConfirm} onPress={() => handleSubmit()}>
                                        <Text style={styles.modalButtonText}>Yes</Text>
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
                                    <Feather name="alert-triangle" size={24} color="#111827" />
                                </View>
                                <View style={styles.modalButtons}>
                                    <Pressable style={styles.modalButtonConfirm} onPress={() => handleQuit()}>
                                        <Text style={styles.modalButtonText}>Yes</Text>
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

const styles=StyleSheet.create({
    checkInContainer: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#F2C57C',
    },
    progressBarContainer: {
        width: '90%',
        marginTop: "10%",
    },
    progressText: {
        fontSize: 24,
        fontWeight: '600',
        marginBottom: 10,
        color: '#111827',
        textAlign: 'center',
    },
    optionsContainer: {
        marginTop: "20%",
        width: '75%',
    },
    optionsContainerTwoOptions: {
        marginTop: "40%",
        justifyContent: 'center',
        gap: 20,
    },
    optionsContainerThreeOptions: {
        marginTop: "30%",
        justifyContent: 'space-evenly',
    },
    optionsContainerFourOptions: {
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    optionButton: {
        padding: 15,
        borderRadius: 30,
        backgroundColor: '#DDAE7E',
        borderWidth: 1,
        borderColor: '#111827',
        marginBottom: "10%",
    },
    selectedOptionButton: {
        backgroundColor: '#528E5A',
    },
    optionText: {
        fontSize: 20,
        color: '#111827',
        textAlign: 'center',
        fontWeight: '600',
    },
    selectedOptionText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    navigationButtonsContainer: {
        position: 'absolute',
        bottom: "25%",
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 50,
        gap: 12,
    },
    navigationButton: {
        padding: 12,
        paddingHorizontal: 24,
        borderRadius: 30,
        backgroundColor: '#528E5A',
        borderWidth: 1,
        borderColor: '#111827',
    },
    navigationButtonDisabled: {
        opacity: 0.3,
    },
    navigationButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '800',
    },
    quitButton: {
        position: 'absolute',
        bottom: "15%",
        marginTop: 15,
        alignItems: 'center',
        backgroundColor: "#E15554",
        padding: 10,
        paddingHorizontal: 20,
        borderRadius: 30,
    },
    quitButtonText: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: '600',
    },
    modalLayout: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
    },
    modalContent: {
        backgroundColor: "#F2C57C",
        borderRadius: 20,
        padding: 30,
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#111827",
        maxWidth: "75%",
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#111827",
        marginBottom: 20,
        textAlign: "center",
    },
    modalSubtitleContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        marginBottom: 10,
    },
    modalSubtitle: {
        fontSize: 16,
        fontWeight: "500",
        color: "#111827",
        textAlign: "center",
    },
    modalButtons: {
        flexDirection: "row",
        gap: 16,
        marginTop: 24,
    },
    modalButtonCancel: {
        backgroundColor: "#E15554",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    modalButtonConfirm: {
        backgroundColor: "#528E5A",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    modalButtonText: {
        color: "#111827",
        fontSize: 18,
        fontWeight: "700",
    },
});