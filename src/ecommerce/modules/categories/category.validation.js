const { ValidationError } = require("../../../utils/errors");

const validateCategoryQuery = (query, includeAdminFields = false) => {
    const allowedFields = includeAdminFields ? ["search", "isActive"] : ["search"];
    const unknownFields = Object.keys(query).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported query parameter(s): ${unknownFields.join(", ")}`);
    }

    if (query.isActive !== undefined && !["true", "false"].includes(query.isActive)) {
        throw new ValidationError("isActive must be true or false");
    }
};

const validateCategoryPayload = (body, isUpdate = false) => {
    if (!isUpdate && (!body.name || typeof body.name !== "string")) {
        throw new ValidationError("name is required and must be a string");
    }

    ["name", "slug", "description", "imageUrl"].forEach((field) => {
        if (body[field] !== undefined && typeof body[field] !== "string") {
            throw new ValidationError(`${field} must be a string`);
        }
    });

    if (body.displayOrder !== undefined && !Number.isInteger(body.displayOrder)) {
        throw new ValidationError("displayOrder must be an integer");
    }

    if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
        throw new ValidationError("isActive must be a boolean");
    }
};

module.exports = {
    validateCategoryQuery,
    validateCategoryPayload,
};
