const { ValidationError } = require("../../../utils/errors");
const { isObjectId } = require("../../../utils/validation");

const ALLOWED_SIZES = ["S", "M", "L", "XL"];

const validateAddCartItem = (body) => {
    const allowedFields = ["productId", "sku", "size", "color", "quantity"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (!body.productId || !isObjectId(body.productId)) {
        throw new ValidationError("productId is required and must be a valid MongoDB ObjectId");
    }

    if (!body.sku && (!body.size || !body.color)) {
        throw new ValidationError("Provide either sku or both size and color");
    }

    if (body.size && !ALLOWED_SIZES.includes(body.size)) {
        throw new ValidationError(`size must be one of: ${ALLOWED_SIZES.join(", ")}`);
    }

    if (body.color !== undefined && (typeof body.color !== "string" || body.color.trim() === "")) {
        throw new ValidationError("color must be a non-empty string");
    }

    if (body.sku !== undefined && (typeof body.sku !== "string" || body.sku.trim() === "")) {
        throw new ValidationError("sku must be a non-empty string");
    }

    if (!Number.isInteger(body.quantity) || body.quantity <= 0) {
        throw new ValidationError("quantity is required and must be a positive integer");
    }
};

const validateUpdateCartItem = (body) => {
    const allowedFields = ["quantity"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (!Number.isInteger(body.quantity) || body.quantity <= 0) {
        throw new ValidationError("quantity is required and must be a positive integer");
    }
};

module.exports = {
    validateAddCartItem,
    validateUpdateCartItem,
};
