const request = require('supertest');
const app = require('../index');
const { setupTestDB, teardownTestDB } = require('./test-helper');

describe('Health Check Endpoint', () => {
    beforeAll(async () => {
        await setupTestDB();
    });

    afterAll(async () => {
        await teardownTestDB();
    });

    it('should return 200 and server status', async () => {
        const res = await request(app)
            .get('/health')
            .expect('Content-Type', /json/)
            .expect(200);

        expect(res.body).toHaveProperty('success', true);
        expect(res.body).toHaveProperty('message', 'AR Card Game Server is running');
        expect(res.body).toHaveProperty('version');
        expect(res.body).toHaveProperty('environment', 'test');
        expect(res.body).toHaveProperty('timestamp');
    });
});
