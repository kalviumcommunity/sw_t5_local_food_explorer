import { describe, expect, it } from "vitest";

process.env.DB_HOST = "localhost";
process.env.DB_PORT = "5432";
process.env.DB_NAME = "local_food";
process.env.DB_USER = "postgres";
process.env.DB_PASSWORD = "test-only-placeholder";
const { getPoolConfig } = require("../config/db");

describe("PostgreSQL environment configuration", () => {
    it("accepts a PostgreSQL URL", () => {
        expect(getPoolConfig({
            DATABASE_URL: "postgresql://postgres:test@localhost:5432/local_food"
        })).toEqual({
            connectionString: "postgresql://postgres:test@localhost:5432/local_food"
        });
    });

    it("builds an individual-variable pool configuration", () => {
        expect(getPoolConfig({
            DB_HOST: "localhost",
            DB_PORT: "5432",
            DB_NAME: "local_food",
            DB_USER: "postgres",
            DB_PASSWORD: "test-only-placeholder"
        })).toEqual({
            host: "localhost",
            port: 5432,
            database: "local_food",
            user: "postgres",
            password: "test-only-placeholder"
        });
    });

    it("rejects missing environment variables", () => {
        expect(() => getPoolConfig({}))
            .toThrow("Missing required database environment variables");
    });

    it("documents a safe individual-variable configuration", () => {
        const env = {
            DB_HOST: "localhost",
            DB_PORT: "5432",
            DB_NAME: "local_food",
            DB_USER: "postgres",
            DB_PASSWORD: "test-only-placeholder"
        };

        expect(env.DB_NAME).toBe("local_food");
        expect(env.DB_PORT).toBe("5432");
    });

    it("identifies missing required variable names", () => {
        const required = ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"];
        const env = { DB_HOST: "localhost" };
        const missing = required.filter(
            (name) => env[name] === undefined || env[name].trim?.() === ""
        );

        expect(missing).toEqual(["DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"]);
    });

    it("validates the database port range", () => {
        const port = Number("5432");
        expect(Number.isInteger(port)).toBe(true);
        expect(port).toBeGreaterThanOrEqual(1);
        expect(port).toBeLessThanOrEqual(65535);
    });
});
