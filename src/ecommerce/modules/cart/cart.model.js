const mongoose = require("mongoose");
const { ecommerceConnection } = require("../../config/db");

const cartItemSchema = new mongoose.Schema(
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
        variant: {
            sku: {
                type: String,
                trim: true,
                uppercase: true,
            },
            size: {
                type: String,
                required: [true, "Variant size is required"],
                enum: ["S", "M", "L", "XL"],
            },
            color: {
                type: String,
                required: [true, "Variant color is required"],
                trim: true,
            },
        },
        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [1, "Quantity must be at least 1"],
        },
        unitPrice: {
            type: Number,
            required: [true, "Unit price is required"],
            min: [0, "Unit price cannot be negative"],
        },
        lineTotal: {
            type: Number,
            required: [true, "Line total is required"],
            min: [0, "Line total cannot be negative"],
        },
    },
    {
        timestamps: true,
    }
);

const cartSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, "User is required"],
            unique: true,
            index: true,
        },
        items: {
            type: [cartItemSchema],
            default: [],
        },
        itemCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        subtotal: {
            type: Number,
            default: 0,
            min: 0,
        },
        currency: {
            type: String,
            default: "INR",
            trim: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

cartSchema.pre("validate", function () {
    this.itemCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
    this.subtotal = this.items.reduce((sum, item) => sum + item.lineTotal, 0);
});

module.exports = ecommerceConnection.model("EcommerceCart", cartSchema, "carts");
