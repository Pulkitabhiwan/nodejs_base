const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const http = require("http");
const path = require("path");
const dotenv = require("dotenv");

// Load environment variables
if (process.env.NODE_ENV !== "production") {
    dotenv.config();
}

const { sequelize, testConnection } = require("./config/db.config.js");
const userRoutes = require("./routes/user/user.routes");

const app = express();
const server = http.createServer(app);

// Port configuration
const isDev = process.env.IS_DEV === "true";
const PORT = isDev ? process.env.DEV_PORT : process.env.PRO_PORT;

// Test database connection and sync models
async function initializeDatabase() {
    try {
        await testConnection();
        console.log('Testing database connection...');
        
        // Sync all models with the database
        await sequelize.sync({ alter: true });
        console.log('Database synchronized successfully.');
    } catch (error) {
        console.error('Failed to initialize database:', error);
        process.exit(1);
    }
}

// Initialize the database
initializeDatabase();

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Logging middleware
app.use((req, res, next) => {
    const logMessage = `${new Date().toISOString()} - ${req.method} ${req.originalUrl}`;
    console.log(logMessage);
    next();
});

// API Routes
app.use("/api/users", userRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AR Card Game Server is running",
        version: "1.0.0",
        environment: isDev ? "development" : "production",
        timestamp: new Date().toISOString(),
    });
});

// Handle Undefined Routes (404)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "Route not found",
        method: req.method,
        path: req.originalUrl,
    });
});

server.listen(PORT, () => {
    console.log(`Server running on :${PORT}`);
});
