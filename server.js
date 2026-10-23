// ==============================================================
// SmartEdu Platform - Main Express Application Server
// ==============================================================

require("dotenv").config();
const express = require("express");
const path = require("path");
const { pool, testConnection } = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Core Request Body Parsing Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Serve Existing Frontend Files (Preserves all HTML, CSS, JS, Images)
app.use(express.static(path.join(__dirname)));

// 3. Health Check API Endpoint
// Used to verify backend server status and database connectivity
app.get("/api/health", async (req, res) => {
    const healthInfo = {
        status: "ok",
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || "development"
    };

    try {
        // Run a lightweight test query on the MySQL connection pool
        const [rows] = await pool.query("SELECT 1 + 1 AS db_check");
        healthInfo.database = {
            status: "connected",
            check: rows[0].db_check === 2 ? "passed" : "unexpected"
        };
        return res.status(200).json(healthInfo);
    } catch (dbError) {
        healthInfo.status = "degraded";
        healthInfo.database = {
            status: "disconnected",
            error: dbError.message,
            tip: "Verify your MySQL service is running and credentials in .env are correct."
        };
        // Still return 200 so monitoring tools can inspect the degraded payload
        return res.status(200).json(healthInfo);
    }
});

// 4. API 404 Handler (for unknown API routes)
app.use("/api/*", (req, res) => {
    res.status(404).json({
        success: false,
        message: `API route '${req.originalUrl}' not found.`
    });
});

// 5. Centralized Global Error Handler Middleware
// Ensures errors are logged on the server without leaking stack traces to clients
app.use((err, req, res, next) => {
    console.error("Unhandled Server Error:", err.stack || err.message);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
        ...(process.env.NODE_ENV === "development" ? { detail: err.message } : {})
    });
});

// 6. Start the Server
app.listen(PORT, async () => {
    console.log("==================================================");
    console.log(` SmartEdu Server running on http://localhost:${PORT}`);
    console.log(` Health check available at http://localhost:${PORT}/api/health`);
    console.log("==================================================");

    // Verify database connection on startup
    await testConnection();
});
