const express = require("express");
const { createAuthController } = require("../controllers/authController");
const { createAuthenticateToken } = require("../middleware/authenticateToken");

function createAuthRouter(authService) {
    const controller = createAuthController(authService);
    const authenticateToken = createAuthenticateToken(authService);
    const router = express.Router();

    router.post("/register", controller.register);
    router.post("/login", controller.login);
    router.post("/password-reset", controller.requestPasswordReset);
    router.post("/password-reset/confirm", controller.resetPassword);
    router.get("/me", authenticateToken, controller.getCurrentUser);
    router.post("/logout", authenticateToken, controller.logout);

    return router;
}

module.exports = { createAuthRouter };
