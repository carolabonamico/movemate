import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useContext, useEffect, useRef, useState } from 'react';
import { FlatList, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import webSocketService from '../../assets/components/webSocketService';
import { horizontalScale, moderateScale, verticalScale } from '../../assets/utils/dimensions';
import { UserContext } from '../_layout';

type Message = {
    content: string;
    timestamp: string;
    sender: string;
    sender_icon: string;
}

function MessageBubble({ item, mine} : { item: Message; mine: boolean }) {
    const time = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const initial = item.sender.charAt(0).toUpperCase();

    return (
        <View style={[styles.messageRow, mine ? styles.rightAlign : styles.leftAlign]}>
            {!mine && (
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initial}</Text>
                </View>
            )}
            
            {mine ? (
                <LinearGradient colors={["#8b5cf6", "#d946ef"]} style={[styles.bubble, styles.mineBubble]}>
                    <Text style={styles.messageText}>{item.content}</Text>
                    <Text style={styles.timestamp}>{time}</Text>
                </LinearGradient>
            ) : (
                <View style={[styles.bubble, styles.otherBubble]}>
                    <Text style={styles.senderName}>{item.sender}</Text>
                    <Text style={styles.messageText}>{item.content}</Text>
                    <Text style={styles.timestamp}>{time}</Text>
                </View>
            )}
        </View>
    )

}

export default function ChatRoom() {
    const user = useContext(UserContext);

    const router = useRouter();

    const params = useLocalSearchParams<{ eventID: string; eventTitle: string }>();

    const listRef = useRef<FlatList<Message> | null >(null);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    const [messages, setMessages] = useState<Message[]>([
        {
            content: 'Welcome to the chat!',
            timestamp: new Date().toISOString(),
            sender: 'Mirko',
            sender_icon: '',
        },
        {
            content: 'Hello everyone!',
            timestamp: new Date().toISOString(),
            sender: 'Anna',
            sender_icon: '',
        },
        {
            content: 'Hi!',
            timestamp: new Date().toISOString(),
            sender: 'Mattia',
            sender_icon: '',
        }
    ]);
    const [input, setInput] = useState('');

    useEffect(() => {
        setTimeout(() => { listRef.current?.scrollToOffset({ offset: 0, animated: true }); }, 50);
    }, [messages]);

    useEffect(() => {
        webSocketService.connect();

        const messageCallback = (data: any) => {
            setMessages(prevMessages => [...prevMessages, data]);
        };

        webSocketService.addCallback('message', messageCallback);

        return () => {
            webSocketService.removeCallback('message', messageCallback);
            webSocketService.disconnect();
        }

    }, []);

    const sendMessage = () => {
        if (input.trim()) {
            const message = {
                type: "message",
                content: input,
                timestamp: new Date().toISOString(),
                sender: user,
            };
            webSocketService.sendMessage(message);
            setMessages(prevMessages => [...prevMessages, { content: input, timestamp: message.timestamp, sender: user, sender_icon: '' }]);
            setInput('');
        }
    };

    return(
        <KeyboardAvoidingView style={styles.chatPageContainer} behavior={Platform.OS === 'ios' ? 'padding' : "height"} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
            <Text style={styles.chatPageTitle}>{params.eventTitle} Chat</Text>
            <FlatList data={messages} keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => <MessageBubble item={item} mine={item.sender === user} />}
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
        fontFamily: "Montserrat",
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