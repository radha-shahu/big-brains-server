const { ValidationError } = require("../../../utils/errors");

const ALLOWED_SORTS = ["price_asc", "price_desc", "newest", "popularity"];
const ALLOWED_SIZES = ["S", "M", "L", "XL"];
const ALLOWED_STOCK_STATUSES = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"];

const validateProductQuery = (query) => {
    const allowedFields = ["search", "category", "sort", "size", "color", "stockStatus", "page", "limit"];
    const unknownFields = Object.keys(query).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported query parameter(s): ${unknownFields.join(", ")}`);
    }

    if (query.sort && !ALLOWED_SORTS.includes(query.sort)) {
        throw new ValidationError(`Invalid sort. Allowed values: ${ALLOWED_SORTS.join(", ")}`);
    }

    if (query.size && !ALLOWED_SIZES.includes(query.size)) {
        throw new ValidationError(`Invalid size. Allowed values: ${ALLOWED_SIZES.join(", ")}`);
    }

    if (query.stockStatus && !ALLOWED_STOCK_STATUSES.includes(query.stockStatus)) {
        throw new ValidationError(`Invalid stockStatus. Allowed values: ${ALLOWED_STOCK_STATUSES.join(", ")}`);
    }

    ["page", "limit"].forEach((field) => {
        if (query[field] && (!Number.isInteger(Number(query[field])) || Number(query[field]) <= 0)) {
            throw new ValidationError(`${field} must be a positive integer`);
        }
    });
};

const validateAdminProductQuery = (query) => {
    const allowedFields = ["search", "category", "sort", "size", "color", "stockStatus", "isActive", "page", "limit"];
    const unknownFields = Object.keys(query).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported query parameter(s): ${unknownFields.join(", ")}`);
    }

    validateProductQuery(
        Object.keys(query)
            .filter((field) => field !== "isActive")
            .reduce((params, field) => ({ ...params, [field]: query[field] }), {})
    );

    if (query.isActive !== undefined && !["true", "false"].includes(query.isActive)) {
        throw new ValidationError("isActive must be true or false");
    }
};

const validateProductPayload = (body, isUpdate = false) => {
    const requiredFields = ["name", "category", "description", "price", "images", "variants"];

    if (!isUpdate) {
        requiredFields.forEach((field) => {
            if (body[field] === undefined || body[field] === null || body[field] === "") {
                throw new ValidationError(`${field} is required`);
            }
        });
    }

    if (body.price !== undefined && (typeof body.price !== "number" || body.price < 0)) {
        throw new ValidationError("price must be a non-negative number");
    }

    if (body.popularityScore !== undefined && (typeof body.popularityScore !== "number" || body.popularityScore < 0)) {
        throw new ValidationError("popularityScore must be a non-negative number");
    }

    if (body.images !== undefined) {
        if (!Array.isArray(body.images) || body.images.length === 0) {
            throw new ValidationError("images must be a non-empty array");
        }

        body.images.forEach((image, index) => {
            if (!image.url || typeof image.url !== "string") {
                throw new ValidationError(`images[${index}].url is required and must be a string`);
            }
        });
    }

    if (body.variants !== undefined) {
        if (!Array.isArray(body.variants) || body.variants.length === 0) {
            throw new ValidationError("variants must be a non-empty array");
        }

        body.variants.forEach((variant, index) => {
            if (!ALLOWED_SIZES.includes(variant.size)) {
                throw new ValidationError(`variants[${index}].size must be one of: ${ALLOWED_SIZES.join(", ")}`);
            }

            if (!variant.color || typeof variant.color !== "string") {
                throw new ValidationError(`variants[${index}].color is required and must be a string`);
            }

            if (variant.stock !== undefined && (!Number.isInteger(variant.stock) || variant.stock < 0)) {
                throw new ValidationError(`variants[${index}].stock must be a non-negative integer`);
            }

            if (variant.priceOverride !== undefined && (typeof variant.priceOverride !== "number" || variant.priceOverride < 0)) {
                throw new ValidationError(`variants[${index}].priceOverride must be a non-negative number`);
            }
        });
    }
};

module.exports = {
    validateProductQuery,
    validateAdminProductQuery,
    validateProductPayload,
};
