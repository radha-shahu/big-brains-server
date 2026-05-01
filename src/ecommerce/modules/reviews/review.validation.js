const { ValidationError } = require("../../../utils/errors");
const { isObjectId } = require("../../../utils/validation");

const validateReviewQuery = (query) => {
    const allowedFields = ["page", "limit", "rating", "sort"];
    const unknownFields = Object.keys(query).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported query parameter(s): ${unknownFields.join(", ")}`);
    }

    if (query.rating !== undefined) {
        const rating = Number(query.rating);
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            throw new ValidationError("rating must be an integer between 1 and 5");
        }
    }

    if (query.sort && !["newest", "highest", "lowest"].includes(query.sort)) {
        throw new ValidationError("sort must be one of: newest, highest, lowest");
    }

    ["page", "limit"].forEach((field) => {
        if (query[field] && (!Number.isInteger(Number(query[field])) || Number(query[field]) <= 0)) {
            throw new ValidationError(`${field} must be a positive integer`);
        }
    });
};

const validateCreateReview = (body) => {
    const allowedFields = ["productId", "rating", "title", "comment"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (!body.productId || !isObjectId(body.productId)) {
        throw new ValidationError("productId is required and must be a valid MongoDB ObjectId");
    }

    validateReviewContent(body);
};

const validateUpdateReview = (body) => {
    const allowedFields = ["rating", "title", "comment"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (Object.keys(body).length === 0) {
        throw new ValidationError("At least one review field is required");
    }

    validateReviewContent(body, true);
};

const validateReviewContent = (body, isUpdate = false) => {
    if (!isUpdate || body.rating !== undefined) {
        if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
            throw new ValidationError("rating is required and must be an integer between 1 and 5");
        }
    }

    if (body.title !== undefined && typeof body.title !== "string") {
        throw new ValidationError("title must be a string");
    }

    if (body.title && body.title.length > 120) {
        throw new ValidationError("title cannot exceed 120 characters");
    }

    if (!isUpdate || body.comment !== undefined) {
        if (!body.comment || typeof body.comment !== "string" || body.comment.trim() === "") {
            throw new ValidationError("comment is required and must be a non-empty string");
        }
    }

    if (body.comment && body.comment.length > 2000) {
        throw new ValidationError("comment cannot exceed 2000 characters");
    }
};

module.exports = {
    validateReviewQuery,
    validateCreateReview,
    validateUpdateReview,
};
