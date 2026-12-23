function createDishController(dishService) {
    const getAllDishes = async (req, res) => {
    try {
        const dishes = await dishService.getAllDishes(req.query);
        res.status(200).json({
            success: true,
            data: dishes
        });
    } catch (error) {
        if (
            error.message.includes("must be") ||
            error.message.includes("less than or equal")
        ) {
            return res.status(400).json({ 
                success: false,
                message: error.message
            });
        }

        console.error("Dish query failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve dishes"
        });
    }
};

    const getDishById = async (req, res) => {
    const id = req.params.id;

    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
        return res.status(400).json({
            success: false,
            message: "Dish ID must be a positive integer"
        });
    }

    try {
        const dish = await dishService.getDishById(Number(id));

        if (!dish) {
            return res.status(404).json({
                success: false,
                message: "Dish not found"
            });
        }

        res.status(200).json({
            success: true,
            data: dish
        });
    } catch (error) {
        console.error("Dish lookup failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve dish"
        });
    }
};

    return { getAllDishes, getDishById };
}

const defaultController = createDishController(require("../services/dishService"));

module.exports = {
    ...defaultController,
    createDishController
};