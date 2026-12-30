import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";

process.env.DB_HOST = "localhost";
process.env.DB_PORT = "5432";
process.env.DB_NAME = "local_food";
process.env.DB_USER = "postgres";
process.env.DB_PASSWORD = "test-only-placeholder";
process.env.JWT_SECRET = "test-only-secret-that-is-at-least-32-bytes";
process.env.JWT_EXPIRES_IN = "1h";

const { pool } = require("../config/db");
const {
    register,
    login,
    getActiveSession,
    logout,
    resetPassword
} = require("../services/authService");
const queryMock = vi.spyOn(pool, "query");

describe("authentication service", () => {
    beforeEach(() => {
        pool.query.mockReset();
    });

    it("stores a bcrypt hash using parameterized SQL", async () => {
        pool.query.mockResolvedValue({
            rows: [{ id: 1, name: "Alex Doe", email: "alex@example.com" }]
        });

        const user = await register({
            name: "Alex Doe",
            email: "alex@example.com",
            password: "StrongPass1"
        });

        const [sql, values] = pool.query.mock.calls[0];
        expect(sql).toContain("VALUES ($1, $2, $3)");
        expect(values.slice(0, 2)).toEqual(["Alex Doe", "alex@example.com"]);
        expect(values[2]).not.toBe("StrongPass1");
        expect(await bcrypt.compare("StrongPass1", values[2])).toBe(true);
        expect(user).not.toHaveProperty("password_hash");
    });

    it("authenticates with the stored hash and never returns the hash", async () => {
        const passwordHash = await bcrypt.hash("StrongPass1", 4);
        pool.query.mockResolvedValue({
            rows: [{
                id: 1,
                name: "Alex Doe",
                email: "alex@example.com",
                role: "user",
                password_hash: passwordHash
            }]
        });

        const result = await login({
            email: "alex@example.com",
            password: "StrongPass1"
        });

        expect(pool.query.mock.calls[0][0]).toContain("WHERE email = $1");
        expect(pool.query.mock.calls[0][1]).toEqual(["alex@example.com"]);
        expect(result.user).toEqual({
            id: 1,
            name: "Alex Doe",
            email: "alex@example.com",
            role: "user"
        });
        expect(result).not.toHaveProperty("password_hash");
        expect(result.token).toBeTruthy();
        expect(pool.query).toHaveBeenCalledTimes(2);
        expect(pool.query.mock.calls[1][0]).toContain("INSERT INTO user_sessions");
    });

    it("returns no login result for unknown users or an incorrect password", async () => {
        pool.query.mockResolvedValueOnce({ rows: [] });
        const unknown = await login({
            email: "unknown@example.com",
            password: "StrongPass1"
        });

        const passwordHash = await bcrypt.hash("StrongPass1", 4);
        pool.query.mockResolvedValueOnce({
            rows: [{
                id: 1,
                name: "Alex Doe",
                email: "alex@example.com",
                role: "user",
                password_hash: passwordHash
            }]
        });
        const incorrect = await login({
            email: "alex@example.com",
            password: "WrongPass1"
        });

        expect(unknown).toBeNull();
        expect(incorrect).toBeNull();
    });

    it("loads only active, non-expired sessions with the current database role", async () => {
        pool.query.mockResolvedValueOnce({
            rows: [{ id: 1, name: "Alex Doe", email: "alex@example.com", role: "admin" }]
        });

        const user = await getActiveSession(1, "session-id");

        expect(pool.query.mock.calls[0][0]).toMatch(/revoked_at IS NULL/);
        expect(pool.query.mock.calls[0][0]).toMatch(/expires_at > now\(\)/);
        expect(pool.query.mock.calls[0][1]).toEqual(["session-id", 1]);
        expect(user.role).toBe("admin");
    });

    it("revokes only the matching active session on logout", async () => {
        pool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: "session-id" }] });

        expect(await logout(1, "session-id")).toBe(true);
        expect(pool.query.mock.calls[0][0]).toMatch(/revoked_at = now\(\)/);
        expect(pool.query.mock.calls[0][1]).toEqual(["session-id", 1]);
    });

    it("stores a hash of the reset token and expires other sessions on password reset", async () => {
        pool.query.mockResolvedValueOnce({ rows: [{ id: 1 }] });
        const token = "a".repeat(64);

        expect(await resetPassword({ token, password: "NewStrongPass2" })).toBe(true);

        const [sql, values] = pool.query.mock.calls[0];
        expect(sql).toContain("password_reset_tokens");
        expect(sql).toContain("revoked_sessions");
        expect(values[0]).not.toBe(token);
        expect(await bcrypt.compare("NewStrongPass2", values[1])).toBe(true);
    });
});
