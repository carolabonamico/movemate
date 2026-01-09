const { fakerIT: faker } = require('@faker-js/faker');
const db = require('./database'); 
const dayjs = require('dayjs');

// --- 1. HELPER DB ---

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

// --- 2. DATI E LOGICA ---

const locationMap = {
  'Sports': ['Parco del Valentino', 'Stadio Olimpico Grande Torino', 'Centro Sportivo Robilant', 'Parco della Pellerina'],
  'Food & Drinks': ['Murazzi del Po', 'Quadrilatero Romano', 'San Salvario', 'Mercato Centrale', 'Eataly Lingotto'],
  'Culture': ['Museo Egizio', 'Mole Antonelliana', 'Teatro Regio', 'GAM - Galleria Arte Moderna', 'Palazzo Madama'],
  'Nature': ['Monte dei Cappuccini', 'Parco della Mandria', 'Basilica di Superga', 'Parco del Valentino', 'Lungo Po'],
  'Wellness': ['QC Termetorino', 'Parco del Valentino', 'Giardini Reali', 'Studio Yoga Centro'],
  'Games': ['Jolly Joker Game Cafè', 'Centro Commerciale Lingotto', 'Escape Room Torino', 'Parco Dora'],
  'Party': ['Murazzi del Po', 'Discoteca Pick-Up', 'Hiroshima Mon Amour', 'Bunker', 'Centralino Club'],
  'Leisure': ['Via Roma', 'Piazza Castello', 'Piazza San Carlo', 'Lingotto Fiere', 'Officine Grandi Riparazioni']
};

const eventTypes = Object.keys(locationMap);
const validMoods = ['HAPPY', 'NEUTRAL', 'SAD', 'STRESSED'];

const eventTitles = {
  'Sports': ['Partita di Calcetto', 'Torneo di Padel', 'Basket 3vs3', 'Yoga al parco', 'Running di gruppo'],
  'Food & Drinks': ['Aperitivo ai Murazzi', 'Pizza e Birra', 'Sushi All You Can Eat', 'Degustazione Vini', 'Brunch Domenicale'],
  'Culture': ['Visita Museo Egizio', 'Maratona Cinema', 'Club del Libro', 'Spettacolo Teatrale', 'Mostra Fotografica'],
  'Nature': ['Trekking Collina', 'Picnic al Valentino', 'Gita a Superga', 'Clean-up del Parco', 'Tramonto al Monte'],
  'Wellness': ['Meditazione', 'Pilates al tramonto', 'Bagno di suoni', 'Mindfulness Walk', 'Relax alle Terme'],
  'Games': ['Serata Giochi da Tavolo', 'Torneo Scacchi', 'Escape Room', 'Lan Party', 'Trivia Quiz'],
  'Party': ['Festa in Terrazza', 'Karaoke Trash', 'Silent Disco', 'Techno Night', 'Compleanno a sorpresa'],
  'Leisure': ['Shopping in Centro', 'Passeggiata Storica', 'Cinema all\'aperto', 'Corso Ceramica', 'Giro Fotografico']
};

const contextMessages = {
  'Sports': ["Do we need to bring our own equipment?", "I'll bring the ball.", "Is there a shower at the venue?", "Let's meet 15 mins early to warm up.", "Game on!"],
  'Food & Drinks': ["Is there a vegan option?", "I'm starving!", "Table is booked under Mattia.", "Let's split the bill.", "Anyone up for a drink after?"],
  'Party': ["What's the dress code?", "I'm bringing some beers.", "Is there an entry fee?", "Send me the location pin please.", "Let's get this party started!"],
  'Culture': ["Did you buy the tickets online?", "Meeting point at the entrance?", "I've heard great reviews about this.", "Shhh, the show is starting!", "Do we need a guide?"],
  'General': ["Hi everyone! Looking forward to this.", "Running 5 mins late!", "Where exactly are we meeting?", "Can I bring a friend?", "See you soon!"]
};

