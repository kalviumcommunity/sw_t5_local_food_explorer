const jwt = require("jsonwebtoken");
const defaultAuthService = require("../services/authService");

function createAuthenticateToken(authService = defaultAuthService) {
    return async function authenticateToken(req, res, next) {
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
            secret = authService.getJwtSecret();
        } catch (error) {
            console.error("JWT authentication is not configured");
            return res.status(500).json({
                success: false,
                message: "Authentication service is unavailable"
            });
        }

        let payload;
        try {
            payload = jwt.verify(match[1], secret, {
                algorithms: ["HS256"]
            });
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token"
            });
        }

        if (
            typeof payload !== "object" ||
            !/^[1-9]\d*$/.test(payload.sub) ||
            !Number.isSafeInteger(Number(payload.sub)) ||
            typeof payload.jti !== "string" ||
            payload.jti.length > 100
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token"
            });
        }

        try {
            const user = await authService.getActiveSession(
                Number(payload.sub),
                payload.jti
            );
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid or expired authentication token"
                });
            }

            req.user = user;
            req.authSessionId = payload.jti;
            return next();
        } catch (error) {
            console.error("Unable to validate authentication session");
            return res.status(500).json({
                success: false,
                message: "Authentication service is unavailable"
            });
        }
    };
}

const authenticateToken = createAuthenticateToken();

module.exports = authenticateToken;
module.exports.createAuthenticateToken = createAuthenticateToken;

function requireRole(...roles) {
    return function checkRole(req, res, next) {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action"
            });
        }

        return next();
    };
}

module.exports.requireRole = requireRole;
