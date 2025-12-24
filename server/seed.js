const { faker } = require('@faker-js/faker');
const db = require('./database');
const dayjs = require('dayjs');

const seedDatabase = () => {
  db.serialize(() => {
    console.log('--- Inizio Seeding ---');

    // Table Cleanup
    db.run('DELETE FROM reviews');
    db.run('DELETE FROM messages');
    db.run('DELETE FROM checkins');
    db.run('DELETE FROM participants');
    db.run('DELETE FROM events');
    db.run('DELETE FROM users');
    db.run("DELETE FROM sqlite_sequence");

    console.log('Tabelle pulite.');

    const mattiaStmt = db.prepare('INSERT INTO users (username, name, surname, avgScore) VALUES (?, ?, ?, ?)');
    mattiaStmt.run('Mattia', 'Mattia', 'Rossi', 4.6);
    mattiaStmt.finalize();
    console.log('Main user "Mattia" created.');

    // Additional Users Creation
    const usersCount = 9;
    const userStmt = db.prepare('INSERT INTO users (username, name, surname) VALUES (?, ?, ?)');
    
    for (let i = 0; i < usersCount; i++) {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const username = faker.internet.username({ firstName, lastName });

      userStmt.run(username, firstName, lastName);
    }
    userStmt.finalize();
    console.log(`${usersCount} additional users created.`);

    // Fetch all user IDs to associate with events and checkins
    db.all('SELECT id FROM users', (err, users) => {
      if (err) {
        console.error('Error in fetching user IDs:', err);
        return;
      }

      const userIds = users.map(u => u.id);
      
      if (userIds.length === 0) {
        console.error('No users found to associate with events.');
        return;
      }

      // Events Creation
      const eventsCount = 20;
      const eventStmt = db.prepare(`
        INSERT INTO events (title, description, type, date, location, latitude, longitude, organizerId, maxParticipants, numParticipants)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (let i = 0; i < eventsCount; i++) {
        // Select a random organizerId from existing users
        const randomOrganizerId = faker.helpers.arrayElement(userIds);
        
        // Generate date with random future date and time
        const futureDate = dayjs()
          .add(faker.number.int({ min: 1, max: 30 }), 'day')
          .hour(faker.number.int({ min: 8, max: 21 }))
          .minute(faker.helpers.arrayElement([0, 15, 30, 45]))
          .second(0)
          .millisecond(0);

        eventStmt.run(
          faker.lorem.words(3),                 // title
          faker.lorem.sentences(2),             // description
          faker.helpers.arrayElement(['Nature', 'Leisure', 'Culture', 'Sports', 'Food & Drinks', 'Wellness', 'Games', 'Party']),
          futureDate.toISOString(),             // date
          faker.location.streetAddress(),       // location
          faker.location.latitude(),            // latitude
          faker.location.longitude(),           // longitude
          randomOrganizerId,                    // organizerId
          faker.number.int({ min: 5, max: 20 }), // maxParticipants
          0                                     // numParticipants (initially 0)
        );
      }
      eventStmt.finalize();
      console.log(`${eventsCount} eventi inseriti.`);

      // Checkins Creation
      const checkinStmt = db.prepare('INSERT INTO checkins (userId, mood, date) VALUES (?, ?, ?)');
      for (let i = 0; i < 15; i++) {
        checkinStmt.run(
          faker.helpers.arrayElement(userIds),
          faker.helpers.arrayElement(['SAD', 'HAPPY', 'TIRED', 'INSPIRED', 'NEUTRAL']),
          dayjs().subtract(faker.number.int({ min: 0, max: 7 }), 'day').toISOString()
        );
      }
      checkinStmt.finalize();
      console.log('Check-ins inserted.');
      
      console.log('--- Database filled succesfully ---');
    });
  });
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;