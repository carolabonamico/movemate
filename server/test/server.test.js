const request = require('supertest');
const server = require('../index');

describe('Server', () => {
  afterAll((done) => {
    server.close(done);
  });

  it('should respond to the GET method', async () => {
    const response = await request(server).get('/');
    expect(response.statusCode).toBe(200);
  });
});
