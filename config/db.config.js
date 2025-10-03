const { Sequelize } = require("sequelize");

// Create a new Sequelize instance with explicit dialect
const sequelize = new Sequelize(
    process.env.DB_NAME_DEVELOPMENT,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'postgres', // explicitly set the dialect
        port: process.env.DB_PORT || 5432,
        logging: false,
        define: {
            timestamps: true,
            underscored: true
        }
    }
);

// Test the database connection
async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('Database connection has been established successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1); // Exit if we can't connect to the database
    }
}

// Export the Sequelize instance and the test function
module.exports = {
    sequelize,
    testConnection
};
