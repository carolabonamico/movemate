const sqlite3 = require('sqlite3').verbose();
const path = require('node:path');

const dbPath = path.join(__dirname, 'movemate.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      surname TEXT NOT NULL,
      avgScore REAL DEFAULT 0,
      streak INTEGER DEFAULT 0,
      lastCheckin TEXT
    )
  `);

  // Events table
  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT,
      description TEXT,
      date TEXT NOT NULL,
      location TEXT,
      latitude REAL,
      longitude REAL,
      organizerId INTEGER, 
      maxParticipants INTEGER,
      numParticipants INTEGER DEFAULT 0,
      FOREIGN KEY (organizerId) REFERENCES users (id)
    )
  `);

  // Participants table
  db.run(`
    CREATE TABLE IF NOT EXISTS participants (
      userId INTEGER,
      eventId INTEGER,
      joinStatus INTEGER DEFAULT 0, -- 0: No/Left, 1: Joined
      PRIMARY KEY (userId, eventId),
      FOREIGN KEY (userId) REFERENCES users (id),
      FOREIGN KEY (eventId) REFERENCES events (id)
    )
  `);

  // Checkins table
  db.run(`
    CREATE TABLE IF NOT EXISTS checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      mood TEXT,
      date TEXT,
      FOREIGN KEY (userId) REFERENCES users (id)
    )
  `);

  // Messages table
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      eventId INTEGER,
      userId INTEGER,
      userName TEXT, -- Opzionale: puoi tenerlo per evitare join costanti, o rimuoverlo e usare JOIN
      text TEXT,
      createdAt TEXT,
      FOREIGN KEY (eventId) REFERENCES events (id),
      FOREIGN KEY (userId) REFERENCES users (id)
    )
  `);

  // Reviews table
  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      eventId INTEGER,
      reviewerId INTEGER,
      organizerId INTEGER,
      rating REAL,
      FOREIGN KEY (eventId) REFERENCES events (id),
      FOREIGN KEY (reviewerId) REFERENCES users (id),
      FOREIGN KEY (organizerId) REFERENCES users (id)
    )
  `);

  console.log('Database initialized successfully.');
});

module.exports = db;