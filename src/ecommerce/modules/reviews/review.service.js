const mongoose = require("mongoose");
const Review = require("./review.model");
const Product = require("../products/product.model");
const { reviewDTO, reviewListDTO } = require("./review.dto");
const { ConflictError, ForbiddenError, NotFoundError } = require("../../../utils/errors");

const getProductQuery = (productId) => {
    return mongoose.Types.ObjectId.isValid(productId) && productId.length === 24
        ? { _id: productId, isActive: true }
        : { slug: productId, isActive: true };
};

const getSortOptions = (sort) => {
    const sorts = {
        newest: { createdAt: -1 },
        highest: { rating: -1, createdAt: -1 },
        lowest: { rating: 1, createdAt: -1 },
    };

    return sorts[sort] || sorts.newest;
};

const recalculateProductRating = async (productId) => {
    const [ratingSummary] = await Review.aggregate([
        { $match: { product: productId, isActive: true } },
        {
            $group: {
                _id: "$product",
                averageRating: { $avg: "$rating" },
                reviewCount: { $sum: 1 },
            },
        },
    ]);

    await Product.findByIdAndUpdate(productId, {
        averageRating: ratingSummary ? Number(ratingSummary.averageRating.toFixed(1)) : 0,
        reviewCount: ratingSummary ? ratingSummary.reviewCount : 0,
    });
};

const getProductReviews = async (productId, filters = {}) => {
    const product = await Product.findOne(getProductQuery(productId));

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    const page = Number(filters.page) || 1;
    const limit = Math.min(Number(filters.limit) || 20, 50);
    const skip = (page - 1) * limit;
    const query = { product: product._id, isActive: true };

    if (filters.rating) {
        query.rating = Number(filters.rating);
    }

    const [reviews, total] = await Promise.all([
        Review.find(query).sort(getSortOptions(filters.sort)).skip(skip).limit(limit),
        Review.countDocuments(query),
    ]);

    return {
        product: {
            id: product._id,
            name: product.name,
            slug: product.slug,
            averageRating: product.averageRating,
            reviewCount: product.reviewCount,
        },
        reviews: reviewListDTO(reviews),
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    };
};

const createReview = async (user, reviewData) => {
    const product = await Product.findOne({ _id: reviewData.productId, isActive: true });

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    const existingReview = await Review.findOne({
        product: product._id,
        userId: user._id,
    });

    if (existingReview) {
        throw new ConflictError("You have already reviewed this product");
    }

    const review = await Review.create({
        product: product._id,
        userId: user._id,
        userName: user.fullName || `${user.firstName} ${user.lastName}`,
        rating: reviewData.rating,
        title: reviewData.title,
        comment: reviewData.comment,
    });

    await recalculateProductRating(product._id);

    return reviewDTO(review);
};

const updateReview = async (user, reviewId, updateData) => {
    const review = await Review.findById(reviewId);

    if (!review || !review.isActive) {
        throw new NotFoundError("Review not found");
    }

    if (review.userId.toString() !== user._id.toString()) {
        throw new ForbiddenError("You can only update your own review");
    }

    Object.assign(review, updateData);
    await review.save();
    await recalculateProductRating(review.product);

    return reviewDTO(review);
};

const deleteReview = async (user, reviewId) => {
    const review = await Review.findById(reviewId);

    if (!review || !review.isActive) {
        throw new NotFoundError("Review not found");
    }

    if (review.userId.toString() !== user._id.toString()) {
        throw new ForbiddenError("You can only delete your own review");
    }

    review.isActive = false;
    await review.save();
    await recalculateProductRating(review.product);

    return reviewDTO(review);
};

module.exports = {
    getProductReviews,
    createReview,
    updateReview,
    deleteReview,
};