const getRealisticHour = (type) => {
  switch (type) {
    case 'Food & Drinks': return faker.helpers.arrayElement([12, 13, 19, 20, 21]);
    case 'Party': return faker.number.int({ min: 21, max: 23 });
    case 'Sports': return faker.number.int({ min: 9, max: 19 });
    case 'Culture': return faker.number.int({ min: 10, max: 18 });
    case 'Nature': return faker.number.int({ min: 8, max: 16 });
    case 'Leisure': return faker.number.int({ min: 10, max: 18 });
    default: return faker.number.int({ min: 10, max: 20 });
  }
};

// --- 3. SEEDING FUNCTION ---

const seedDatabase = async () => {
  try {
    console.log('--- Starting Realistic Seeding (Torino) ---');

    await run("PRAGMA foreign_keys = OFF");
    const tables = ['reviews', 'messages', 'checkins', 'participants', 'events', 'users', 'sqlite_sequence'];
    for (const table of tables) {
      await run(`DELETE FROM ${table}`);
    }
    await run("PRAGMA foreign_keys = ON");

    const now = dayjs();

    // 2. Users - IMPOSTIAMO IL CHECK-IN DI MATTIA A IERI (così vedi il bottone Check-in)
    await run(
        'INSERT INTO users (username, name, surname, avgScore, streak, lastCheckin) VALUES (?, ?, ?, ?, ?, ?)', 
        ['Mattia', 'Mattia', 'Rossi', 4.8, 15, now.subtract(1, 'day').toISOString()] // <--- IERI
    );
    
    const fakeUsersData = [];
    for (let i = 0; i < 14; i++) { 
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const username = faker.internet.username({ firstName, lastName }).replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
      const streak = Math.random() > 0.7 ? faker.number.int({ min: 2, max: 20 }) : 0;
      const lastCheckin = streak > 0 ? now.subtract(faker.number.int({min: 0, max: 24}), 'hour').toISOString() : null;

      fakeUsersData.push([username, firstName, lastName, 0, streak, lastCheckin]);
    }
    
    for (const user of fakeUsersData) {
      await run('INSERT INTO users (username, name, surname, avgScore, streak, lastCheckin) VALUES (?, ?, ?, ?, ?, ?)', user);
    }
    
    const users = await all('SELECT id, username FROM users');
    const userIds = users.map(u => u.id);
    
    // Trova l'ID di Mattia per le logiche successive
    const mattiaUser = users.find(u => u.username === 'Mattia');
    const mattiaId = mattiaUser ? mattiaUser.id : userIds[0];

    // FLAG per garantire almeno un evento senza review
    let unreviewedEventCreated = false;

    console.log(`${users.length} users created.`);

    // 3. Events
    const eventsCount = 30;

    for (let i = 0; i < eventsCount; i++) {
      const type = faker.helpers.arrayElement(eventTypes);
      const title = faker.helpers.arrayElement(eventTitles[type]);
      const organizerId = faker.helpers.arrayElement(userIds);
      const location = faker.helpers.arrayElement(locationMap[type]);

      const isPast = Math.random() > 0.4; 
      
      let eventDate = isPast 
        ? now.subtract(faker.number.int({ min: 1, max: 60 }), 'day')
        : now.add(faker.number.int({ min: 1, max: 30 }), 'day');
      
      eventDate = eventDate.hour(getRealisticHour(type)).minute(faker.helpers.arrayElement([0, 15, 30, 45])).second(0);

      const lat = 45.0703 + faker.number.float({ min: -0.03, max: 0.03 });
      const lng = 7.6869 + faker.number.float({ min: -0.03, max: 0.03 });

      await run(`
        INSERT INTO events (title, description, type, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        title, 
        `Unisciti a noi per ${title} presso ${location}! Sarà divertente.`, 
        type, 
        eventDate.toISOString(), 
        location,
        lat, 
        lng,
        organizerId, 
        faker.number.int({ min: 4, max: 15 }),
        0
      ]);
    }
    
    const events = await all('SELECT id, organizerId, title, date, type, maxParticipants FROM events');
    console.log(`${events.length} realistic events created.`);

    // 4. Participants & Interactions
    let totalParticipants = 0, totalMessages = 0, totalReviews = 0;

    for (const event of events) {
      const eventDate = dayjs(event.date);
      const potentialParticipants = userIds.filter(id => id !== event.organizerId);
      
      const absoluteMax = Math.min(event.maxParticipants, potentialParticipants.length);
      const participantsCount = faker.number.int({ min: 1, max: absoluteMax });
      const selectedParticipants = faker.helpers.arrayElements(potentialParticipants, participantsCount);

      // --- LOGICA AGGIUNTA: FORZARE UN EVENTO SENZA REVIEW PER MATTIA ---
      let skipReviewForMattia = false;

      // Se l'evento è passato, Mattia non è l'organizzatore, e non abbiamo ancora creato il caso speciale
      if (eventDate.isBefore(now) && !unreviewedEventCreated && event.organizerId !== mattiaId) {
          // Se Mattia non è già nella lista dei partecipanti casuali, aggiungiamolo a forza
          if (!selectedParticipants.includes(mattiaId)) {
              selectedParticipants.push(mattiaId);
          }
          // Segnaliamo di saltare la review per lui in questo evento
          skipReviewForMattia = true;
          unreviewedEventCreated = true; 
          console.log(`   -> Created UNREVIEWED past event for Mattia: "${event.title}"`);
      }
      // -------------------------------------------------------------

      for (const userId of selectedParticipants) {
        await run('INSERT INTO participants (userId, eventId, joinStatus) VALUES (?, ?, ?)', [userId, event.id, 1]);
        
        // Chat
        if (Math.random() > 0.5) { 
            const currentUser = users.find(u => u.id === userId);
            const msgCount = faker.number.int({ min: 1, max: 3 });
            
            for(let m=0; m<msgCount; m++) {
                const specificMessages = contextMessages[event.type] || contextMessages['General'];
                const pool = Math.random() > 0.3 ? specificMessages : contextMessages['General'];
                const text = faker.helpers.arrayElement(pool);

                let msgDate = eventDate.subtract(faker.number.int({min: 1, max: 120}), 'hour');
                if (msgDate.isAfter(now)) {
                    msgDate = now.subtract(faker.number.int({min: 1, max: 48}), 'hour');
                }

                await run('INSERT INTO messages (eventId, userId, userName, text, createdAt) VALUES (?, ?, ?, ?, ?)', [
                    event.id,
                    userId,
                    currentUser.username,
                    text,
                    msgDate.toISOString()
                ]);
                totalMessages++;
            }
        }

        // Reviews
        if (eventDate.isBefore(now)) {
             // --- MODIFICA QUI: Saltiamo se è il caso speciale ---
             if (userId === mattiaId && skipReviewForMattia) {
                 continue; // Niente insert nella tabella reviews
             }
             // --------------------------------------------------

             let baseRating = (event.organizerId % 2 === 0) ? 4.0 : 3.0;
             let rating = baseRating + faker.number.float({ min: -0.5, max: 1.0 });
             rating = Math.min(5, Math.max(1, Math.round(rating * 2) / 2));

             await run(`INSERT INTO reviews (eventId, reviewerId, organizerId, rating) VALUES (?, ?, ?, ?)`, 
                [event.id, userId, event.organizerId, rating]);
             totalReviews++;
        }
      }
      
      await run('UPDATE events SET numParticipants = ? WHERE id = ?', [selectedParticipants.length, event.id]);
      totalParticipants += selectedParticipants.length;
    }
    console.log(`Stats: ${totalParticipants} participants, ${totalMessages} messages, ${totalReviews} reviews.`);

    // 5. Checkins
    for (let i = 0; i < 30; i++) {
      const checkinDate = now.subtract(faker.number.int({ min: 1, max: 10 }), 'day')
                             .hour(faker.number.int({min: 8, max: 22})).minute(0);
      
      await run('INSERT INTO checkins (userId, mood, date) VALUES (?, ?, ?)', [
        faker.helpers.arrayElement(userIds), 
        faker.helpers.arrayElement(validMoods),
        checkinDate.toISOString()
      ]);
    }

    // 6. Update AvgScore
    await run(`UPDATE users SET avgScore = COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE reviews.organizerId = users.id), 0)`);
    
    console.log('Database seeded successfully with HIGH realism!');
  } catch (error) {
    console.error('Error:', error);
  }
};

if (require.main === module) { seedDatabase(); }
module.exports = seedDatabase;