import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";

process.env.DB_HOST = "localhost";
process.env.DB_PORT = "5432";
process.env.DB_NAME = "local_food";
process.env.DB_USER = "postgres";
process.env.DB_PASSWORD = "test-only-placeholder";
process.env.JWT_SECRET = "test-only-secret-that-is-at-least-32-bytes";

const reviewServiceMock = {
    createReview: vi.fn(),
    getDishReviews: vi.fn(),
    getDishRating: vi.fn(),
    getReviewById: vi.fn(),
    updateReview: vi.fn(),
    deleteReview: vi.fn()
};
const authServiceMock = {
    getJwtSecret: () => process.env.JWT_SECRET,
    getActiveSession: vi.fn()
};
const { createApp } = require("../server");
const app = createApp({
    authService: authServiceMock,
    reviewService: reviewServiceMock
});

const reviewer = { id: 8, name: "Ravi", email: "ravi@example.com", role: "user" };

function createToken(user = reviewer) {
    return jwt.sign({}, process.env.JWT_SECRET, {
        algorithm: "HS256",
        subject: String(user.id),
        jwtid: `session-${user.id}`,
        expiresIn: "1h"
    });
}

function asReviewer() {
    const authorization = `Bearer ${createToken()}`;
    return {
        post: (path) => request(app).post(path).set("Authorization", authorization),
        patch: (path) => request(app).patch(path).set("Authorization", authorization),
        delete: (path) => request(app).delete(path).set("Authorization", authorization)
    };
}

