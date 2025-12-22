type Callback = (data: any ) => void;

class WebSocketService {
    private static instance: WebSocketService | null = null;
    private callbacks: Record<string, Callback[]> = {};
    private socketRef: WebSocket | null = null;
    private isConnected: boolean = false;
    private reconnectAttempts: number = 0;
    private maxReconnectAttempts: number = 5;

    static getInstance(): WebSocketService {
        if (!WebSocketService.instance) {
            WebSocketService.instance = new WebSocketService();
        }
        return WebSocketService.instance;
    }

    connect(): void {
        if (this.socketRef) {
            return;
        }

        this.socketRef = new WebSocket('ws://192.168.56.1:8080');

        this.socketRef.onopen = () => {
            console.log('WebSocket connected');
            this.isConnected = true;
            this.reconnectAttempts = 0;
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

    sendMessage(data: any): boolean {
        if (this.socketRef && this.isConnected) {
            this.socketRef.send(JSON.stringify(data));
            return true;
        }
        return false;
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
}

export default WebSocketService.getInstance();
