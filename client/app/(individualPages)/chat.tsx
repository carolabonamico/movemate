import { LinearGradient } from 'expo-linear-gradient';
// 1. Aggiungi Stack agli import
import { useLocalSearchParams, Stack } from 'expo-router';
import { useContext, useEffect, useRef, useState } from 'react';
import { 
    FlatList, 
    Image, 
    KeyboardAvoidingView, 
    Platform, 
    StyleSheet, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from '@react-navigation/elements';

import { LoadingScreen } from '@/assets/components/loadingScreen';
import webSocketService from '@/assets/components/webSocketService';
import { API_ENDPOINTS } from '@/assets/utils/apiConfig';
import { horizontalScale, moderateScale, verticalScale } from '@/assets/utils/dimensions';
import { UserContext } from '@/assets/utils/userContext';

type Message = {
    eventId: number;
    userId: number;
    userName: string;
    text: string;
    createdAt: string;
}

function MessageBubble({ item, mine} : { item: Message; mine: boolean }) {
    const time = new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const senderName = item.userName?.trim() || "Unknown User";
    const initial = senderName.charAt(0).toUpperCase();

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
                    <Text style={styles.senderName}>{senderName}</Text>
                    <Text style={styles.messageText}>{item.text}</Text>
                    <Text style={styles.timestamp}>{time}</Text>
                </View>
            )}
        </View>
    )
}

export default function ChatRoom() {
    const userContext = useContext(UserContext);
    const user = userContext?.user;
    const [isLoading, setIsLoading] = useState(true);
    const insets = useSafeAreaInsets();
    
    const headerHeight = useHeaderHeight();

    const params = useLocalSearchParams<{ eventID: string; eventTitle: string }>();
    const eventId = Number(params.eventID);
    const eventTitle = Array.isArray(params.eventTitle) ? params.eventTitle[0] : params.eventTitle;
    const listRef = useRef<FlatList<Message> | null >(null);

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');

    if (!user) {
        return <LoadingScreen text="Loading user..." />;
    }

    const sortedMessages = [...messages].sort((a, b) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    useEffect(() => {
        setTimeout(() => { 
            if(messages.length > 0) {
                listRef.current?.scrollToEnd({ animated: true });
            }
        }, 100);
    }, [messages]);

    useEffect(() => {
        if (!Number.isFinite(eventId)) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        fetch(API_ENDPOINTS.messages(eventId))
            .then(response => response.json())
            .then(data => {
                setMessages(data.map((msg: any) => ({
                    eventId: msg.eventId,
                    userId: msg.userId,
                    userName: msg.userName?.trim() || msg.username?.trim() || "Unknown User",
                    text: msg.text,
                    createdAt: msg.createdAt
                })));
                setIsLoading(false);
            })
            .catch(error => console.error('Error loading messages:', error));

        webSocketService.connect();
        
        const connectedCallback = () => {
            console.log('Connected, joining event:', eventId);
            webSocketService.joinEvent(eventId);
        };

        const messageCallback = (data: any) => {
            if (data.type === 'chat') {
                setMessages(prevMessages => [...prevMessages, {
                    eventId: data.eventId,
                    userId: data.userId,
                    userName: data.userName?.trim() || data.username?.trim() || "Unknown User",
                    text: data.text,
                    createdAt: data.createdAt
                }]);
            }
        };

        webSocketService.addCallback('connected', connectedCallback);
        webSocketService.addCallback('chat', messageCallback);
        
        // Se già connesso, fai join immediatamente
        setTimeout(() => webSocketService.joinEvent(eventId), 100);

        return () => {
            webSocketService.removeCallback('connected', connectedCallback);
            webSocketService.removeCallback('chat', messageCallback);
            webSocketService.disconnect();
        }

    }, [eventId]);

    const sendMessage = async () => {
        if (!user || !Number.isFinite(eventId) || !input.trim()) {
            return;
        }

        const userId = user.id;
        const userName = user.username?.trim() || user.name?.trim() || "You";
        const messageData = {
            eventId,
            userId,
            userName,
            text: input.trim(),
            createdAt: new Date().toISOString()
        };

        webSocketService.sendChatMessage(messageData.eventId, messageData.userId, messageData.userName, messageData.text);

        try {
            await fetch(API_ENDPOINTS.sendMessage, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(messageData),
            });
        } catch (error) {
            console.error('Error saving message:', error);
        }

        setInput('');
    };

    if (isLoading) {
        return <LoadingScreen text="Loading chat..." />;
    }

    return(
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F5F5' }} edges={['left', 'right']}>
            <Stack.Screen options={{ title: eventTitle || 'Chat' }} />

            <KeyboardAvoidingView
                style={styles.chatPageContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
            >
                <FlatList 
                    ref={listRef}
                    data={sortedMessages}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({ item }) => {
                        const mine = (!!user && item.userId === user.id) || (!!item.userName && !!user?.username && item.userName === user.username);
                        return <MessageBubble item={item} mine={mine} />;
                    }}
                    contentContainerStyle={styles.messageListContent} 
                    keyboardShouldPersistTaps="handled" 
                    style={styles.messageList}
                />

                <View style={styles.inputContainer}>        
                    <TextInput 
                        style={styles.input} 
                        value={input} 
                        onChangeText={setInput} 
                        placeholder="Type a message..." 
                        multiline 
                    />
                    <TouchableOpacity onPress={sendMessage} activeOpacity={0.8}>
                        <LinearGradient colors={["#d946ef", "#ec4899"]} style={styles.sendButton} >
                            <Image source={require('@/assets/images/send-icon.png')} style={styles.sendIcon} />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    chatPageContainer: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    messageListContent: {
        paddingVertical: verticalScale(12),
        paddingHorizontal: horizontalScale(16),
        paddingBottom: 20, 
    },
    messageList: {
        flex: 1,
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
    inputContainer: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: verticalScale(10),
        paddingHorizontal: horizontalScale(15),
        marginBottom: 0, 
        paddingBottom: Platform.OS === 'ios' ? 34 : 16,
        borderTopWidth: 1,
        borderColor: '#eeeeee',
    },
    input: {
        flex: 1,
        fontSize: moderateScale(16),
        maxHeight: verticalScale(100),
        marginRight: horizontalScale(10),
        backgroundColor: '#f0f0f0',
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingTop: 10,
        paddingBottom: 10,
    },
    sendButton: {
        width: horizontalScale(40),
        height: verticalScale(40),
        borderRadius: horizontalScale(20),
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendIcon: {
        width: horizontalScale(18),
        height: verticalScale(18),
    },
});