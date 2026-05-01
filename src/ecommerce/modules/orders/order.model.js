const mongoose = require("mongoose");
const { ecommerceConnection } = require("../../config/db");

const ORDER_STATUSES = ["PLACED", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];
const PAYMENT_METHODS = ["COD", "DUMMY_CARD", "DUMMY_UPI"];

const orderAddressSchema = new mongoose.Schema(
    {
        fullName: String,
        phone: String,
        line1: String,
        line2: String,
        city: String,
        state: String,
        postalCode: String,
        country: String,
        type: String,
    },
    { _id: false }
);

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "EcommerceProduct",
            required: true,
        },
        productName: {
            type: String,
            required: true,
            trim: true,
        },
        productSlug: {
            type: String,
            required: true,
            trim: true,
        },
        productImage: {
            url: String,
            altText: String,
        },
        variant: {
            sku: String,
            size: String,
            color: String,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },
        unitPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        lineTotal: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true,
        },
        customer: {
            name: String,
            email: String,
            phone: String,
        },
        items: {
            type: [orderItemSchema],
            required: true,
        },
        itemCount: {
            type: Number,
            required: true,
            min: 1,
        },
        shippingAddress: {
            type: orderAddressSchema,
            required: true,
        },
        billingAddress: {
            type: orderAddressSchema,
            required: true,
        },
        paymentMethod: {
            type: String,
            enum: PAYMENT_METHODS,
            required: true,
        },
        paymentStatus: {
            type: String,
            enum: PAYMENT_STATUSES,
            required: true,
        },
        paymentReference: {
            type: String,
            trim: true,
        },
        orderStatus: {
            type: String,
            enum: ORDER_STATUSES,
            default: "PLACED",
            index: true,
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },
        shippingFee: {
            type: Number,
            required: true,
            min: 0,
        },
        tax: {
            type: Number,
            required: true,
            min: 0,
        },
        discount: {
            type: Number,
            default: 0,
            min: 0,
        },
        total: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            default: "INR",
        },
        notes: {
            type: String,
            trim: true,
        },
        adminNotes: {
            type: String,
            trim: true,
        },
        trackingNumber: {
            type: String,
            trim: true,
        },
        shippedAt: Date,
        deliveredAt: Date,
        cancelledAt: Date,
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

orderSchema.index({ userId: 1, createdAt: -1 });

module.exports = ecommerceConnection.model("EcommerceOrder", orderSchema, "orders");
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_STATUSES = PAYMENT_STATUSES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
