import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";

process.env.DB_HOST = "localhost";
process.env.DB_PORT = "5432";
process.env.DB_NAME = "local_food";
process.env.DB_USER = "postgres";
process.env.DB_PASSWORD = "test-only-placeholder";
process.env.JWT_SECRET = "test-only-secret-that-is-at-least-32-bytes";
process.env.JWT_EXPIRES_IN = "1h";

const authServiceMock = {
    register: vi.fn(),
    login: vi.fn(),
    getJwtSecret: () => process.env.JWT_SECRET,
    getActiveSession: vi.fn(),
    logout: vi.fn(),
    requestPasswordReset: vi.fn(),
    resetPassword: vi.fn()
};
const userServiceMock = {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    listUsers: vi.fn()
};
const databaseCheckMock = vi.fn();
const { createApp } = require("../server");
const app = createApp({
    databaseCheck: databaseCheckMock,
    authService: authServiceMock,
    userService: userServiceMock
});

const registeredUser = {
    id: 7,
    name: "Alex Doe",
    email: "alex@example.com",
    role: "user"
};

function createToken(options = {}) {
    return jwt.sign(
        { name: registeredUser.name, email: registeredUser.email },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            subject: String(registeredUser.id),
            jwtid: "test-session-id",
            ...options
        }
    );
}

