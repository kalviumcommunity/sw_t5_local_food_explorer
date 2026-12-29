function createFavouriteController(favouriteService) {
    async function addFavourite(req, res) {
        const dishId = Number(req.params.dishId);

        if (!Number.isSafeInteger(dishId) || dishId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid dish ID"
            });
        }

        try {
            const favourite = await favouriteService.addFavourite(
                req.user.id,
                dishId
            );

            if (!favourite) {
                return res.status(409).json({
                    success: false,
                    message: "Dish already in favourites"
                });
            }

            return res.status(201).json({
                success: true,
                data: favourite
            });
        } catch (error) {
            if (error.code === "23503") {
                return res.status(404).json({
                    success: false,
                    message: "Dish not found"
                });
            }

            console.error("Unable to add favourite");

            return res.status(500).json({
                success: false,
                message: "Unable to add favourite"
            });
        }
    }

    async function removeFavourite(req, res) {
        const dishId = Number(req.params.dishId);

        if (!Number.isSafeInteger(dishId) || dishId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid dish ID"
            });
        }

        try {
            const favourite = await favouriteService.removeFavourite(
                req.user.id,
                dishId
            );

            if (!favourite) {
                return res.status(404).json({
                    success: false,
                    message: "Favourite not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Favourite removed"
            });
        } catch (error) {
            console.error("Unable to remove favourite");

            return res.status(500).json({
                success: false,
                message: "Unable to remove favourite"
            });
        }
    }

    async function getFavourites(req, res) {
        try {
            const favourites = await favouriteService.getFavourites(
                req.user.id
            );

            return res.status(200).json({
                success: true,
                data: favourites
            });
        } catch (error) {
            console.error("Unable to fetch favourites");

            return res.status(500).json({
                success: false,
                message: "Unable to fetch favourites"
            });
        }
    }

    return {
        addFavourite,
        removeFavourite,
        getFavourites
    };
}

module.exports = { createFavouriteController };