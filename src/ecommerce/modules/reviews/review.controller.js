const reviewService = require("./review.service");
const reviewValidation = require("./review.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoQueryParams } = require("../../../utils/validation");

// @desc    Get public reviews for a product
// @route   GET /api/ecommerce/reviews/products/:productId
// @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
    reviewValidation.validateReviewQuery(req.query);

    const result = await reviewService.getProductReviews(req.params.productId, req.query);

    res.status(200).json({
        status: "success",
        results: result.reviews.length,
        data: result,
    });
});

// @desc    Create a review for a product
// @route   POST /api/ecommerce/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
    reviewValidation.validateCreateReview(req.body);

    const review = await reviewService.createReview(req.user, req.body);

    res.status(201).json({
        status: "success",
        message: "Review created successfully",
        data: {
            review,
        },
    });
});

// @desc    Update own review
// @route   PATCH /api/ecommerce/reviews/:reviewId
// @access  Private
const updateReview = asyncHandler(async (req, res) => {
    validateObjectId(req.params.reviewId, "Review ID");
    reviewValidation.validateUpdateReview(req.body);

    const review = await reviewService.updateReview(req.user, req.params.reviewId, req.body);

    res.status(200).json({
        status: "success",
        message: "Review updated successfully",
        data: {
            review,
        },
    });
});

// @desc    Delete own review
// @route   DELETE /api/ecommerce/reviews/:reviewId
// @access  Private
const deleteReview = asyncHandler(async (req, res) => {
    validateObjectId(req.params.reviewId, "Review ID");
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/reviews/:reviewId");

    const review = await reviewService.deleteReview(req.user, req.params.reviewId);

    res.status(200).json({
        status: "success",
        message: "Review deleted successfully",
        data: {
            review,
        },
    });
});

module.exports = {
    getProductReviews,
    createReview,
    updateReview,
    deleteReview,
};
