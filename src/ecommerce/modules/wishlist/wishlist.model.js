const mongoose = require("mongoose");
const { ecommerceConnection } = require("../../config/db");

const wishlistItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "EcommerceProduct",
            required: [true, "Product is required"],
        },
        productName: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },
        productSlug: {
            type: String,
            required: [true, "Product slug is required"],
            trim: true,
        },
        productImage: {
            url: {
                type: String,
                trim: true,
            },
            altText: {
                type: String,
                trim: true,
            },
        },
        price: {
            type: Number,
            required: [true, "Product price is required"],
            min: [0, "Product price cannot be negative"],
        },
        stockStatus: {
            type: String,
            enum: ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"],
            required: [true, "Stock status is required"],
        },
        averageRating: {
            type: Number,
            min: 0,
            max: 5,
            default: 0,
        },
        reviewCount: {
            type: Number,
            min: 0,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const wishlistSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, "User is required"],
            unique: true,
            index: true,
        },
        items: {
            type: [wishlistItemSchema],
            default: [],
        },
        itemCount: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

wishlistSchema.pre("validate", function () {
    this.itemCount = this.items.length;
});

module.exports = ecommerceConnection.model("EcommerceWishlist", wishlistSchema, "wishlists");
