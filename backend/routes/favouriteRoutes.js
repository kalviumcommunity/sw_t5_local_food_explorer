const express = require("express");

const {
    createFavouriteController
} = require("../controllers/favouriteController");

const authenticateToken = require("../middleware/authenticateToken");

function createFavouriteRouter(favouriteService) {
    const controller = createFavouriteController(favouriteService);
    const router = express.Router();

    router.get("/", authenticateToken, controller.getFavourites);

    router.post("/:dishId", authenticateToken, controller.addFavourite);

    router.delete("/:dishId", authenticateToken, controller.removeFavourite);

    return router;
}

module.exports = { createFavouriteRouter };