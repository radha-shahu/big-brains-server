const mongoose = require("mongoose");
const Order = require("../orders/order.model");
const Product = require("../products/product.model");
const { orderDTO, orderListDTO } = require("../orders/order.dto");
const { BadRequestError, ERROR_CODES, NotFoundError } = require("../../../utils/errors");

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildOrderQuery = (filters = {}) => {
    const query = {};

    if (filters.orderStatus) {
        query.orderStatus = filters.orderStatus;
    }

    if (filters.paymentStatus) {
        query.paymentStatus = filters.paymentStatus;
    }

    if (filters.search) {
        const search = escapeRegExp(filters.search);
        query.$or = [
            { orderNumber: { $regex: search, $options: "i" } },
            { "customer.name": { $regex: search, $options: "i" } },
            { "customer.email": { $regex: search, $options: "i" } },
            { "customer.phone": { $regex: search, $options: "i" } },
        ];
    }

    return query;
};

const getOrders = async (filters = {}) => {
    const page = Number(filters.page) || 1;
    const limit = Math.min(Number(filters.limit) || 20, 50);
    const skip = (page - 1) * limit;
    const query = buildOrderQuery(filters);

    const [orders, total] = await Promise.all([
        Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
        Order.countDocuments(query),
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

const getOrderById = async (orderId) => {
    const query =
        mongoose.Types.ObjectId.isValid(orderId) && orderId.length === 24
            ? { _id: orderId }
            : { orderNumber: orderId };

    const order = await Order.findOne(query);

    if (!order) {
        throw new NotFoundError("Order not found");
    }

    return orderDTO(order);
};

const findVariant = (product, item) => {
    if (item.variant.sku) {
        return product.variants.find((variant) => variant.sku === item.variant.sku);
    }

    return product.variants.find(
        (variant) =>
            variant.size === item.variant.size &&
            variant.color.trim().toLowerCase() === item.variant.color.trim().toLowerCase()
    );
};

const restoreStock = async (order) => {
    for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (!product) continue;

        const variant = findVariant(product, item);
        if (!variant) continue;

        variant.stock += item.quantity;
        await product.save();
    }
};

const updateOrder = async (orderId, updateData) => {
    const order = await Order.findById(orderId);

    if (!order) {
        throw new NotFoundError("Order not found");
    }

    if (order.orderStatus === "CANCELLED" && updateData.orderStatus && updateData.orderStatus !== "CANCELLED") {
        throw new BadRequestError("Cancelled orders cannot be moved back to an active status", ERROR_CODES.ORDER_ALREADY_CANCELLED);
    }

    const previousStatus = order.orderStatus;
    Object.assign(order, updateData);

    if (updateData.orderStatus === "SHIPPED" && !order.shippedAt) {
        order.shippedAt = new Date();
    }

    if (updateData.orderStatus === "DELIVERED" && !order.deliveredAt) {
        order.deliveredAt = new Date();
    }

    if (updateData.orderStatus === "CANCELLED" && previousStatus !== "CANCELLED") {
        order.cancelledAt = new Date();
        await restoreStock(order);

        if (order.paymentStatus === "PAID") {
            order.paymentStatus = "REFUNDED";
        }
    }

    await order.save();

    return orderDTO(order);
};

module.exports = {
    getOrders,
    getOrderById,
    updateOrder,
};
