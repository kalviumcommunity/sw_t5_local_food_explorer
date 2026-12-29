const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../services/authService");

function authenticateToken(req, res, next) {
    const authorization = req.get("authorization");
    const match = authorization && authorization.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            success: false,
            message: "Authentication token required"
        });
    }

    let secret;
    try {
        secret = getJwtSecret();
    } catch (error) {
        console.error("JWT authentication is not configured");
        return res.status(500).json({
            success: false,
            message: "Authentication service is unavailable"
        });
    }

    try {
        const payload = jwt.verify(match[1], secret, {
            algorithms: ["HS256"]
        });

        if (
            typeof payload !== "object" ||
            !/^[1-9]\d*$/.test(payload.sub) ||
            !Number.isSafeInteger(Number(payload.sub)) ||
            typeof payload.name !== "string" ||
            typeof payload.email !== "string"
        ) {
            throw new Error("Invalid token payload");
        }

        req.user = {
            id: Number(payload.sub),
            name: payload.name,
            email: payload.email
        };
        return next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token"
        });
    }
}

module.exports = authenticateToken;
