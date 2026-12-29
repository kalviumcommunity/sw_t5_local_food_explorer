const { pool } = require("../config/db");

async function getProfile(userId) {
    const result = await pool.query(
        `SELECT id, name, email, created_at
         FROM users
         WHERE id = $1`,
        [userId]
    );

    return result.rows[0] || null;
}

async function updateProfile(userId, name) {
    const result = await pool.query(
        `UPDATE users
         SET name = $1
         WHERE id = $2
         RETURNING id, name, email, created_at`,
        [name, userId]
    );

    return result.rows[0] || null;
}

module.exports = {
    getProfile,
    updateProfile
};