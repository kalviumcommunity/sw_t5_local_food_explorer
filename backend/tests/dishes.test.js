import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

process.env.DB_HOST = "localhost";
process.env.DB_PORT = "5432";
process.env.DB_NAME = "local_food";
process.env.DB_USER = "postgres";
process.env.DB_PASSWORD = "test-only-placeholder";

const dishServiceMock = {
    getAllDishes: vi.fn(),
    getDishById: vi.fn()
};
const databaseCheckMock = vi.fn();
const { createApp } = require("../server");
const app = createApp({
    databaseCheck: databaseCheckMock,
    dishService: dishServiceMock
});

describe("database-backed dish API", () => {
    beforeEach(() => {
        dishServiceMock.getAllDishes.mockReset();
        dishServiceMock.getDishById.mockReset();
        databaseCheckMock.mockReset();
        databaseCheckMock.mockResolvedValue();
    });

    it("reports a successful PostgreSQL health check", async () => {
        const response = await request(app).get("/api/health");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            status: "healthy",
            database: "connected"
        });
    });

    it("reports a 503 when PostgreSQL is unavailable", async () => {
        databaseCheckMock.mockRejectedValue(
            new Error("connection refused")
        );

        const response = await request(app).get("/api/health");

        expect(response.status).toBe(503);
        expect(response.body).toEqual({
            status: "unhealthy",
            database: "unavailable"
        });
    });

    it("retrieves all dishes", async () => {
        dishServiceMock.getAllDishes.mockResolvedValue([
            { id: 1, name: "Pesarattu", state: "Andhra Pradesh", category: "Breakfast", budget: "90.00" }
        ]);

        const response = await request(app).get("/api/dishes");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(1);
    });

    it("retrieves one dish by ID", async () => {
        dishServiceMock.getDishById.mockResolvedValue({
            id: 1,
            name: "Pesarattu",
            state: "Andhra Pradesh"
        });

        const response = await request(app).get("/api/dishes/1");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(dishServiceMock.getDishById).toHaveBeenCalledWith(1);
    });

    it("supports state, category and budget filtering", async () => {
        dishServiceMock.getAllDishes.mockResolvedValue([]);

        const response = await request(app)
            .get("/api/dishes")
            .query({
                state: "Tamil Nadu",
                category: "Breakfast",
                minBudget: "50",
                maxBudget: "100"
            });

        expect(response.status).toBe(200);
        expect(dishServiceMock.getAllDishes).toHaveBeenCalledWith({
            state: "Tamil Nadu",
            category: "Breakfast",
            minBudget: "50",
            maxBudget: "100"
        });
    });

    it("returns an empty successful result", async () => {
        dishServiceMock.getAllDishes.mockResolvedValue([]);

        const response = await request(app).get("/api/dishes?state=Unknown");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ success: true, data: [] });
    });

    it("rejects an invalid dish ID", async () => {
        const response = await request(app).get("/api/dishes/not-an-id");

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(dishServiceMock.getDishById).not.toHaveBeenCalled();
    });

    it("returns 404 for a dish that does not exist", async () => {
        dishServiceMock.getDishById.mockResolvedValue(null);

        const response = await request(app).get("/api/dishes/999");

        expect(response.status).toBe(404);
        expect(response.body).toEqual({
            success: false,
            message: "Dish not found"
        });
    });

    it("handles invalid filter input", async () => {
        dishServiceMock.getAllDishes.mockRejectedValue(
            new Error("minBudget must be less than or equal to maxBudget")
        );

        const response = await request(app)
            .get("/api/dishes")
            .query({ minBudget: "200", maxBudget: "100" });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("handles database errors without exposing internal details", async () => {
        dishServiceMock.getAllDishes.mockRejectedValue(
            new Error("private database detail")
        );

        const response = await request(app).get("/api/dishes");

        expect(response.status).toBe(500);
        expect(response.body).toEqual({
            success: false,
            message: "Unable to retrieve dishes"
        });
        expect(JSON.stringify(response.body)).not.toContain("private database detail");
    });
});
