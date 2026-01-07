const { fakerIT: faker } = require('@faker-js/faker'); // Faker Italiano per i nomi
const db = require('./database'); 
const dayjs = require('dayjs');

// Helper Functions DB
const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function(err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) reject(err);
    else resolve(rows);
  });
});

// --- DATI COSTANTI ---

// Luoghi di Torino (Italiano)
const locations = [
  'Parco del Valentino', 
  'Piazza Castello', 
  'Murazzi del Po', 
  'Monte dei Cappuccini', 
  'Piazza San Carlo', 
  'Politecnico di Torino', 
  'Stadio Olimpico', 
  'Giardini Reali',
  'Piazza Vittorio Veneto',
  'Officine Grandi Riparazioni'
];

const eventTypes = ['Sports', 'Food & Drinks', 'Culture', 'Nature', 'Wellness', 'Games', 'Party', 'Leisure'];
const validMoods = ['HAPPY', 'NEUTRAL', 'SAD', 'STRESSED'];

// Titoli Eventi (Italiano)
const eventTitles = {
  'Sports': ['Partita di Calcetto', 'Torneo di Padel', 'Basket 3vs3', 'Yoga al parco', 'Corsa collettiva'],
  'Food & Drinks': ['Aperitivo ai Murazzi', 'Pizza Night', 'Sushi & Friends', 'Degustazione Vini', 'Brunch della Domenica'],
  'Culture': ['Visita al Museo Egizio', 'Mostra Cinema', 'Club del Libro', 'Teatro Carignano', 'Concerto Jazz'],
  'Nature': ['Trekking Collina', 'Picnic al Valentino', 'Gita a Superga', 'Clean-up Day', 'Osservazione Stelle'],
  'Wellness': ['Meditazione di Gruppo', 'Pilates al tramonto', 'Bagno di suoni', 'Mindfulness Walk', 'Terme Relax'],
  'Games': ['Serata Giochi da Tavolo', 'Torneo di Scacchi', 'Escape Room', 'Lan Party', 'Trivia Night'],
  'Party': ['Festa in Terrazza', 'Karaoke Night', 'Silent Disco', 'Compleanno a sorpresa', 'Techno Night'],
  'Leisure': ['Passeggiata in centro', 'Shopping Via Roma', 'Cinema all\'aperto', 'Workshop Ceramica', 'Fotografia Street']
};

// Messaggi chat (INGLESE)
const chatMessages = [
  "Hi everyone! What time are we meeting exactly?",
  "I'm bringing the drinks!",
  "Does anyone need a ride to the venue?",
  "Can't wait, this looks amazing!",
  "Running 10 mins late, sorry guys.",
  "Where did you guys park?",
  "Count me in!",
  "I'm bringing a friend if that's okay.",
  "Fingers crossed for good weather!",
  "Great idea organizing this event.",
  "I'm here, standing near the entrance.",
  "Is there any food nearby?",
  "Hey, is it too late to join?",
  "Does anyone have an extra ticket?"
];

// --- SEEDING FUNCTION ---

