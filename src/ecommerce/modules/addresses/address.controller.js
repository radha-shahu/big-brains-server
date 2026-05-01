const addressService = require("./address.service");
const addressValidation = require("./address.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoQueryParams } = require("../../../utils/validation");
const { ValidationError } = require("../../../utils/errors");

// @desc    Get current user's addresses
// @route   GET /api/ecommerce/addresses
// @access  Private
const getAddresses = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/addresses");

    const addresses = await addressService.getAddresses(req.ecommerceAccount._id);

    res.status(200).json({
        status: "success",
        results: addresses.length,
        data: {
            addresses,
        },
    });
});

// @desc    Get current user's address
// @route   GET /api/ecommerce/addresses/:addressId
// @access  Private
const getAddressById = asyncHandler(async (req, res) => {
    validateObjectId(req.params.addressId, "Address ID");
    validateNoQueryParams(req.query, "GET /api/ecommerce/addresses/:addressId");

    const address = await addressService.getAddressById(req.ecommerceAccount._id, req.params.addressId);

    res.status(200).json({
        status: "success",
        data: {
            address,
        },
    });
});

// @desc    Create current user's address
// @route   POST /api/ecommerce/addresses
// @access  Private
const createAddress = asyncHandler(async (req, res) => {
    addressValidation.validateAddressPayload(req.body);

    const address = await addressService.createAddress(req.ecommerceAccount._id, req.body);

    res.status(201).json({
        status: "success",
        message: "Address created successfully",
        data: {
            address,
        },
    });
});

// @desc    Update current user's address
// @route   PATCH /api/ecommerce/addresses/:addressId
// @access  Private
const updateAddress = asyncHandler(async (req, res) => {
    validateObjectId(req.params.addressId, "Address ID");
    addressValidation.validateAddressPayload(req.body, true);

    const address = await addressService.updateAddress(req.ecommerceAccount._id, req.params.addressId, req.body);

    res.status(200).json({
        status: "success",
        message: "Address updated successfully",
        data: {
            address,
        },
    });
});

// @desc    Delete current user's address
// @route   DELETE /api/ecommerce/addresses/:addressId
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
    validateObjectId(req.params.addressId, "Address ID");
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/addresses/:addressId");

    const addresses = await addressService.deleteAddress(req.ecommerceAccount._id, req.params.addressId);

    res.status(200).json({
        status: "success",
        message: "Address deleted successfully",
        data: {
            addresses,
        },
    });
});

// @desc    Set default shipping/billing address
// @route   PATCH /api/ecommerce/addresses/:addressId/default
// @access  Private
const setDefaultAddress = asyncHandler(async (req, res) => {
    validateObjectId(req.params.addressId, "Address ID");
    validateNoQueryParams(req.query, "PATCH /api/ecommerce/addresses/:addressId/default");

    const unknownFields = Object.keys(req.body).filter((field) => field !== "defaultType");
    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    const defaultType = req.body.defaultType || "shipping";
    if (!["shipping", "billing", "both"].includes(defaultType)) {
        throw new ValidationError("defaultType must be one of: shipping, billing, both");
    }

    const address = await addressService.setDefaultAddress(req.ecommerceAccount._id, req.params.addressId, defaultType);

    res.status(200).json({
        status: "success",
        message: "Default address updated successfully",
        data: {
            address,
        },
    });
});

module.exports = {
    getAddresses,
    getAddressById,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
};