describe("dish ratings and reviews API", () => {
    beforeEach(() => {
        Object.values(reviewServiceMock).forEach((mock) => mock.mockReset());
        authServiceMock.getActiveSession.mockReset();
        authServiceMock.getActiveSession.mockResolvedValue(reviewer);
    });

    it("creates an authenticated dish review", async () => {
        const savedReview = {
            id: 3,
            dish_id: 2,
            rating: 5,
            review: "Excellent",
            created_at: "2026-12-30T00:00:00.000Z",
            updated_at: "2026-12-30T00:00:00.000Z"
        };
        reviewServiceMock.createReview.mockResolvedValue(savedReview);

        const response = await asReviewer()
            .post("/api/dishes/2/reviews")
            .send({ rating: 5, review: " Excellent " });

        expect(response.status).toBe(201);
        expect(response.body.data).toEqual(savedReview);
        expect(reviewServiceMock.createReview).toHaveBeenCalledWith({
            dishId: 2,
            userId: reviewer.id,
            rating: 5,
            review: "Excellent"
        });
    });

    it.each([0, 6, 1.5, "5", null])("rejects invalid rating %s", async (rating) => {
        const response = await asReviewer()
            .post("/api/dishes/2/reviews")
            .send({ rating });

        expect(response.status).toBe(400);
        expect(reviewServiceMock.createReview).not.toHaveBeenCalled();
    });

    it("rejects invalid dish IDs and review text", async () => {
        const badDish = await asReviewer()
            .post("/api/dishes/nope/reviews")
            .send({ rating: 4 });
        const badReview = await asReviewer()
            .post("/api/dishes/2/reviews")
            .send({ rating: 4, review: "   " });
        const tooLong = await asReviewer()
            .post("/api/dishes/2/reviews")
            .send({ rating: 4, review: "x".repeat(2001) });

        expect(badDish.status).toBe(400);
        expect(badReview.status).toBe(400);
        expect(tooLong.status).toBe(400);
        expect(reviewServiceMock.createReview).not.toHaveBeenCalled();
    });

    it("requires authentication to create a review", async () => {
        const response = await request(app)
            .post("/api/dishes/2/reviews")
            .send({ rating: 4 });

        expect(response.status).toBe(401);
        expect(reviewServiceMock.createReview).not.toHaveBeenCalled();
    });

    it("returns 409 for a duplicate rating by the same user", async () => {
        reviewServiceMock.createReview.mockRejectedValue({ code: "23505" });

        const response = await asReviewer()
            .post("/api/dishes/2/reviews")
            .send({ rating: 4 });

        expect(response.status).toBe(409);
    });

    it("returns 404 when the dish does not exist", async () => {
        reviewServiceMock.createReview.mockRejectedValue({ code: "23503" });

        const response = await asReviewer()
            .post("/api/dishes/999/reviews")
            .send({ rating: 4 });

        expect(response.status).toBe(404);
    });

    it("retrieves a dish's reviews and average rating", async () => {
        const review = { id: 3, rating: 5, review: "Excellent", reviewer_name: "Ravi" };
        reviewServiceMock.getDishReviews.mockResolvedValue([review]);
        reviewServiceMock.getDishRating.mockResolvedValue({
            dish_id: 2,
            average_rating: "4.50",
            review_count: 2
        });

        const reviewsResponse = await request(app).get("/api/dishes/2/reviews");
        const ratingResponse = await request(app).get("/api/dishes/2/ratings");

        expect(reviewsResponse.status).toBe(200);
        expect(reviewsResponse.body.data).toEqual([review]);
        expect(ratingResponse.status).toBe(200);
        expect(ratingResponse.body.data).toEqual({
            dish_id: 2,
            average_rating: "4.50",
            review_count: 2
        });
    });

    it("returns 404 for missing dishes and reviews", async () => {
        reviewServiceMock.getDishReviews.mockResolvedValue(null);
        reviewServiceMock.getDishRating.mockResolvedValue(null);
        reviewServiceMock.getReviewById.mockResolvedValue(null);

        const reviews = await request(app).get("/api/dishes/999/reviews");
        const rating = await request(app).get("/api/dishes/999/ratings");
        const review = await request(app).get("/api/reviews/999");

        expect(reviews.status).toBe(404);
        expect(rating.status).toBe(404);
        expect(review.status).toBe(404);
    });

    it("retrieves an individual review and validates review IDs", async () => {
        reviewServiceMock.getReviewById.mockResolvedValue({
            id: 3,
            dish_id: 2,
            rating: 5
        });

        const valid = await request(app).get("/api/reviews/3");
        const invalid = await request(app).get("/api/reviews/0");

        expect(valid.status).toBe(200);
        expect(invalid.status).toBe(400);
    });

    it("rejects invalid dish and review IDs across retrieval and mutations", async () => {
        const invalidReviews = await request(app).get("/api/dishes/0/reviews");
        const invalidRating = await request(app).get("/api/dishes/1.5/ratings");
        const invalidRead = await request(app).get("/api/reviews/nope");
        const invalidUpdate = await asReviewer()
            .patch("/api/reviews/0")
            .send({ rating: 4 });
        const invalidDelete = await asReviewer().delete("/api/reviews/0");

        expect(invalidReviews.status).toBe(400);
        expect(invalidRating.status).toBe(400);
        expect(invalidRead.status).toBe(400);
        expect(invalidUpdate.status).toBe(400);
        expect(invalidDelete.status).toBe(400);
    });

    it("updates a review and rejects invalid patch fields", async () => {
        reviewServiceMock.updateReview.mockResolvedValue({
            id: 3,
            dish_id: 2,
            rating: 4,
            review: "Updated"
        });

        const invalid = await asReviewer()
            .patch("/api/reviews/3")
            .send({ rating: 7 });
        const valid = await asReviewer()
            .patch("/api/reviews/3")
            .send({ rating: 4, review: " Updated " });

        expect(invalid.status).toBe(400);
        expect(valid.status).toBe(200);
        expect(reviewServiceMock.updateReview).toHaveBeenCalledWith({
            reviewId: 3,
            userId: reviewer.id,
            rating: 4,
            review: "Updated"
        });
    });

    it("prevents non-owners from updating or deleting reviews", async () => {
        reviewServiceMock.updateReview.mockResolvedValue(null);
        reviewServiceMock.deleteReview.mockResolvedValue(false);

        const update = await asReviewer()
            .patch("/api/reviews/3")
            .send({ rating: 2 });
        const deletion = await asReviewer().delete("/api/reviews/3");

        expect(update.status).toBe(404);
        expect(deletion.status).toBe(404);
        expect(reviewServiceMock.updateReview).toHaveBeenCalledWith({
            reviewId: 3,
            userId: reviewer.id,
            rating: 2,
            review: undefined
        });
        expect(reviewServiceMock.deleteReview).toHaveBeenCalledWith(3, reviewer.id);
    });

    it("deletes a review owned by the authenticated user", async () => {
        reviewServiceMock.deleteReview.mockResolvedValue(true);

        const response = await asReviewer().delete("/api/reviews/3");

        expect(response.status).toBe(200);
        expect(reviewServiceMock.deleteReview).toHaveBeenCalledWith(3, reviewer.id);
    });

    it("does not expose database failures", async () => {
        reviewServiceMock.getDishRating.mockRejectedValue(
            new Error("private database detail")
        );

        const response = await request(app).get("/api/dishes/2/ratings");

        expect(response.status).toBe(500);
        expect(JSON.stringify(response.body)).not.toContain("private database detail");
    });
});
