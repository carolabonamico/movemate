import { WS_URL } from '../utils/apiConfig';

type Callback = (data: any ) => void;

class WebSocketService {
    private static instance: WebSocketService | null = null;
    private callbacks: Record<string, Callback[]> = {};
    private socketRef: WebSocket | null = null;
    private isConnected: boolean = false;
    private reconnectAttempts: number = 0;
    readonly maxReconnectAttempts: number = 5;

    static getInstance(): WebSocketService {
        WebSocketService.instance ??= new WebSocketService();
        return WebSocketService.instance;
    }

    connect(): void {
        if (this.socketRef && this.isConnected) {
            // Già connesso, notifica subito
            this.executeCallback('connected', { type: 'connected' });
            return;
        }

        if (this.socketRef) {
            // Connessione in corso
            return;
        }

        this.socketRef = new WebSocket(WS_URL);

        this.socketRef.onopen = () => {
            console.log('WebSocket connected');
            this.isConnected = true;
            this.reconnectAttempts = 0;
            this.executeCallback('connected', { type: 'connected' });
        };

        this.socketRef.onmessage = (m: MessageEvent) => {
            const data = JSON.parse(m.data);
            this.executeCallback(data.type, data);
        };

        this.socketRef.onerror = (e: Event) => {
            console.error('WebSocket error', e);
            this.executeCallback('error', e);
        };

        this.socketRef.onclose = (e: CloseEvent) => {
            console.log('WebSocket closed', e.code, e.reason);
            this.isConnected = false;
            this.socketRef = null;
            
            if (this.reconnectAttempts < this.maxReconnectAttempts) {
                const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 30000);
                setTimeout(() => {
                    this.reconnectAttempts++;
                    this.connect();
                }, delay);
            }
        };
    }

    disconnect(): void {
        if (this.socketRef) {
            this.socketRef.close();
            this.socketRef = null;
            this.isConnected = false;
        }
    }

    joinEvent(eventId: number): void {
        this.send({ type: 'join', eventId });
    }

    sendChatMessage(eventId: number, userId: number, userName: string, text: string): void {
        const message = {
            type: 'chat',
            eventId,
            userId,
            userName,
            text,
            createdAt: new Date().toISOString()
        };
        this.send(message);
    }

    addCallback(messageType: string, callback: Callback): void {
        if (!this.callbacks[messageType]) {
            this.callbacks[messageType] = [];
        }
        this.callbacks[messageType].push(callback);
    }

    removeCallback(messageType: string, callback: Callback): void {
        if (this.callbacks[messageType]) {
            this.callbacks[messageType] = this.callbacks[messageType].filter(cb => cb !== callback);
        }
    }

    private executeCallback(messageType: string, data: any): void {
        if (this.callbacks[messageType]) {
            this.callbacks[messageType].forEach(callback => callback(data));
        }
    }

    private send(message: any): void {
        if (this.socketRef && this.isConnected) {
            this.socketRef.send(JSON.stringify(message));
        } else {
            console.warn('WebSocket not connected. Message not sent:', message);
        }
    }
}

export default WebSocketService.getInstance();
