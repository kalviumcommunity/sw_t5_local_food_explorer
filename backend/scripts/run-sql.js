const fs = require("fs");
const path = require("path");
const { pool } = require("../config/db");

async function main() {
    const sqlArgument = process.argv[2];

    if (!sqlArgument) {
        throw new Error("Provide a SQL file path.");
    }

    const sqlPath = path.resolve(process.cwd(), sqlArgument);
    const sql = fs.readFileSync(sqlPath, "utf8");

    await pool.query(sql);
    console.log(`SQL applied successfully: ${path.basename(sqlPath)}`);
}

main()
    .catch((error) => {
        console.error("SQL execution failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
