const { ValidationError } = require("../../../utils/errors");
const { isObjectId } = require("../../../utils/validation");

const validateAddWishlistItem = (body) => {
    const allowedFields = ["productId"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (!body.productId || !isObjectId(body.productId)) {
        throw new ValidationError("productId is required and must be a valid MongoDB ObjectId");
    }
};

module.exports = {
    validateAddWishlistItem,
};
