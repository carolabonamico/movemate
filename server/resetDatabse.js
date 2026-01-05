const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const dbPath = path.join(__dirname, 'movemate.db');
const db = new sqlite3.Database(dbPath);

const sql = `
PRAGMA foreign_keys = OFF;
DELETE FROM participants;
DELETE FROM messages;
DELETE FROM reviews;
DELETE FROM checkins;
DELETE FROM events;
DELETE FROM users;
DELETE FROM sqlite_sequence;
PRAGMA foreign_keys = ON;
VACUUM;
`;

db.exec(sql, (err) => {
    if (err) {
        console.error('Error resetting database:', err);
        process.exit(1);
    }
    console.log('Database reset complete. All rows removed and sequences reset.');
    db.close();
});