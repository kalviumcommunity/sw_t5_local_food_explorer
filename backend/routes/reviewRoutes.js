const express = require("express");
const { createReviewController } = require("../controllers/reviewController");
const { createAuthenticateToken } = require("../middleware/authenticateToken");
const defaultAuthService = require("../services/authService");

function createReviewRouter(
    reviewService,
    authService = defaultAuthService
) {
    const controller = createReviewController(reviewService);
    const authenticateToken = createAuthenticateToken(authService);
    const router = express.Router();

    router.get("/dishes/:dishId/reviews", controller.getDishReviews);
    router.get("/dishes/:dishId/ratings", controller.getDishRating);
    router.get("/reviews/:reviewId", controller.getReviewById);
    router.post(
        "/dishes/:dishId/reviews",
        authenticateToken,
        controller.createReview
    );
    router.patch(
        "/reviews/:reviewId",
        authenticateToken,
        controller.updateReview
    );
    router.delete(
        "/reviews/:reviewId",
        authenticateToken,
        controller.deleteReview
    );

    return router;
}

module.exports = { createReviewRouter };
