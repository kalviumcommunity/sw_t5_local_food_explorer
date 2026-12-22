const express = require("express");

const {
    getAllDishes,
    getDishById
} = require("../controllers/dishController");

const router = express.Router();

router.get("/", getAllDishes);

router.get("/:id", getDishById);

module.exports = router;