const dishes = [
    {
        id: 1,
        name: "Hyderabadi Biryani",
        state: "Telangana",
        category: "Rice",
        budget: 250
    },
    {
        id: 2,
        name: "Masala Dosa",
        state: "Karnataka",
        category: "Breakfast",
        budget: 80
    }
];

const getAllDishes = (req, res) => {
    res.status(200).json({
        success: true,
        data: dishes
    });
};

const getDishById = (req, res) => {
    const dish = dishes.find(
        item => item.id === Number(req.params.id)
    );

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
};

module.exports = {
    getAllDishes,
    getDishById
};