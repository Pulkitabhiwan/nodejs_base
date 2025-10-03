const request = require('supertest');
const app = require('../index');
const { User } = require('../model/user/user.model');
const { setupTestDB, teardownTestDB } = require('./test-helper');

describe('User Routes', () => {
    const testUser = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
    };

    beforeAll(async () => {
        await setupTestDB();
    });

    afterAll(async () => {
        await teardownTestDB();
    });

    afterEach(async () => {
        // Clean up test data
        await User.destroy({ where: {}, truncate: true });
    });

    describe('POST /api/users/register', () => {
        it('should register a new user', async () => {
            const res = await request(app)
                .post('/api/users/register')
                .send(testUser)
                .expect('Content-Type', /json/)
                .expect(201);

            expect(res.body).toHaveProperty('success', true);
            expect(res.body).toHaveProperty('data.user_id');
            expect(res.body.data.email).toBe(testUser.email);
            expect(res.body.data.name).toBe(testUser.name);
            // Password should be hashed, so it shouldn't be returned in the response
            expect(res.body.data).not.toHaveProperty('password');
        });

        it('should not register user with existing email', async () => {
            // First registration
            await request(app)
                .post('/api/users/register')
                .send(testUser);

            // Second registration with same email
            const res = await request(app)
                .post('/api/users/register')
                .send(testUser)
                .expect(400);

            expect(res.body).toHaveProperty('success', false);
            expect(res.body).toHaveProperty('error');
        });
    });

    describe('POST /api/users/login', () => {
        beforeEach(async () => {
            // Register a user first
            await request(app)
                .post('/api/users/register')
                .send(testUser);
        });

        it('should login with valid credentials', async () => {
            const res = await request(app)
                .post('/api/users/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                })
                .expect(200);

            expect(res.body).toHaveProperty('success', true);
            expect(res.body).toHaveProperty('token');
            expect(res.body).toHaveProperty('user');
            expect(res.body.user.email).toBe(testUser.email);
        });

        it('should not login with invalid credentials', async () => {
            const res = await request(app)
                .post('/api/users/login')
                .send({
                    email: testUser.email,
                    password: 'wrongpassword'
                })
                .expect(401);

            expect(res.body).toHaveProperty('success', false);
            expect(res.body).toHaveProperty('error');
        });
    });
});
