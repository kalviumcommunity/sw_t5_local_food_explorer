const pg = require("pg");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const { Pool } = pg;

function getPoolConfig(env = process.env) {
    if (env.DATABASE_URL && env.DATABASE_URL.trim()) {
        const connectionUrl = env.DATABASE_URL.trim();

        try {
            const parsedUrl = new URL(connectionUrl);
            if (!["postgres:", "postgresql:"].includes(parsedUrl.protocol)) {
                throw new Error("DATABASE_URL must use postgres:// or postgresql://");
            }
        } catch (error) {
            throw new Error(`Invalid DATABASE_URL: ${error.message}`);
        }

        return { connectionString: connectionUrl };
    }

    const required = ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"];
    const missing = required.filter(
        (name) => env[name] === undefined || env[name].trim() === ""
    );

    if (missing.length > 0) {
        throw new Error(
            `Missing required database environment variables: ${missing.join(", ")}`
        );
    }

    const port = Number(env.DB_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("DB_PORT must be an integer between 1 and 65535");
    }

    return {
        host: env.DB_HOST,
        port,
        database: env.DB_NAME,
        user: env.DB_USER,
        password: env.DB_PASSWORD
    };
}

const pool = new Pool(getPoolConfig());

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error.message);
});

async function checkDatabaseConnection() {
    await pool.query("SELECT 1");
}

module.exports = {
    pool,
    getPoolConfig,
    checkDatabaseConnection
};