describe("authentication API", () => {
    beforeEach(() => {
        authServiceMock.register.mockReset();
        authServiceMock.login.mockReset();
        authServiceMock.getActiveSession.mockReset();
        authServiceMock.logout.mockReset();
        authServiceMock.requestPasswordReset.mockReset();
        authServiceMock.resetPassword.mockReset();
        userServiceMock.getProfile.mockReset();
        userServiceMock.updateProfile.mockReset();
        userServiceMock.listUsers.mockReset();
    });

    it("registers a user and returns only safe user details", async () => {
        authServiceMock.register.mockResolvedValue(registeredUser);

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: " Alex Doe ",
                email: " ALEX@Example.com ",
                password: "StrongPass1"
            });

        expect(response.status).toBe(201);
        expect(response.body).toEqual({ success: true, data: registeredUser });
        expect(JSON.stringify(response.body)).not.toMatch(/password/i);
        expect(authServiceMock.register).toHaveBeenCalledWith({
            name: "Alex Doe",
            email: "alex@example.com",
            password: "StrongPass1"
        });
    });

    it("returns 409 when the email already exists", async () => {
        authServiceMock.register.mockRejectedValue({ code: "23505" });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Alex Doe",
                email: "alex@example.com",
                password: "StrongPass1"
            });

        expect(response.status).toBe(409);
        expect(response.body.message).toMatch(/already exists/i);
    });

    it.each([
        ["missing required fields", {}],
        ["invalid email", { name: "Alex Doe", email: "invalid", password: "StrongPass1" }],
        ["weak password", { name: "Alex Doe", email: "alex@example.com", password: "weakpass" }]
    ])("rejects registration with %s", async (_case, body) => {
        const response = await request(app).post("/api/auth/register").send(body);

        expect(response.status).toBe(400);
        expect(authServiceMock.register).not.toHaveBeenCalled();
    });

    it("logs in and returns a JWT with safe user information", async () => {
        const token = createToken();
        authServiceMock.login.mockResolvedValue({ token, user: registeredUser });

        const response = await request(app)
            .post("/api/auth/login")
            .send({ email: "alex@example.com", password: "StrongPass1" });

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual({ token, user: registeredUser });
        expect(JSON.stringify(response.body)).not.toMatch(/password_hash/i);
        expect(authServiceMock.login).toHaveBeenCalledWith({
            email: "alex@example.com",
            password: "StrongPass1"
        });
    });

    it("uses the same invalid-credentials response for unknown users and wrong passwords", async () => {
        authServiceMock.login.mockResolvedValue(null);

        const wrongPassword = await request(app)
            .post("/api/auth/login")
            .send({ email: "alex@example.com", password: "WrongPass1" });
        const unknownUser = await request(app)
            .post("/api/auth/login")
            .send({ email: "other@example.com", password: "StrongPass1" });

        expect(wrongPassword.status).toBe(401);
        expect(unknownUser.status).toBe(401);
        expect(unknownUser.body).toEqual(wrongPassword.body);
    });

    it("rejects login with missing input", async () => {
        const response = await request(app).post("/api/auth/login").send({});

        expect(response.status).toBe(400);
        expect(authServiceMock.login).not.toHaveBeenCalled();
    });

    it("does not expose database errors during login", async () => {
        authServiceMock.login.mockRejectedValue(
            new Error("private connection credential")
        );

        const response = await request(app)
            .post("/api/auth/login")
            .send({ email: "alex@example.com", password: "StrongPass1" });

        expect(response.status).toBe(500);
        expect(JSON.stringify(response.body)).not.toContain("private connection credential");
    });

    it("allows a valid bearer JWT to access the protected profile route", async () => {
        authServiceMock.getActiveSession.mockResolvedValue(registeredUser);
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${createToken()}`);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ success: true, data: registeredUser });
    });

    it("revokes the current login session on logout", async () => {
        let sessionActive = true;
        authServiceMock.getActiveSession.mockImplementation(() =>
            sessionActive ? registeredUser : null
        );
        authServiceMock.logout.mockImplementation(() => {
            sessionActive = false;
            return Promise.resolve(true);
        });

        const response = await request(app)
            .post("/api/auth/logout")
            .set("Authorization", `Bearer ${createToken()}`);
        const replay = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${createToken()}`);

        expect(response.status).toBe(200);
        expect(authServiceMock.logout).toHaveBeenCalledWith(7, "test-session-id");
        expect(replay.status).toBe(401);
    });

    it("rejects reset requests with invalid emails", async () => {
        const response = await request(app)
            .post("/api/auth/password-reset")
            .send({ email: "not-an-email" });

        expect(response.status).toBe(400);
        expect(authServiceMock.requestPasswordReset).not.toHaveBeenCalled();
    });

    it("returns a generic response for valid reset requests", async () => {
        authServiceMock.requestPasswordReset.mockResolvedValue(true);

        const response = await request(app)
            .post("/api/auth/password-reset")
            .send({ email: "alex@example.com" });

        expect(response.status).toBe(202);
        expect(response.body.message).toMatch(/if an account exists/i);
    });

    it("does not reveal reset-email delivery errors to callers", async () => {
        authServiceMock.requestPasswordReset.mockResolvedValue(false);
        const unknownAccount = await request(app)
            .post("/api/auth/password-reset")
            .send({ email: "unknown@example.com" });

        authServiceMock.requestPasswordReset.mockRejectedValue(
            new Error("SMTP credentials unavailable")
        );
        const deliveryFailure = await request(app)
            .post("/api/auth/password-reset")
            .send({ email: "alex@example.com" });

        expect(deliveryFailure.status).toBe(unknownAccount.status);
        expect(deliveryFailure.body).toEqual(unknownAccount.body);
    });

    it("validates and completes password reset requests", async () => {
        const token = "a".repeat(64);
        authServiceMock.resetPassword.mockResolvedValue(true);

        const invalid = await request(app)
            .post("/api/auth/password-reset/confirm")
            .send({ token: "bad", password: "StrongPass1" });
        const valid = await request(app)
            .post("/api/auth/password-reset/confirm")
            .send({ token, password: "NewStrongPass2" });

        expect(invalid.status).toBe(400);
        expect(valid.status).toBe(200);
        expect(authServiceMock.resetPassword).toHaveBeenCalledWith({
            token,
            password: "NewStrongPass2"
        });
    });

    it("rejects expired or already-used reset tokens", async () => {
        authServiceMock.resetPassword.mockResolvedValue(false);

        const response = await request(app)
            .post("/api/auth/password-reset/confirm")
            .send({ token: "a".repeat(64), password: "NewStrongPass2" });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/invalid or expired/i);
    });

    it("allows users to update only their own valid profile name", async () => {
        authServiceMock.getActiveSession.mockResolvedValue(registeredUser);
        userServiceMock.updateProfile.mockResolvedValue({
            ...registeredUser,
            name: "Alex Smith"
        });

        const invalid = await request(app)
            .patch("/api/users/profile")
            .set("Authorization", `Bearer ${createToken()}`)
            .send({ name: "Alex Smith", role: "admin" });
        const valid = await request(app)
            .patch("/api/users/profile")
            .set("Authorization", `Bearer ${createToken()}`)
            .send({ name: " Alex Smith " });

        expect(invalid.status).toBe(400);
        expect(valid.status).toBe(200);
        expect(userServiceMock.updateProfile).toHaveBeenCalledWith(7, "Alex Smith");
    });

    it("limits the user directory to admins", async () => {
        authServiceMock.getActiveSession.mockResolvedValue(registeredUser);
        const response = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${createToken()}`);

        expect(response.status).toBe(403);
        expect(userServiceMock.listUsers).not.toHaveBeenCalled();

        authServiceMock.getActiveSession.mockResolvedValue({
            ...registeredUser,
            role: "admin"
        });
        userServiceMock.listUsers.mockResolvedValue([]);
        const adminResponse = await request(app)
            .get("/api/users")
            .set("Authorization", `Bearer ${createToken()}`);

        expect(adminResponse.status).toBe(200);
        expect(adminResponse.body).toEqual({ success: true, data: [] });
    });

    it("rejects missing and malformed JWTs", async () => {
        const missing = await request(app).get("/api/auth/me");
        const invalid = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer not-a-valid-token");

        expect(missing.status).toBe(401);
        expect(invalid.status).toBe(401);
    });

    it("rejects expired JWTs", async () => {
        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${createToken({ expiresIn: -1 })}`);

        expect(response.status).toBe(401);
        expect(response.body.message).toMatch(/invalid or expired/i);
    });
});
