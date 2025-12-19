const { faker } = require('@faker-js/faker');
const db = require('./database');
const dayjs = require('dayjs');

const seedDatabase = () => {
  db.serialize(() => {
    // Clear existing data
    db.run('DELETE FROM events');
    db.run('DELETE FROM checkins');
    db.run('DELETE FROM messages');
    db.run('DELETE FROM reviews');

    // Seed events
    const stmt = db.prepare(`
      INSERT INTO events (title, description, typology, date, locationName, latitude, longitude, organizerId, maxParticipants)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (let i = 0; i < 20; i++) {
      stmt.run(
        faker.lorem.words(3),
        faker.lorem.sentences(2),
        faker.helpers.arrayElement(['nature', 'leisure', 'culture', 'sports', 'food']),
        dayjs().add(faker.number.int({ min: 1, max: 30 }), 'day').toISOString(),
        faker.location.streetAddress(),
        faker.location.latitude(),
        faker.location.longitude(),
        faker.internet.username(),
        faker.number.int({ min: 5, max: 20 })
      );
    }
    stmt.finalize();

    console.log('Database seeded with fake data');
  });
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;