const adminOrderService = require("./admin.order.service");
const adminOrderValidation = require("./admin.order.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoQueryParams } = require("../../../utils/validation");

// @desc    Get all ecommerce orders for admin
// @route   GET /api/ecommerce/admin/orders
// @access  Private/Ecommerce Admin
const getOrders = asyncHandler(async (req, res) => {
    adminOrderValidation.validateAdminOrderQuery(req.query);

    const result = await adminOrderService.getOrders(req.query);

    res.status(200).json({
        status: "success",
        results: result.orders.length,
        data: result,
    });
});

// @desc    Get ecommerce order for admin
// @route   GET /api/ecommerce/admin/orders/:orderId
// @access  Private/Ecommerce Admin
const getOrderById = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/admin/orders/:orderId");

    const order = await adminOrderService.getOrderById(req.params.orderId);

    res.status(200).json({
        status: "success",
        data: {
            order,
        },
    });
});

// @desc    Update ecommerce order for admin
// @route   PATCH /api/ecommerce/admin/orders/:orderId
// @access  Private/Ecommerce Admin
const updateOrder = asyncHandler(async (req, res) => {
    validateObjectId(req.params.orderId, "Order ID");
    adminOrderValidation.validateUpdateOrder(req.body);

    const order = await adminOrderService.updateOrder(req.params.orderId, req.body);

    res.status(200).json({
        status: "success",
        message: "Order updated successfully",
        data: {
            order,
        },
    });
});

module.exports = {
    getOrders,
    getOrderById,
    updateOrder,
};
