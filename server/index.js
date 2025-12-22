const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();
require('module-alias/register');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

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
  res.json({
    message: 'Welcome to MoveMate API',
    endpoints: [
      'GET /api/events',
      'POST /api/events',
      'POST /api/checkin',
      'GET /api/chat/:eventId',
      'POST /api/chat',
      'POST /api/reviews',
      'POST /api/users' // <--- Aggiunto alla documentazione
    ]
  });
});

// Socket.io for real-time chat
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_event', (eventId) => {
    socket.join(`event_${eventId}`);
    console.log(`User ${socket.id} joined event ${eventId}`);
  });

  socket.on('send_message', (messageData) => {
    // Nota: Assicurati che eventId e userId siano numeri se il DB li richiede come INTEGER
    const { eventId, userId, userName, text } = messageData;
    const message = {
      eventId, // Assicurati sia int
      userId,  // Assicurati sia int
      userName,
      text,
      createdAt: new Date().toISOString()
    };

    // Save to database
    const messagesService = require('./services/messagesService');
    messagesService.createMessage(message).then(() => {
      // Broadcast to room
      io.to(`event_${eventId}`).emit('receive_message', message);
    }).catch(err => console.error('Error saving message:', err));
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});