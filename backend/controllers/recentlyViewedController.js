function createRecentlyViewedController(recentlyViewedService) {
    async function addRecentlyViewed(req, res) {
        const dishId = Number(req.params.dishId);

        if (!Number.isSafeInteger(dishId) || dishId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid dish ID"
            });
        }

        try {
            const viewed = await recentlyViewedService.addRecentlyViewed(
                req.user.id,
                dishId
            );

            return res.status(200).json({
                success: true,
                data: viewed
            });
        } catch (error) {
            if (error.code === "23503") {
                return res.status(404).json({
                    success: false,
                    message: "Dish not found"
                });
            }

            console.error("Unable to record viewed dish");

            return res.status(500).json({
                success: false,
                message: "Unable to record viewed dish"
            });
        }
    }

    async function getRecentlyViewed(req, res) {
        try {
            const dishes = await recentlyViewedService.getRecentlyViewed(
                req.user.id
            );

            return res.status(200).json({
                success: true,
                data: dishes
            });
        } catch (error) {
            console.error("Unable to fetch recently viewed dishes");

            return res.status(500).json({
                success: false,
                message: "Unable to fetch recently viewed dishes"
            });
        }
    }

    return {
        addRecentlyViewed,
        getRecentlyViewed
    };
}

module.exports = { createRecentlyViewedController };
