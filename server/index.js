const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const events = require('./data/events');

// Endpoint to get events
app.get('/api/events', (req, res) => {
  res.json(events);
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to MoveMate API', endpoints: ['/api/events'] });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});