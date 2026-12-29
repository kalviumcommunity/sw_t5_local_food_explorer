const { pool } = require("../config/db");

async function addRecentlyViewed(userId, dishId) {
    const result = await pool.query(
        `INSERT INTO recently_viewed (user_id, dish_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, dish_id)
         DO UPDATE SET viewed_at = now()
         RETURNING *`,
        [userId, dishId]
    );

    return result.rows[0];
}

async function getRecentlyViewed(userId) {
    const result = await pool.query(
        `SELECT
            dishes.id,
            dishes.name,
            dishes.description,
            dishes.image_url AS "imageUrl",
            dishes.estimated_price AS budget,
            states.name AS state,
            categories.name AS category,
            recently_viewed.viewed_at
         FROM recently_viewed
         JOIN dishes ON dishes.id = recently_viewed.dish_id
         JOIN states ON states.id = dishes.state_id
         JOIN categories ON categories.id = dishes.category_id
         WHERE recently_viewed.user_id = $1
         ORDER BY recently_viewed.viewed_at DESC`,
        [userId]
    );

    return result.rows;
}

module.exports = {
    addRecentlyViewed,
    getRecentlyViewed
};
