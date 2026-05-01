const checkoutService = require("./checkout.service");
const checkoutValidation = require("./checkout.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");

// @desc    Preview checkout totals
// @route   POST /api/ecommerce/checkout/preview
// @access  Private
const previewCheckout = asyncHandler(async (req, res) => {
    checkoutValidation.validateCheckoutPayload(req.body);

    const checkout = await checkoutService.previewCheckout(req.ecommerceAccount._id, req.body);

    res.status(200).json({
        status: "success",
        data: {
            checkout,
        },
    });
});

// @desc    Place order from current cart
// @route   POST /api/ecommerce/checkout/place-order
// @access  Private
const placeOrder = asyncHandler(async (req, res) => {
    checkoutValidation.validateCheckoutPayload(req.body, true);

    const order = await checkoutService.placeOrder(req.ecommerceAccount, req.body);

    res.status(201).json({
        status: "success",
        message: "Order placed successfully",
        data: {
            order,
        },
    });
});

module.exports = {
    previewCheckout,
    placeOrder,
};
