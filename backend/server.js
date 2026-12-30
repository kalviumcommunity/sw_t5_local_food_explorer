const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const backendEnv = require("dotenv").config({
    path: path.resolve(__dirname, ".env")
});
for (const name of ["JWT_SECRET", "JWT_EXPIRES_IN"]) {
    if (
        (!process.env[name] || !process.env[name].trim()) &&
        backendEnv.parsed &&
        backendEnv.parsed[name]
    ) {
        process.env[name] = backendEnv.parsed[name];
    }
}
require("dotenv").config();

const dishRoutes = require("./routes/dishRoutes");
const { createAuthRouter } = require("./routes/authRoutes");
const defaultDishService = require("./services/dishService");
const defaultAuthService = require("./services/authService");
const { createUserRouter } = require("./routes/userRoutes");
const defaultUserService = require("./services/userService");
const { createFavouriteRouter } = require("./routes/favouriteRoutes");
const defaultFavouriteService = require("./services/favouriteService");
const { createRecentlyViewedRouter } = require("./routes/recentlyViewedRoutes");
const defaultRecentlyViewedService = require("./services/recentlyViewedService");
const { createReviewRouter } = require("./routes/reviewRoutes");
const defaultReviewService = require("./services/reviewService");
const { checkDatabaseConnection, pool } = require("./config/db");

function createApp({
    databaseCheck = checkDatabaseConnection,
    dishService = defaultDishService,
    authService = defaultAuthService,
    userService = defaultUserService,
    favouriteService = defaultFavouriteService,
    recentlyViewedService = defaultRecentlyViewedService,
    reviewService = defaultReviewService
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

    app.use("/api/auth", createAuthRouter(authService));
    app.use("/api/users", createUserRouter(userService, authService));
    app.use("/api/favourites", createFavouriteRouter(favouriteService));
    app.use(
        "/api/recently-viewed",
        createRecentlyViewedRouter(recentlyViewedService)
    );
    app.use("/api", createReviewRouter(reviewService, authService));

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
    defaultAuthService.getJwtSecret();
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
