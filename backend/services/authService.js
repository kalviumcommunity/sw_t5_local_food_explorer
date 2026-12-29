const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
        throw new Error("JWT_SECRET must be set to at least 32 bytes");
    }

    return secret;
}

function createToken(user) {
    return jwt.sign(
        { name: user.name, email: user.email },
        getJwtSecret(),
        {
            algorithm: "HS256",
            subject: String(user.id),
            expiresIn: process.env.JWT_EXPIRES_IN || "1h"
        }
    );
}

async function register({ name, email, password }) {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, created_at`,
        [name, email, passwordHash]
    );

    return result.rows[0];
}

async function login({ email, password }) {
    const result = await pool.query(
        `SELECT id, name, email, password_hash
         FROM users
         WHERE email = $1`,
        [email]
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return null;
    }

    const safeUser = { id: user.id, name: user.name, email: user.email };
    return { token: createToken(safeUser), user: safeUser };
}

module.exports = { register, login, createToken, getJwtSecret };
