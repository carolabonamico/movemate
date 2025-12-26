const { faker } = require('@faker-js/faker');
const db = require('./database'); 
const dayjs = require('dayjs');

const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function(err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, result) => {
    if (err) reject(err);
    else resolve(result);
  });
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) reject(err);
    else resolve(rows);
  });
});

// Constant Data
const eventTypes = ['Sports', 'Food & Drinks', 'Culture', 'Nature', 'Wellness', 'Games', 'Party', 'Leisure'];
const locations = ['Parco Sempione', 'Piazza Duomo', 'Navigli', 'Stazione Centrale', 'Giardini Pubblici', 'Via Roma 10', 'Palazzetto dello Sport'];
const validMoods = ['HAPPY', 'NEUTRAL', 'SAD', 'STRESSED'];

const eventTitles = {
  'Sports': ['Partita di Calcetto', 'Torneo di Padel', 'Basket 3vs3', 'Yoga al parco', 'Corsa collettiva'],
  'Food & Drinks': ['Aperitivo ai Navigli', 'Pizza Night', 'Sushi & Friends', 'Degustazione Vini', 'Brunch della Domenica'],
  'Culture': ['Visita al Museo', 'Mostra Fotografica', 'Club del Libro', 'Teatro all\'aperto', 'Concerto Jazz'],
  'Nature': ['Trekking Urbano', 'Picnic al Parco', 'Gita al Lago', 'Clean-up Day', 'Osservazione Stelle'],
  'Wellness': ['Meditazione di Gruppo', 'Pilates al tramonto', 'Bagno di suoni', 'Mindfulness Walk', 'Terme Relax'],
  'Games': ['Serata Giochi da Tavolo', 'Torneo di Scacchi', 'Escape Room', 'Lan Party', 'Trivia Night'],
  'Party': ['Festa in Terrazza', 'Karaoke Night', 'Silent Disco', 'Compleanno a sorpresa', 'Techno Night'],
  'Leisure': ['Passeggiata col cane', 'Shopping Tour', 'Cinema all\'aperto', 'Workshop Ceramica', 'Fotografia Street']
};

const seedDatabase = async () => {
  try {
    console.log('--- Starting Seeding ---');

    // 1. Cleanup
    await run("PRAGMA foreign_keys = OFF");
    const tables = ['reviews', 'messages', 'checkins', 'participants', 'events', 'users', 'sqlite_sequence'];
    for (const table of tables) {
      await run(`DELETE FROM ${table}`);
    }
    await run("PRAGMA foreign_keys = ON");

    // 2. Users
    const yesterday = dayjs().subtract(1, 'day').toISOString();
    await run(
        'INSERT INTO users (username, name, surname, avgScore, streak, lastCheckin) VALUES (?, ?, ?, ?, ?, ?)', 
        ['Mattia', 'Mattia', 'Rossi', 0, 5, yesterday]
    );
    
    const fakeUsersData = [];
    for (let i = 0; i < 14; i++) { 
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const username = faker.internet.username({ firstName, lastName }).replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
      const streak = faker.number.int({ min: 0, max: 12 });
      const lastCheckin = streak > 0 
        ? dayjs().subtract(faker.number.int({min: 0, max: 1}), 'day').toISOString() 
        : null;

      fakeUsersData.push([username, firstName, lastName, 0, streak, lastCheckin]);
    }
    
    for (const user of fakeUsersData) {
      await run(
        'INSERT INTO users (username, name, surname, avgScore, streak, lastCheckin) VALUES (?, ?, ?, ?, ?, ?)', 
        user
      );
    }
    
    const users = await all('SELECT id, username FROM users');
    const userIds = users.map(u => u.id);
    console.log(`${users.length} users created (with streaks).`);

    // 3. Events
    const eventsCount = 25;
    for (let i = 0; i < eventsCount; i++) {
      const type = faker.helpers.arrayElement(eventTypes);
      const title = faker.helpers.arrayElement(eventTitles[type]);
      const organizerId = faker.helpers.arrayElement(userIds);
      const isPast = Math.random() > 0.7; 
      const date = isPast 
        ? dayjs().subtract(faker.number.int({ min: 1, max: 60 }), 'day').toISOString()
        : dayjs().add(faker.number.int({ min: 1, max: 30 }), 'day').hour(18 + i%4).minute(0).second(0).toISOString();

      await run(`
        INSERT INTO events (title, description, type, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        title, `Descrizione fantastica per ${title}.`, type, date, faker.helpers.arrayElement(locations),
        45.4642 + faker.number.float({ min: -0.05, max: 0.05 }), 9.1900 + faker.number.float({ min: -0.05, max: 0.05 }),
        organizerId, faker.number.int({ min: 5, max: 20 }), 0
      ]);
    }
    const events = await all('SELECT id, organizerId, title, date FROM events');
    console.log(`${events.length} events created.`);

    // 4. Logic for Participants, Messages, Reviews
    let totalParticipants = 0, totalMessages = 0, totalReviews = 0;

    for (const event of events) {
      const potentialParticipants = userIds.filter(id => id !== event.organizerId);
      const participantsCount = faker.number.int({ min: 1, max: 8 });
      const selectedParticipants = faker.helpers.arrayElements(potentialParticipants, participantsCount);

      for (const userId of selectedParticipants) {
        // Join
        await run('INSERT INTO participants (userId, eventId, joinStatus) VALUES (?, ?, ?)', [userId, event.id, 1]);
        
        // Messages
        if (Math.random() > 0.3) { 
            const currentUser = users.find(u => u.id === userId);
            const currentUserName = currentUser ? currentUser.username : 'Unknown';

            const msgCount = faker.number.int({ min: 1, max: 3 });
            for(let m=0; m<msgCount; m++) {
                await run('INSERT INTO messages (eventId, userId, userName, text, createdAt) VALUES (?, ?, ?, ?, ?)', [
                    event.id,
                    userId,
                    currentUserName,
                    faker.lorem.sentence(),
                    dayjs(event.date).subtract(faker.number.int({min: 1, max: 5}), 'hour').toISOString()
                ]);
                totalMessages++;
            }
        }

        // Reviews
        if (dayjs(event.date).isBefore(dayjs())) {
             const rating = faker.number.float({ min: 3, max: 5, multipleOf: 0.5 });
             await run(`INSERT INTO reviews (eventId, reviewerId, organizerId, rating) VALUES (?, ?, ?, ?)`, 
                [event.id, userId, event.organizerId, rating]);
             totalReviews++;
        }
      }
      await run('UPDATE events SET numParticipants = ? WHERE id = ?', [selectedParticipants.length, event.id]);
      totalParticipants += selectedParticipants.length;
    }
    console.log(`${totalParticipants} participants, ${totalMessages} messages, ${totalReviews} reviews.`);

    // 5. Checkins
    for (let i = 0; i < 20; i++) {
      await run('INSERT INTO checkins (userId, mood, date) VALUES (?, ?, ?)', [
        faker.helpers.arrayElement(userIds), faker.helpers.arrayElement(validMoods),
        dayjs().subtract(faker.number.int({ min: 0, max: 10 }), 'day').toISOString()
      ]);
    }

    // 6. Update AvgScore
    await run(`UPDATE users SET avgScore = COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE reviews.organizerId = users.id), 0)`);
    
    console.log('Database ready!');
  } catch (error) {
    console.error('Error:', error);
  }
};

if (require.main === module) { seedDatabase(); }
module.exports = seedDatabase;