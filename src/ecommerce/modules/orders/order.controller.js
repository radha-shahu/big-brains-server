const orderService = require("./order.service");
const orderValidation = require("./order.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateNoQueryParams } = require("../../../utils/validation");

// @desc    Get current user's orders
// @route   GET /api/ecommerce/orders
// @access  Private
const getOrders = asyncHandler(async (req, res) => {
    orderValidation.validateOrderQuery(req.query);

    const result = await orderService.getOrders(req.ecommerceAccount._id, req.query);

    res.status(200).json({
        status: "success",
        results: result.orders.length,
        data: result,
    });
});

// @desc    Get current user's order detail
// @route   GET /api/ecommerce/orders/:orderId
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/orders/:orderId");

    const order = await orderService.getOrderById(req.ecommerceAccount._id, req.params.orderId);

    res.status(200).json({
        status: "success",
        data: {
            order,
        },
    });
});

module.exports = {
    getOrders,
    getOrderById,
};
