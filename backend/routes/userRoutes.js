const express = require("express");

const { createUserController } = require("../controllers/userController");
const { createAuthenticateToken, requireRole } = require("../middleware/authenticateToken");
const defaultAuthService = require("../services/authService");

function createUserRouter(userService, authService = defaultAuthService) {
    const controller = createUserController(userService);
    const authenticateToken = createAuthenticateToken(authService);
    const router = express.Router();

    router.get("/", authenticateToken, requireRole("admin"), controller.listUsers);
    router.get("/profile", authenticateToken, controller.getProfile);

    router.patch("/profile", authenticateToken, controller.updateProfile);

    return router;
}

module.exports = { createUserRouter };