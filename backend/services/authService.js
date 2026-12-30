const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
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
            jwtid: user.sessionId,
            expiresIn: process.env.JWT_EXPIRES_IN || "1h"
        }
    );
}

async function register({ name, email, password }) {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, role, created_at`,
        [name, email, passwordHash]
    );

    return result.rows[0];
}

async function login({ email, password }) {
    const result = await pool.query(
        `SELECT id, name, email, role, password_hash
         FROM users
         WHERE email = $1`,
        [email]
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return null;
    }

    const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };
    const sessionId = crypto.randomUUID();
    const token = createToken({ ...safeUser, sessionId });
    const { exp } = jwt.decode(token);

    await pool.query(
        `INSERT INTO user_sessions (id, user_id, expires_at)
         VALUES ($1, $2, to_timestamp($3))`,
        [sessionId, user.id, exp]
    );

    return { token, user: safeUser };
}

async function getActiveSession(userId, sessionId) {
    const result = await pool.query(
        `SELECT u.id, u.name, u.email, u.role
         FROM user_sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = $1 AND s.user_id = $2
           AND s.revoked_at IS NULL AND s.expires_at > now()`,
        [sessionId, userId]
    );

    return result.rows[0] || null;
}

async function logout(userId, sessionId) {
    const result = await pool.query(
        `UPDATE user_sessions
         SET revoked_at = now()
         WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL
         RETURNING id`,
        [sessionId, userId]
    );

    return result.rowCount === 1;
}

function getMailer() {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) {
        throw new Error("SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM must be configured");
    }

    const port = Number(SMTP_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("SMTP_PORT must be an integer between 1 and 65535");
    }

    return nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: SMTP_USER, pass: SMTP_PASSWORD }
    });
}

async function requestPasswordReset(email) {
    const result = await pool.query(
        "SELECT id, email FROM users WHERE email = $1",
        [email]
    );
    const user = result.rows[0];
    if (!user) {
        return false;
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await pool.query(
        `UPDATE password_reset_tokens
         SET used_at = now()
         WHERE user_id = $1 AND used_at IS NULL`,
        [user.id]
    );
    await pool.query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)`,
        [user.id, tokenHash, expiresAt]
    );

    try {
        const resetUrl = process.env.PASSWORD_RESET_URL
            ? new URL(process.env.PASSWORD_RESET_URL)
            : null;
        if (
            resetUrl &&
            (!["https:", "http:"].includes(resetUrl.protocol) ||
                (resetUrl.protocol === "http:" &&
                    !["localhost", "127.0.0.1"].includes(resetUrl.hostname)))
        ) {
            throw new Error("PASSWORD_RESET_URL must use HTTPS except for localhost");
        }
        resetUrl?.searchParams.set("token", token);
        const resetDetails = resetUrl
            ? `Use this link within 30 minutes to reset your password: ${resetUrl.toString()}`
            : `Your password reset token is ${token}. Submit it to POST /api/auth/password-reset/confirm with your new password within 30 minutes.`;
        await getMailer().sendMail({
            from: process.env.SMTP_FROM,
            to: user.email,
            subject: "Reset your Local Food Explorer password",
            text: resetDetails
        });
    } catch (error) {
        await pool.query(
            `UPDATE password_reset_tokens
             SET used_at = now()
             WHERE token_hash = $1 AND used_at IS NULL`,
            [tokenHash]
        );
        throw error;
    }

    return true;
}

async function resetPassword({ token, password }) {
    const passwordHash = await bcrypt.hash(password, 12);
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const result = await pool.query(
        `WITH valid_token AS (
            SELECT user_id
            FROM password_reset_tokens
            WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()
            FOR UPDATE
         ), updated_user AS (
            UPDATE users
            SET password_hash = $2
            WHERE id = (SELECT user_id FROM valid_token)
            RETURNING id
         ), consumed_token AS (
            UPDATE password_reset_tokens
            SET used_at = now()
            WHERE token_hash = $1 AND used_at IS NULL
              AND user_id = (SELECT id FROM updated_user)
         ), revoked_sessions AS (
            UPDATE user_sessions
            SET revoked_at = now()
            WHERE user_id = (SELECT id FROM updated_user)
              AND revoked_at IS NULL
         )
         SELECT id FROM updated_user`,
        [tokenHash, passwordHash]
    );

    return result.rows.length === 1;
}

module.exports = {
    register,
    login,
    createToken,
    getJwtSecret,
    getActiveSession,
    logout,
    requestPasswordReset,
    resetPassword
};
