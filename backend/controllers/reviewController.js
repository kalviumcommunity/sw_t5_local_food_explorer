const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/;
const MAX_REVIEW_LENGTH = 2000;

function parsePositiveInteger(value) {
    if (
        typeof value !== "string" ||
        !POSITIVE_INTEGER_PATTERN.test(value) ||
        !Number.isSafeInteger(Number(value))
    ) {
        return null;
    }

    return Number(value);
}

function isBodyObject(body) {
    return body !== null && typeof body === "object" && !Array.isArray(body);
}

function normalizeReview(value, allowNull = false) {
    if (allowNull && value === null) {
        return null;
    }
    if (
        typeof value !== "string" ||
        value.trim().length === 0 ||
        value.trim().length > MAX_REVIEW_LENGTH
    ) {
        return undefined;
    }

    return value.trim();
}

function validRating(rating) {
    return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}

function createReviewController(reviewService) {
    async function createReview(req, res) {
        const dishId = parsePositiveInteger(req.params.dishId);
        const body = req.body;

        if (
            dishId === null ||
            !isBodyObject(body) ||
            Object.keys(body).some((key) => !["rating", "review"].includes(key)) ||
            !validRating(body.rating) ||
            (body.review !== undefined && normalizeReview(body.review, true) === undefined)
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a dish ID, an integer rating from 1 to 5, and an optional non-empty review of at most 2000 characters"
            });
        }

        try {
            const review = await reviewService.createReview({
                dishId,
                userId: req.user.id,
                rating: body.rating,
                review: body.review === undefined
                    ? null
                    : normalizeReview(body.review, true)
            });
            return res.status(201).json({ success: true, data: review });
        } catch (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    success: false,
                    message: "You have already rated this dish"
                });
            }
            if (error.code === "23503") {
                return res.status(404).json({
                    success: false,
                    message: "Dish not found"
                });
            }

            console.error("Unable to create dish review");
            return res.status(500).json({
                success: false,
                message: "Unable to submit review"
            });
        }
    }

    async function getDishReviews(req, res) {
        const dishId = parsePositiveInteger(req.params.dishId);
        if (dishId === null) {
            return res.status(400).json({
                success: false,
                message: "Dish ID must be a positive integer"
            });
        }

        try {
            const reviews = await reviewService.getDishReviews(dishId);
            if (reviews === null) {
                return res.status(404).json({
                    success: false,
                    message: "Dish not found"
                });
            }

            return res.status(200).json({ success: true, data: reviews });
        } catch (error) {
            console.error("Unable to retrieve dish reviews");
            return res.status(500).json({
                success: false,
                message: "Unable to retrieve reviews"
            });
        }
    }

    async function getDishRating(req, res) {
        const dishId = parsePositiveInteger(req.params.dishId);
        if (dishId === null) {
            return res.status(400).json({
                success: false,
                message: "Dish ID must be a positive integer"
            });
        }

        try {
            const rating = await reviewService.getDishRating(dishId);
            if (!rating) {
                return res.status(404).json({
                    success: false,
                    message: "Dish not found"
                });
            }

            return res.status(200).json({ success: true, data: rating });
        } catch (error) {
            console.error("Unable to calculate dish rating");
            return res.status(500).json({
                success: false,
                message: "Unable to retrieve dish rating"
            });
        }
    }

    async function getReviewById(req, res) {
        const reviewId = parsePositiveInteger(req.params.reviewId);
        if (reviewId === null) {
            return res.status(400).json({
                success: false,
                message: "Review ID must be a positive integer"
            });
        }

        try {
            const review = await reviewService.getReviewById(reviewId);
            if (!review) {
                return res.status(404).json({
                    success: false,
                    message: "Review not found"
                });
            }

            return res.status(200).json({ success: true, data: review });
        } catch (error) {
            console.error("Unable to retrieve review");
            return res.status(500).json({
                success: false,
                message: "Unable to retrieve review"
            });
        }
    }

    async function updateReview(req, res) {
        const reviewId = parsePositiveInteger(req.params.reviewId);
        const body = req.body;
        const keys = isBodyObject(body) ? Object.keys(body) : [];
        const review = body && Object.hasOwn(body, "review")
            ? normalizeReview(body.review, true)
            : undefined;

        if (
            reviewId === null ||
            !isBodyObject(body) ||
            keys.length === 0 ||
            keys.some((key) => !["rating", "review"].includes(key)) ||
            (Object.hasOwn(body, "rating") && !validRating(body.rating)) ||
            (Object.hasOwn(body, "review") && review === undefined)
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a rating from 1 to 5 and/or a non-empty review of at most 2000 characters"
            });
        }

        try {
            const updated = await reviewService.updateReview({
                reviewId,
                userId: req.user.id,
                rating: body.rating,
                review
            });
            if (!updated) {
                return res.status(404).json({
                    success: false,
                    message: "Review not found"
                });
            }

            return res.status(200).json({ success: true, data: updated });
        } catch (error) {
            console.error("Unable to update review");
            return res.status(500).json({
                success: false,
                message: "Unable to update review"
            });
        }
    }

    async function deleteReview(req, res) {
        const reviewId = parsePositiveInteger(req.params.reviewId);
        if (reviewId === null) {
            return res.status(400).json({
                success: false,
                message: "Review ID must be a positive integer"
            });
        }

        try {
            const deleted = await reviewService.deleteReview(
                reviewId,
                req.user.id
            );
            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    message: "Review not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Review deleted"
            });
        } catch (error) {
            console.error("Unable to delete review");
            return res.status(500).json({
                success: false,
                message: "Unable to delete review"
            });
        }
    }

    return {
        createReview,
        getDishReviews,
        getDishRating,
        getReviewById,
        updateReview,
        deleteReview
    };
}

module.exports = { createReviewController };