const seedDatabase = async () => {
  try {
    console.log('--- Starting Seeding (Torino + English Chat) ---');

    // 1. Cleanup
    await run("PRAGMA foreign_keys = OFF");
    const tables = ['reviews', 'messages', 'checkins', 'participants', 'events', 'users', 'sqlite_sequence'];
    for (const table of tables) {
      await run(`DELETE FROM ${table}`);
    }
    await run("PRAGMA foreign_keys = ON");

    // 2. Users
    const now = dayjs();
    const yesterday = now.subtract(1, 'day').toISOString();
    
    // Utente principale
    await run(
        'INSERT INTO users (username, name, surname, avgScore, streak, lastCheckin) VALUES (?, ?, ?, ?, ?, ?)', 
        ['Mattia', 'Mattia', 'Rossi', 0, 5, yesterday]
    );
    
    const fakeUsersData = [];
    for (let i = 0; i < 14; i++) { 
      // Faker genera nomi italiani grazie a fakerIT
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const username = faker.internet.username({ firstName, lastName }).replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
      const streak = faker.number.int({ min: 0, max: 12 });
      
      const lastCheckin = streak > 0 
        ? now.subtract(faker.number.int({min: 0, max: 1}), 'day').toISOString() 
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
    console.log(`${users.length} users created (Italian names).`);

    // 3. Events
    const eventsCount = 25;

    for (let i = 0; i < eventsCount; i++) {
      const type = faker.helpers.arrayElement(eventTypes);
      const title = faker.helpers.arrayElement(eventTitles[type]);
      const organizerId = faker.helpers.arrayElement(userIds);
      
      const isPast = Math.random() > 0.4; // 40% Futuri, 60% Passati
      
      const date = isPast 
        ? now.subtract(faker.number.int({ min: 1, max: 60 }), 'day').hour(18 + i%4).minute(0).toISOString()
        : now.add(faker.number.int({ min: 1, max: 30 }), 'day').hour(18 + i%4).minute(0).toISOString();

      // Coordinate Torino
      const lat = 45.0703 + faker.number.float({ min: -0.04, max: 0.04 });
      const lng = 7.6869 + faker.number.float({ min: -0.04, max: 0.04 });

      await run(`
        INSERT INTO events (title, description, type, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        title, 
        `Descrizione evento a Torino: ${title}.`, 
        type, 
        date, 
        faker.helpers.arrayElement(locations),
        lat, 
        lng,
        organizerId, 
        faker.number.int({ min: 5, max: 20 }), 
        0
      ]);
    }
    
    const events = await all('SELECT id, organizerId, title, date FROM events');
    console.log(`${events.length} events created in Torino.`);

    // 4. Participants, Messages, Reviews
    let totalParticipants = 0, totalMessages = 0, totalReviews = 0;

    for (const event of events) {
      const eventDate = dayjs(event.date);
      const potentialParticipants = userIds.filter(id => id !== event.organizerId);
      const participantsCount = faker.number.int({ min: 1, max: 8 });
      const selectedParticipants = faker.helpers.arrayElements(potentialParticipants, participantsCount);

      for (const userId of selectedParticipants) {
        // Join
        await run('INSERT INTO participants (userId, eventId, joinStatus) VALUES (?, ?, ?)', [userId, event.id, 1]);
        
        // Messages (English)
        if (Math.random() > 0.6) { 
            const currentUser = users.find(u => u.id === userId);
            const currentUserName = currentUser ? currentUser.username : 'Unknown';

            const msgCount = faker.number.int({ min: 1, max: 2 });
            for(let m=0; m<msgCount; m++) {
                
                // LOGICA DATE COERENTE
                // Calcoliamo una data di invio messaggio basata sulla data dell'evento
                let msgDate = eventDate.subtract(faker.number.int({min: 1, max: 120}), 'hour');

                // SE l'evento è nel futuro (es. tra 10 giorni), il messaggio non può essere scritto tra 9 giorni.
                // Deve essere scritto nel passato rispetto ad OGGI.
                if (msgDate.isAfter(now)) {
                    msgDate = now.subtract(faker.number.int({min: 1, max: 48}), 'hour');
                }

                // Seleziona frase in INGLESE
                const text = faker.helpers.arrayElement(chatMessages);

                await run('INSERT INTO messages (eventId, userId, userName, text, createdAt) VALUES (?, ?, ?, ?, ?)', [
                    event.id,
                    userId,
                    currentUserName,
                    text,
                    msgDate.toISOString()
                ]);
                totalMessages++;
            }
        }

        // Reviews (Solo per eventi passati)
        if (eventDate.isBefore(now)) {
             const rating = faker.number.float({ min: 3, max: 5, multipleOf: 0.5 });
             await run(`INSERT INTO reviews (eventId, reviewerId, organizerId, rating) VALUES (?, ?, ?, ?)`, 
                [event.id, userId, event.organizerId, rating]);
             totalReviews++;
        }
      }
      await run('UPDATE events SET numParticipants = ? WHERE id = ?', [selectedParticipants.length, event.id]);
      totalParticipants += selectedParticipants.length;
    }
    console.log(`${totalParticipants} participants, ${totalMessages} messages (English), ${totalReviews} reviews.`);

    // 5. Checkins
    for (let i = 0; i < 20; i++) {
      await run('INSERT INTO checkins (userId, mood, date) VALUES (?, ?, ?)', [
        faker.helpers.arrayElement(userIds), 
        faker.helpers.arrayElement(validMoods),
        now.subtract(faker.number.int({ min: 0, max: 10 }), 'day').toISOString()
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