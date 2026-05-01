const { ValidationError } = require("../../../utils/errors");

const ROLES = ["CUSTOMER", "ADMIN"];

const validateAccountQuery = (query) => {
    const allowedFields = ["role", "isActive", "search", "page", "limit"];
    const unknownFields = Object.keys(query).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported query parameter(s): ${unknownFields.join(", ")}`);
    }

    if (query.role && !ROLES.includes(query.role)) {
        throw new ValidationError(`role must be one of: ${ROLES.join(", ")}`);
    }

    if (query.isActive !== undefined && !["true", "false"].includes(query.isActive)) {
        throw new ValidationError("isActive must be true or false");
    }

    ["page", "limit"].forEach((field) => {
        if (query[field] && (!Number.isInteger(Number(query[field])) || Number(query[field]) <= 0)) {
            throw new ValidationError(`${field} must be a positive integer`);
        }
    });
};

const validateUpdateAccount = (body) => {
    const allowedFields = ["firstName", "lastName", "phone", "role", "isActive"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (Object.keys(body).length === 0) {
        throw new ValidationError("At least one account field is required");
    }

    ["firstName", "lastName", "phone"].forEach((field) => {
        if (body[field] !== undefined && typeof body[field] !== "string") {
            throw new ValidationError(`${field} must be a string`);
        }
    });

    if (body.role !== undefined && !ROLES.includes(body.role)) {
        throw new ValidationError(`role must be one of: ${ROLES.join(", ")}`);
    }

    if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
        throw new ValidationError("isActive must be a boolean");
    }
};

module.exports = {
    validateAccountQuery,
    validateUpdateAccount,
};
