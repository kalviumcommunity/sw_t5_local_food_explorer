const express = require("express");
const { createAuthController } = require("../controllers/authController");
const authenticateToken = require("../middleware/authenticateToken");

function createAuthRouter(authService) {
    const controller = createAuthController(authService);
    const router = express.Router();

    router.post("/register", controller.register);
    router.post("/login", controller.login);
    router.get("/me", authenticateToken, controller.getCurrentUser);

    return router;
}

module.exports = { createAuthRouter };
