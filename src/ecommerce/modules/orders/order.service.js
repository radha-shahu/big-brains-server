const mongoose = require("mongoose");
const Order = require("./order.model");
const { orderDTO, orderListDTO } = require("./order.dto");
const { NotFoundError } = require("../../../utils/errors");

const getOrders = async (userId, filters = {}) => {
    const page = Number(filters.page) || 1;
    const limit = Math.min(Number(filters.limit) || 20, 50);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
        Order.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
        Order.countDocuments({ userId }),
    ]);

    return {
        orders: orderListDTO(orders),
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    };
};

const getOrderById = async (userId, orderId) => {
    const query =
        mongoose.Types.ObjectId.isValid(orderId) && orderId.length === 24
            ? { _id: orderId, userId }
            : { orderNumber: orderId, userId };

    const order = await Order.findOne(query);

    if (!order) {
        throw new NotFoundError("Order not found");
    }

    return orderDTO(order);
};

module.exports = {
    getOrders,
    getOrderById,
};
