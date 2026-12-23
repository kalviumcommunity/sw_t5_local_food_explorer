const { checkDatabaseConnection, pool } = require("../config/db");

async function main() {
    try {
        await checkDatabaseConnection();
        console.log("PostgreSQL connection successful.");
    } catch (error) {
        console.error("PostgreSQL connection failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

main();
