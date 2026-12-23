const express = require("express");

const {
    getAllDishes,
    getDishById,
    createDishController
} = require("../controllers/dishController");

const router = express.Router();

router.get("/", getAllDishes);

router.get("/:id", getDishById);

function createDishRouter(dishService) {
    const injectedController = createDishController(dishService);
    const injectedRouter = express.Router();

    injectedRouter.get("/", injectedController.getAllDishes);
    injectedRouter.get("/:id", injectedController.getDishById);

    return injectedRouter;
}

module.exports = router;
module.exports.createDishRouter = createDishRouter;
