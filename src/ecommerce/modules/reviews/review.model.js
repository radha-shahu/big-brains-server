const mongoose = require("mongoose");
const { ecommerceConnection } = require("../../config/db");

const reviewSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "EcommerceProduct",
            required: [true, "Product is required"],
            index: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, "User is required"],
            index: true,
        },
        userName: {
            type: String,
            required: [true, "User name is required"],
            trim: true,
        },
        rating: {
            type: Number,
            required: [true, "Rating is required"],
            min: [1, "Rating must be at least 1"],
            max: [5, "Rating cannot exceed 5"],
        },
        title: {
            type: String,
            trim: true,
            maxlength: [120, "Review title cannot exceed 120 characters"],
        },
        comment: {
            type: String,
            required: [true, "Review comment is required"],
            trim: true,
            maxlength: [2000, "Review comment cannot exceed 2000 characters"],
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

reviewSchema.index({ product: 1, userId: 1 }, { unique: true, partialFilterExpression: { isActive: true } });
reviewSchema.index({ rating: -1, createdAt: -1 });

module.exports = ecommerceConnection.model("EcommerceReview", reviewSchema, "reviews");
