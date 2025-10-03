// Setup test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DB_NAME_DEVELOPMENT = 'ar_card_game_test';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'postgres';
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';

// Global test timeout
jest.setTimeout(30000);

// Mock console methods to keep test output clean
const originalConsole = { ...console };

global.beforeEach(() => {
    // Mock console methods
    global.console = {
        ...originalConsole,
        log: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        info: jest.fn(),
        debug: jest.fn(),
    };
});

global.afterEach(() => {
    // Restore original console methods
    global.console = originalConsole;
});
