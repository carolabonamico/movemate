const { faker } = require('@faker-js/faker');
const db = require('./database');
const dayjs = require('dayjs');

const seedDatabase = () => {
  db.serialize(() => {
    console.log('--- Inizio Seeding ---');

    // Pulizia tabelle
    db.run('DELETE FROM reviews');
    db.run('DELETE FROM messages');
    db.run('DELETE FROM checkins');
    db.run('DELETE FROM participants');
    db.run('DELETE FROM events');
    db.run('DELETE FROM users');
    db.run("DELETE FROM sqlite_sequence");

    console.log('Tabelle pulite.');

    // Creazione Utenti
    const usersCount = 10;
    const userStmt = db.prepare('INSERT INTO users (username) VALUES (?)');
    
    for (let i = 0; i < usersCount; i++) {
      userStmt.run(faker.internet.username());
    }
    userStmt.finalize();
    console.log(`${usersCount} utenti inseriti.`);

    // Recupero ID Utenti per usarli nelle relazioni
    db.all('SELECT id FROM users', (err, users) => {
      if (err) {
        console.error('Errore recupero utenti:', err);
        return;
      }

      const userIds = users.map(u => u.id);
      
      if (userIds.length === 0) {
        console.error('Nessun utente creato, impossibile creare eventi.');
        return;
      }

      // Creazione Eventi
      const eventsCount = 20;
      const eventStmt = db.prepare(`
        INSERT INTO events (title, description, type, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (let i = 0; i < eventsCount; i++) {
        // Scegli un ID organizzatore casuale dalla lista degli utenti reali
        const randomOrganizerId = faker.helpers.arrayElement(userIds);

        eventStmt.run(
          faker.lorem.words(3),                 // title
          faker.lorem.sentences(2),             // description
          faker.helpers.arrayElement(['nature', 'leisure', 'culture', 'sports', 'food']),
          dayjs().add(faker.number.int({ min: 1, max: 30 }), 'day').toISOString(), // date
          faker.location.streetAddress(),       // location (corretto da locationName)
          faker.location.latitude(),            // latitude
          faker.location.longitude(),           // longitude
          randomOrganizerId,                    // organizerId (ORA È UN INTEGER VALIDO)
          faker.number.int({ min: 5, max: 20 }), // maxParticipants
          0                                     // numParticipants (iniziale)
        );
      }
      eventStmt.finalize();
      console.log(`${eventsCount} eventi inseriti.`);

      // Creazione Checkins
      const checkinStmt = db.prepare('INSERT INTO checkins (userId, mood, date) VALUES (?, ?, ?)');
      for (let i = 0; i < 15; i++) {
        checkinStmt.run(
          faker.helpers.arrayElement(userIds),
          faker.helpers.arrayElement(['SAD', 'HAPPY', 'TIRED', 'INSPIRED', 'NEUTRAL']),
          dayjs().subtract(faker.number.int({ min: 0, max: 7 }), 'day').toISOString()
        );
      }
      checkinStmt.finalize();
      console.log('Checkins inseriti.');
      
      console.log('--- Database popolato con successo ---');
    });
  });
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;