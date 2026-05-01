const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { ecommerceConnection } = require("../../config/db");

const ECOMMERCE_ROLES = {
    CUSTOMER: "CUSTOMER",
    ADMIN: "ADMIN",
};

const accountSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, "First name is required"],
            trim: true,
        },
        lastName: {
            type: String,
            required: [true, "Last name is required"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
            index: true,
        },
        phone: {
            type: String,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"],
            select: false,
        },
        role: {
            type: String,
            enum: Object.values(ECOMMERCE_ROLES),
            default: ECOMMERCE_ROLES.CUSTOMER,
            required: true,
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

accountSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 12);
});

accountSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

accountSchema.virtual("fullName").get(function () {
    return `${this.firstName} ${this.lastName}`;
});

accountSchema.set("toJSON", { virtuals: true });

module.exports = ecommerceConnection.model("EcommerceAccount", accountSchema, "accounts");
module.exports.ECOMMERCE_ROLES = ECOMMERCE_ROLES;
