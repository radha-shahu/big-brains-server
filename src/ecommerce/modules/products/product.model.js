const mongoose = require("mongoose");
const { ecommerceConnection } = require("../../config/db");

const SIZES = ["S", "M", "L", "XL"];
const STOCK_STATUSES = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"];

const productImageSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: [true, "Image URL is required"],
            trim: true,
        },
        altText: {
            type: String,
            trim: true,
        },
        isPrimary: {
            type: Boolean,
            default: false,
        },
    },
    {
        _id: false,
    }
);

const productVariantSchema = new mongoose.Schema(
    {
        sku: {
            type: String,
            trim: true,
            uppercase: true,
        },
        size: {
            type: String,
            enum: SIZES,
            required: [true, "Variant size is required"],
        },
        color: {
            type: String,
            required: [true, "Variant color is required"],
            trim: true,
        },
        stock: {
            type: Number,
            min: [0, "Variant stock cannot be negative"],
            default: 0,
        },
        priceOverride: {
            type: Number,
            min: [0, "Variant price cannot be negative"],
        },
    },
    {
        _id: false,
    }
);

const getStockStatus = (totalStock) => {
    if (totalStock <= 0) return "OUT_OF_STOCK";
    if (totalStock <= 5) return "LOW_STOCK";
    return "IN_STOCK";
};

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },
        slug: {
            type: String,
            required: [true, "Product slug is required"],
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        category: {
            type: String,
            required: [true, "Product category is required"],
            trim: true,
            lowercase: true,
            index: true,
        },
        description: {
            type: String,
            required: [true, "Product description is required"],
            trim: true,
        },
        price: {
            type: Number,
            required: [true, "Product price is required"],
            min: [0, "Product price cannot be negative"],
            index: true,
        },
        images: {
            type: [productImageSchema],
            validate: {
                validator(images) {
                    return images.length > 0;
                },
                message: "At least one product image is required",
            },
        },
        variants: {
            type: [productVariantSchema],
            validate: {
                validator(variants) {
                    return variants.length > 0;
                },
                message: "At least one product variant is required",
            },
        },
        popularityScore: {
            type: Number,
            min: 0,
            default: 0,
            index: true,
        },
        averageRating: {
            type: Number,
            min: 0,
            max: 5,
            default: 0,
            index: true,
        },
        reviewCount: {
            type: Number,
            min: 0,
            default: 0,
        },
        totalStock: {
            type: Number,
            min: 0,
            default: 0,
            index: true,
        },
        stockStatus: {
            type: String,
            enum: STOCK_STATUSES,
            default: "OUT_OF_STOCK",
            index: true,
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

productSchema.index({ name: "text", description: "text", category: "text" });
productSchema.index({ "variants.size": 1, "variants.color": 1 });

productSchema.pre("validate", function () {
    const totalStock = this.variants.reduce((sum, variant) => sum + (variant.stock || 0), 0);
    this.totalStock = totalStock;
    this.stockStatus = getStockStatus(totalStock);
});

productSchema.statics.getStockStatus = getStockStatus;
productSchema.statics.sizes = SIZES;
productSchema.statics.stockStatuses = STOCK_STATUSES;

module.exports = ecommerceConnection.model("EcommerceProduct", productSchema, "products");
