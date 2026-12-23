const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
require("dotenv").config();

const dishRoutes = require("./routes/dishRoutes");
const defaultDishService = require("./services/dishService");
const { checkDatabaseConnection, pool } = require("./config/db");

function createApp({
    databaseCheck = checkDatabaseConnection,
    dishService = defaultDishService
} = {}) {
    const app = express();

    app.use(cors());
    app.use(express.json());

    app.get("/", (req, res) => {
        res.send("Local Food Explorer API");
    });

    app.get("/api/health", async (req, res) => {
        try {
            await databaseCheck();
            res.status(200).json({
                status: "healthy",
                database: "connected"
            });
        } catch (error) {
            console.error("Database health check failed:", error.message);
            res.status(503).json({
                status: "unhealthy",
                database: "unavailable"
            });
        }
    });

    if (dishService === defaultDishService) {
        app.use("/api/dishes", dishRoutes);
    } else {
        app.use(
            "/api/dishes",
            dishRoutes.createDishRouter(dishService)
        );
    }

    return app;
}

const app = createApp();

const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

async function startServer() {
    await checkDatabaseConnection();
    return app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

if (require.main === module) {
    startServer().catch(async (error) => {
        console.error(
            "Unable to connect to PostgreSQL. Check the database server and environment variables:",
            error.message
        );
        await pool.end();
        process.exitCode = 1;
    });
}

module.exports = { app, createApp, startServer, pool };
