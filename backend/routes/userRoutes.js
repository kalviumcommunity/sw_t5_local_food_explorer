const express = require("express");

const { createUserController } = require("../controllers/userController");
const authenticateToken = require("../middleware/authenticateToken");

function createUserRouter(userService) {
    const controller = createUserController(userService);
    const router = express.Router();

    router.get("/profile", authenticateToken, controller.getProfile);

    router.patch("/profile", authenticateToken, controller.updateProfile);

    return router;
}

module.exports = { createUserRouter };