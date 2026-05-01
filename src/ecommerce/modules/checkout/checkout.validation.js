const { ValidationError } = require("../../../utils/errors");
const { isObjectId } = require("../../../utils/validation");

const PAYMENT_METHODS = ["COD", "DUMMY_CARD", "DUMMY_UPI", "DUMMY_FAILED"];

const validateCheckoutPayload = (body, requirePaymentMethod = false) => {
    const allowedFields = ["shippingAddressId", "billingAddressId", "paymentMethod", "notes"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (!body.shippingAddressId || !isObjectId(body.shippingAddressId)) {
        throw new ValidationError("shippingAddressId is required and must be a valid MongoDB ObjectId");
    }

    if (body.billingAddressId !== undefined && !isObjectId(body.billingAddressId)) {
        throw new ValidationError("billingAddressId must be a valid MongoDB ObjectId");
    }

    if (requirePaymentMethod && !body.paymentMethod) {
        throw new ValidationError("paymentMethod is required");
    }

    if (body.paymentMethod !== undefined && !PAYMENT_METHODS.includes(body.paymentMethod)) {
        throw new ValidationError(`paymentMethod must be one of: ${PAYMENT_METHODS.join(", ")}`);
    }

    if (body.notes !== undefined && typeof body.notes !== "string") {
        throw new ValidationError("notes must be a string");
    }
};

module.exports = {
    validateCheckoutPayload,
    PAYMENT_METHODS,
};
