const mongoose = require("mongoose");
const { ecommerceConnection } = require("../../config/db");

const ADDRESS_TYPES = ["HOME", "WORK", "OTHER"];

const addressSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, "User is required"],
            index: true,
        },
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
        },
        phone: {
            type: String,
            required: [true, "Phone is required"],
            trim: true,
        },
        line1: {
            type: String,
            required: [true, "Address line 1 is required"],
            trim: true,
        },
        line2: {
            type: String,
            trim: true,
        },
        city: {
            type: String,
            required: [true, "City is required"],
            trim: true,
        },
        state: {
            type: String,
            required: [true, "State is required"],
            trim: true,
        },
        postalCode: {
            type: String,
            required: [true, "Postal code is required"],
            trim: true,
        },
        country: {
            type: String,
            required: [true, "Country is required"],
            trim: true,
            default: "India",
        },
        type: {
            type: String,
            enum: ADDRESS_TYPES,
            default: "HOME",
        },
        isDefaultShipping: {
            type: Boolean,
            default: false,
            index: true,
        },
        isDefaultBilling: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

addressSchema.index({ userId: 1, createdAt: -1 });

module.exports = ecommerceConnection.model("EcommerceAddress", addressSchema, "addresses");
module.exports.ADDRESS_TYPES = ADDRESS_TYPES;
