const { ValidationError } = require("../../../utils/errors");

const validateOrderQuery = (query) => {
    const allowedFields = ["page", "limit"];
    const unknownFields = Object.keys(query).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported query parameter(s): ${unknownFields.join(", ")}`);
    }

    ["page", "limit"].forEach((field) => {
        if (query[field] && (!Number.isInteger(Number(query[field])) || Number(query[field]) <= 0)) {
            throw new ValidationError(`${field} must be a positive integer`);
        }
    });
};

module.exports = {
    validateOrderQuery,
};
