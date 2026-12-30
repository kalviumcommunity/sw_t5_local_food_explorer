const { pool } = require("../config/db");

async function createReview({ dishId, userId, rating, review }) {
    const result = await pool.query(
        `INSERT INTO dish_reviews (dish_id, user_id, rating, review)
         VALUES ($1, $2, $3, $4)
         RETURNING id, dish_id, rating, review, created_at, updated_at`,
        [dishId, userId, rating, review]
    );

    return result.rows[0];
}

async function getDishReviews(dishId) {
    const result = await pool.query(
        `SELECT d.id AS dish_id,
                r.id, r.rating, r.review, r.created_at, r.updated_at,
                u.name AS reviewer_name
         FROM dishes d
         LEFT JOIN dish_reviews r ON r.dish_id = d.id
         LEFT JOIN users u ON u.id = r.user_id
         WHERE d.id = $1
         ORDER BY r.created_at DESC NULLS LAST, r.id DESC`,
        [dishId]
    );

    if (result.rows.length === 0) {
        return null;
    }

    return result.rows
        .filter((row) => row.id !== null)
        .map(({ dish_id, ...review }) => review);
}

async function getDishRating(dishId) {
    const result = await pool.query(
        `SELECT d.id AS dish_id,
                ROUND(AVG(r.rating)::numeric, 2) AS average_rating,
                COUNT(r.id)::integer AS review_count
         FROM dishes d
         LEFT JOIN dish_reviews r ON r.dish_id = d.id
         WHERE d.id = $1
         GROUP BY d.id`,
        [dishId]
    );

    return result.rows[0] || null;
}

async function getReviewById(reviewId) {
    const result = await pool.query(
        `SELECT r.id, r.dish_id, r.rating, r.review,
                r.created_at, r.updated_at, u.name AS reviewer_name
         FROM dish_reviews r
         JOIN users u ON u.id = r.user_id
         WHERE r.id = $1`,
        [reviewId]
    );

    return result.rows[0] || null;
}

async function updateReview({ reviewId, userId, rating, review }) {
    const updates = [];
    const values = [reviewId, userId];

    if (rating !== undefined) {
        values.push(rating);
        updates.push(`rating = $${values.length}`);
    }
    if (review !== undefined) {
        values.push(review);
        updates.push(`review = $${values.length}`);
    }

    updates.push("updated_at = now()");

    const result = await pool.query(
        `UPDATE dish_reviews
         SET ${updates.join(", ")}
         WHERE id = $1 AND user_id = $2
         RETURNING id, dish_id, rating, review, created_at, updated_at`,
        values
    );

    return result.rows[0] || null;
}

async function deleteReview(reviewId, userId) {
    const result = await pool.query(
        `DELETE FROM dish_reviews
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [reviewId, userId]
    );

    return result.rowCount === 1;
}

module.exports = {
    createReview,
    getDishReviews,
    getDishRating,
    getReviewById,
    updateReview,
    deleteReview
};
