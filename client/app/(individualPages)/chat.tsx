import { defaultFontFamily } from "@/assets/utils/fonts";
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useContext, useEffect, useRef, useState } from 'react';
import { FlatList, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LoadingScreen } from '../../assets/components/loadingScreen';
import webSocketService from '../../assets/components/webSocketService';
import { API_ENDPOINTS } from '../../assets/utils/apiConfig';
import { horizontalScale, moderateScale, verticalScale } from '../../assets/utils/dimensions';
import { UserContext } from '../../assets/utils/userContext';

type Message = {
    eventId: number;
    userId: number;
    userName: string;
    text: string;
    createdAt: string;
}

function MessageBubble({ item, mine} : { item: Message; mine: boolean }) {
    const time = new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const initial = item.userName.charAt(0).toUpperCase();

    return (
        <View style={[styles.messageRow, mine ? styles.rightAlign : styles.leftAlign]}>
            {!mine && (
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initial}</Text>
                </View>
            )}
            
            {mine ? (
                <LinearGradient colors={["#8b5cf6", "#d946ef"]} style={[styles.bubble, styles.mineBubble]}>
                    <Text style={styles.messageText}>{item.text}</Text>
                    <Text style={styles.timestamp}>{time}</Text>
                </LinearGradient>
            ) : (
                <View style={[styles.bubble, styles.otherBubble]}>
                    <Text style={styles.senderName}>{item.userName}</Text>
                    <Text style={styles.messageText}>{item.text}</Text>
                    <Text style={styles.timestamp}>{time}</Text>
                </View>
            )}
        </View>
    )

}

export default function ChatRoom() {
    const user = useContext(UserContext);
    const [isLoading, setIsLoading] = useState(true);

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const params = useLocalSearchParams<{ eventID: string; eventTitle: string }>();

    const listRef = useRef<FlatList<Message> | null >(null);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');

    useEffect(() => {
        setTimeout(() => { listRef.current?.scrollToOffset({ offset: 0, animated: true }); }, 50);
    }, [messages]);

    useEffect(() => {
        setIsLoading(true);
        // Load previous messages
        fetch(API_ENDPOINTS.messages(Number(params.eventID)))
            .then(response => response.json())
            .then(data => {
                setMessages(data.map((msg: any) => ({
                    eventId: msg.eventId,
                    userId: msg.userId,
                    userName: msg.userName,
                    text: msg.text,
                    createdAt: msg.createdAt
                })));
                setIsLoading(false);
            })
            .catch(error => console.error('Error loading messages:', error));

        webSocketService.connect();
        // Don't automatically join - user should already be joined to access chat

        const messageCallback = (data: any) => {
            if (data.type === 'chat') {
                setMessages(prevMessages => [...prevMessages, {
                    eventId: data.eventId,
                    userId: data.userId,
                    userName: data.userName,
                    text: data.text,
                    createdAt: data.createdAt
                }]);
            }
        };

        webSocketService.addCallback('chat', messageCallback);

        return () => {
            webSocketService.removeCallback('chat', messageCallback);
            webSocketService.disconnect();
        }

    }, [params.eventID]);

    const sendMessage = async () => {
        if (input.trim()) {
            const userId = user.id;
            const userName = user.username;
            const messageData = {
                eventId: Number(params.eventID),
                userId,
                userName,
                text: input.trim(),
                createdAt: new Date().toISOString()
            };

            // Send via WebSocket
            webSocketService.sendChatMessage(messageData.eventId, messageData.userId, messageData.userName, messageData.text);

            // Save to DB via API
            try {
                await fetch(API_ENDPOINTS.sendMessage, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(messageData),
                });
            } catch (error) {
                console.error('Error saving message:', error);
            }

            setMessages(prevMessages => [...prevMessages, messageData]);
            setInput('');
        }
    };

    if (isLoading) {
        return <LoadingScreen text="Loading chat..." />;
    }

    return(
        <KeyboardAvoidingView style={styles.chatPageContainer} behavior={Platform.OS === 'ios' ? 'padding' : "height"} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
            <Text style={styles.chatPageTitle}>{params.eventTitle} Chat</Text>
            <FlatList data={messages} keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => <MessageBubble item={item} mine={item.userName === user.username} />}
                contentContainerStyle={[styles.messageListContent, styles.messageListGrow ]} keyboardShouldPersistTaps="handled" style={styles.messageList}
            />

            <View style={[styles.inputContainer, { marginBottom: Platform.OS === 'ios' ? verticalScale(30) : (keyboardHeight ? verticalScale(6) : verticalScale(30))}]}>
                <TextInput style={styles.input} value={input} onChangeText={setInput} placeholder="Type a message..." multiline />
                <TouchableOpacity onPress={sendMessage} activeOpacity={0.8}>
                    <LinearGradient colors={["#d946ef", "#ec4899"]} style={styles.sendButton} >
                        <Image source={require('../../assets/images/send-icon.png')} style={styles.sendIcon} />
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    chatPageContainer: {
        flex: 1,
        padding: 20,
        backgroundColor: '#F5F5F5',
    },
    chatPageTitle: {
        fontSize: 30,
        fontWeight: '800',
        marginTop: 16,
        marginBottom: 30,
        alignSelf: 'center',
        color: '#111227',
        fontFamily: defaultFontFamily,
    },
    messageListContent: {
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(12),
    },
    messageListGrow: {
        flexGrow: 1,
        justifyContent: 'flex-end',
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: verticalScale(12),
        alignItems: 'flex-end',
    },
    leftAlign: {
        justifyContent: 'flex-start',
    },
    rightAlign: {
        justifyContent: 'flex-end',
    },
    avatar: {
        width: horizontalScale(36),
        height: verticalScale(36),
        borderRadius: horizontalScale(18),
        backgroundColor: '#efefef',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: horizontalScale(8),
    },
    avatarText: {
        fontWeight: '700',
        color: '#111827',
    },
    bubble: {
        maxWidth: '75%',
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(12),
        borderRadius: moderateScale(16),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    otherBubble: {
        backgroundColor: '#FFFFFF',
    },
    mineBubble: {
        borderTopRightRadius: 0,
    },
    senderName: {
        fontWeight: '700',
        marginBottom: verticalScale(4),
        color: '#111827',
    },
    messageText: {
        fontSize: moderateScale(16),
        color: "#111827",
    },
    timestamp: {
        fontSize: moderateScale(12),
        color: '#6b6b6b',
        marginTop: verticalScale(6),
        alignSelf: 'flex-end',
    },
    messageList: {
        flex: 1,
        marginBottom: 16,
    },
    messageItem: {
        backgroundColor: '#FFFFFF',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
    },
    inputContainer: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: verticalScale(8),
        paddingHorizontal: horizontalScale(12),
        marginBottom: verticalScale(30),
        borderTopWidth: 1,
        borderColor: '#eee',
        borderRadius: moderateScale(30),
    },
    input: {
        flex: 1,
        fontSize: moderateScale(16),
        maxHeight: verticalScale(120),
        marginRight: horizontalScale(8),
    },
    sendButton: {
        width: horizontalScale(44),
        height: verticalScale(44),
        borderRadius: horizontalScale(22),
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendIcon: {
        width: horizontalScale(20),
        height: verticalScale(20),
        tintColor: '#FFFFFF',
    },
});