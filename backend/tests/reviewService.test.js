import { beforeEach, describe, expect, it, vi } from "vitest";

process.env.DB_HOST = "localhost";
process.env.DB_PORT = "5432";
process.env.DB_NAME = "local_food";
process.env.DB_USER = "postgres";
process.env.DB_PASSWORD = "test-only-placeholder";

const { pool } = require("../config/db");
const {
    createReview,
    getDishReviews,
    getDishRating,
    updateReview,
    deleteReview
} = require("../services/reviewService");

describe("dish review service", () => {
    beforeEach(() => {
        vi.spyOn(pool, "query").mockReset();
    });

    it("inserts a rating and review with parameterized values", async () => {
        pool.query.mockResolvedValueOnce({ rows: [{ id: 1, rating: 5 }] });

        const result = await createReview({
            dishId: 2,
            userId: 8,
            rating: 5,
            review: "Excellent"
        });

        expect(pool.query.mock.calls[0][0]).toContain("INSERT INTO dish_reviews");
        expect(pool.query.mock.calls[0][1]).toEqual([2, 8, 5, "Excellent"]);
        expect(result).toEqual({ id: 1, rating: 5 });
    });

    it("returns the average rating and review count from PostgreSQL", async () => {
        pool.query.mockResolvedValueOnce({
            rows: [{ dish_id: 2, average_rating: "4.25", review_count: 4 }]
        });

        const result = await getDishRating(2);

        expect(pool.query.mock.calls[0][0]).toContain("AVG(r.rating)");
        expect(pool.query.mock.calls[0][0]).toContain("COUNT(r.id)");
        expect(pool.query.mock.calls[0][1]).toEqual([2]);
        expect(result.average_rating).toBe("4.25");
    });

    it("lists reviews in newest-first order and distinguishes missing dishes", async () => {
        pool.query.mockResolvedValueOnce({
            rows: [{
                dish_id: 2,
                id: 1,
                rating: 5,
                reviewer_name: "Ravi"
            }]
        });
        pool.query.mockResolvedValueOnce({ rows: [] });

        expect(await getDishReviews(2)).toEqual([{
            id: 1,
            rating: 5,
            reviewer_name: "Ravi"
        }]);
        expect(pool.query.mock.calls[0][0]).toContain("ORDER BY r.created_at DESC");
        expect(await getDishReviews(999)).toBeNull();
    });

    it("updates only the review owned by the requesting user", async () => {
        pool.query.mockResolvedValueOnce({ rows: [{ id: 1, rating: 4 }] });

        await updateReview({
            reviewId: 1,
            userId: 8,
            rating: 4,
            review: undefined
        });

        expect(pool.query.mock.calls[0][0]).toContain("WHERE id = $1 AND user_id = $2");
        expect(pool.query.mock.calls[0][1]).toEqual([1, 8, 4]);
    });

    it("deletes only the review owned by the requesting user", async () => {
        pool.query.mockResolvedValueOnce({ rowCount: 1 });

        expect(await deleteReview(1, 8)).toBe(true);
        expect(pool.query.mock.calls[0][0]).toContain("WHERE id = $1 AND user_id = $2");
        expect(pool.query.mock.calls[0][1]).toEqual([1, 8]);
    });
});
