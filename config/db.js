// ==============================================================
// SmartEdu - Database Connection Pool
// Uses mysql2 with promise support for async/await queries
// ==============================================================

const mysql = require("mysql2/promise");
require("dotenv").config();

// Create a connection pool using credentials from environment variables
const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "smartedu_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Helper function to test database connectivity
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log(" MySQL Connected Successfully to database:", process.env.DB_NAME || "smartedu_db");
        connection.release();
        return true;
    } catch (error) {
        console.warn(" MySQL Connection Warning:");
        console.warn("   Could not connect to MySQL server at", (process.env.DB_HOST || "localhost") + ":" + (process.env.DB_PORT || 3306));
        console.warn("   Reason:", error.message);
        console.warn("   Tip: Check that MySQL is running and your credentials in .env are correct.");
        return false;
    }
}

module.exports = {
    pool,
    testConnection
};
