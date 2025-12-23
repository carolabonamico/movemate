const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

// Store clients by eventId
const rooms = {};

wss.on('connection', function connection(ws, req) {
    console.log('New WebSocket connection');

    ws.on('message', function incoming(message) {
        try {
            const data = JSON.parse(message);
            console.log('Received message:', data);

            if (data.type === 'join') {
                // Join a room for the event
                const eventId = data.eventId;
                if (!rooms[eventId]) {
                    rooms[eventId] = [];
                }
                rooms[eventId].push(ws);
                ws.eventId = eventId;
                console.log(`Client joined room for event ${eventId}`);
                ws.send(JSON.stringify({ type: 'joined', eventId }));

            } else if (data.type === 'chat') {
                // Broadcast chat message to all in the room
                const eventId = ws.eventId;
                if (rooms[eventId]) {
                    rooms[eventId].forEach(client => {
                        if (client.readyState === WebSocket.OPEN) {
                            client.send(JSON.stringify({
                                type: 'chat',
                                eventId: data.eventId,
                                userId: data.userId,
                                userName: data.userName,
                                text: data.text,
                                createdAt: data.createdAt
                            }));
                        }
                    });
                }
            }
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    });

    ws.on('close', () => {
        // Remove from room
        const eventId = ws.eventId;
        if (eventId && rooms[eventId]) {
            rooms[eventId] = rooms[eventId].filter(client => client !== ws);
            if (rooms[eventId].length === 0) {
                delete rooms[eventId];
            }
        }
        console.log('WebSocket connection closed');
    });

    ws.send(JSON.stringify({ type: 'welcome', content: 'Welcome to MoveMate chat!' }));
});

console.log('WebSocket server running on ws://localhost:8080');