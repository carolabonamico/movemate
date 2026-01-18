const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
require('dotenv').config();
require('module-alias/register');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;
const WS_PORT = 8080;

app.use(cors());
app.use(express.json());

// Initialize database
require('./database');

// --- ROUTES IMPORTS ---
const eventsRouter = require('./routes/events');
const checkinsRouter = require('./routes/checkins');
const messagesRouter = require('./routes/messages');
const reviewsRouter = require('./routes/reviews');
const usersRouter = require('./routes/users'); // <--- 1. NUOVO IMPORT

// --- API ENDPOINTS ---
app.use('/api/events', eventsRouter);
app.use('/api/checkin', checkinsRouter);
app.use('/api/chat', messagesRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/users', usersRouter); // <--- 2. NUOVO ENDPOINT

// Error handling for invalid JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  next(err);
});

// Generic error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).send('Welcome to MoveMate API');
});

// WebSocket server for real-time chat
const wss = new WebSocket.Server({ port: WS_PORT });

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
                const eventId = data.eventId;
                console.log(`Broadcasting chat message to event ${eventId}`);
                if (rooms[eventId]) {
                    console.log(`Room has ${rooms[eventId].length} clients`);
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
                } else {
                    console.log(`No room found for event ${eventId}`);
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

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket server running on ws://localhost:${WS_PORT}`);
});

module.exports = server;