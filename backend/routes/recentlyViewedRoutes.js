const express = require("express");

const {
    createRecentlyViewedController
} = require("../controllers/recentlyViewedController");

const authenticateToken = require("../middleware/authenticateToken");

function createRecentlyViewedRouter(recentlyViewedService) {
    const controller = createRecentlyViewedController(
        recentlyViewedService
    );

    const router = express.Router();

    router.get("/", authenticateToken, controller.getRecentlyViewed);

    router.post("/:dishId", authenticateToken, controller.addRecentlyViewed);

    return router;
}

module.exports = { createRecentlyViewedRouter };
