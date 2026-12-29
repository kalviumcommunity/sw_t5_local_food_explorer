const { pool } = require("../config/db");

async function addFavourite(userId, dishId) {
    const result = await pool.query(
        `INSERT INTO favourites (user_id, dish_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, dish_id) DO NOTHING
         RETURNING *`,
        [userId, dishId]
    );

    return result.rows[0] || null;
}

async function removeFavourite(userId, dishId) {
    const result = await pool.query(
        `DELETE FROM favourites
         WHERE user_id = $1 AND dish_id = $2
         RETURNING *`,
        [userId, dishId]
    );

    return result.rows[0] || null;
}

async function getFavourites(userId) {
    const result = await pool.query(
        `SELECT
            dishes.id,
            dishes.name,
            dishes.description,
            dishes.image_url AS "imageUrl",
            dishes.estimated_price AS budget,
            states.name AS state,
            categories.name AS category
         FROM favourites
         JOIN dishes ON dishes.id = favourites.dish_id
         JOIN states ON states.id = dishes.state_id
         JOIN categories ON categories.id = dishes.category_id
         WHERE favourites.user_id = $1
         ORDER BY favourites.created_at DESC`,
        [userId]
    );

    return result.rows;
}

module.exports = {
    addFavourite,
    removeFavourite,
    getFavourites
};