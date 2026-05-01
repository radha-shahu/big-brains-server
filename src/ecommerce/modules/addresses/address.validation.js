const { ValidationError } = require("../../../utils/errors");

const ADDRESS_TYPES = ["HOME", "WORK", "OTHER"];

const ALLOWED_ADDRESS_FIELDS = [
    "fullName",
    "phone",
    "line1",
    "line2",
    "city",
    "state",
    "postalCode",
    "country",
    "type",
    "isDefaultShipping",
    "isDefaultBilling",
];

const validateAddressPayload = (body, isUpdate = false) => {
    const unknownFields = Object.keys(body).filter((field) => !ALLOWED_ADDRESS_FIELDS.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    const requiredFields = ["fullName", "phone", "line1", "city", "state", "postalCode"];

    if (!isUpdate) {
        requiredFields.forEach((field) => {
            if (!body[field] || typeof body[field] !== "string") {
                throw new ValidationError(`${field} is required and must be a string`);
            }
        });
    }

    if (isUpdate && Object.keys(body).length === 0) {
        throw new ValidationError("At least one address field is required");
    }

    ["fullName", "phone", "line1", "line2", "city", "state", "postalCode", "country"].forEach((field) => {
        if (body[field] !== undefined && typeof body[field] !== "string") {
            throw new ValidationError(`${field} must be a string`);
        }
    });

    if (body.type !== undefined && !ADDRESS_TYPES.includes(body.type)) {
        throw new ValidationError(`type must be one of: ${ADDRESS_TYPES.join(", ")}`);
    }

    ["isDefaultShipping", "isDefaultBilling"].forEach((field) => {
        if (body[field] !== undefined && typeof body[field] !== "boolean") {
            throw new ValidationError(`${field} must be a boolean`);
        }
    });
};

module.exports = {
    validateAddressPayload,
};
