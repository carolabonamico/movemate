const sqlite3 = require('sqlite3').verbose();
const path = require('node:path');

const dbPath = path.join(__dirname, 'movemate.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Events table
  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT,
      description TEXT,
      date TEXT,
      location TEXT,
      latitude REAL,
      longitude REAL,
      organizerId TEXT,
      maxParticipants INTEGER,
      num_participants INTEGER DEFAULT 0,
      reviewed INTEGER DEFAULT 0,
      reviewScore INTEGER DEFAULT -1
    )
  `);

  // Checkins table
  db.run(`
    CREATE TABLE IF NOT EXISTS checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId TEXT NOT NULL,
      mood TEXT,
      energy TEXT,
      date TEXT
    )
  `);

  // Messages table
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      eventId INTEGER,
      userId TEXT,
      userName TEXT,
      text TEXT,
      createdAt TEXT,
      FOREIGN KEY (eventId) REFERENCES events (id)
    )
  `);

  // Reviews table
  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      eventId INTEGER,
      reviewerId TEXT,
      rating REAL,
      comment TEXT,
      FOREIGN KEY (eventId) REFERENCES events (id)
    )
  `);

  console.log('Database initialized');
});

module.exports = db;