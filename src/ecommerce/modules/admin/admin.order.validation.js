const { ValidationError } = require("../../../utils/errors");

const ORDER_STATUSES = ["PLACED", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];

const validateAdminOrderQuery = (query) => {
    const allowedFields = ["orderStatus", "paymentStatus", "search", "page", "limit"];
    const unknownFields = Object.keys(query).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported query parameter(s): ${unknownFields.join(", ")}`);
    }

    if (query.orderStatus && !ORDER_STATUSES.includes(query.orderStatus)) {
        throw new ValidationError(`orderStatus must be one of: ${ORDER_STATUSES.join(", ")}`);
    }

    if (query.paymentStatus && !PAYMENT_STATUSES.includes(query.paymentStatus)) {
        throw new ValidationError(`paymentStatus must be one of: ${PAYMENT_STATUSES.join(", ")}`);
    }

    ["page", "limit"].forEach((field) => {
        if (query[field] && (!Number.isInteger(Number(query[field])) || Number(query[field]) <= 0)) {
            throw new ValidationError(`${field} must be a positive integer`);
        }
    });
};

const validateUpdateOrder = (body) => {
    const allowedFields = ["orderStatus", "paymentStatus", "paymentReference", "trackingNumber", "adminNotes"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (Object.keys(body).length === 0) {
        throw new ValidationError("At least one order field is required");
    }

    if (body.orderStatus !== undefined && !ORDER_STATUSES.includes(body.orderStatus)) {
        throw new ValidationError(`orderStatus must be one of: ${ORDER_STATUSES.join(", ")}`);
    }

    if (body.paymentStatus !== undefined && !PAYMENT_STATUSES.includes(body.paymentStatus)) {
        throw new ValidationError(`paymentStatus must be one of: ${PAYMENT_STATUSES.join(", ")}`);
    }

    ["paymentReference", "trackingNumber", "adminNotes"].forEach((field) => {
        if (body[field] !== undefined && typeof body[field] !== "string") {
            throw new ValidationError(`${field} must be a string`);
        }
    });
};

module.exports = {
    validateAdminOrderQuery,
    validateUpdateOrder,
};
