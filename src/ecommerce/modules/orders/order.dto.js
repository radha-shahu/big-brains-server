const addressDTO = (address) => ({
    fullName: address.fullName,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 || "",
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
    type: address.type,
});

const orderItemDTO = (item) => ({
    product: {
        id: item.product,
        name: item.productName,
        slug: item.productSlug,
        image: {
            url: item.productImage?.url || "",
            altText: item.productImage?.altText || "",
        },
    },
    variant: {
        sku: item.variant.sku,
        size: item.variant.size,
        color: item.variant.color,
    },
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.lineTotal,
});

const orderDTO = (order) => ({
    id: order._id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    customer: order.customer,
    items: order.items.map(orderItemDTO),
    itemCount: order.itemCount,
    shippingAddress: addressDTO(order.shippingAddress),
    billingAddress: addressDTO(order.billingAddress),
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    paymentReference: order.paymentReference || "",
    orderStatus: order.orderStatus,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    tax: order.tax,
    discount: order.discount,
    total: order.total,
    currency: order.currency,
    notes: order.notes || "",
    adminNotes: order.adminNotes || "",
    trackingNumber: order.trackingNumber || "",
    shippedAt: order.shippedAt,
    deliveredAt: order.deliveredAt,
    cancelledAt: order.cancelledAt,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
});

const orderListItemDTO = (order) => ({
    id: order._id,
    orderNumber: order.orderNumber,
    itemCount: order.itemCount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    total: order.total,
    currency: order.currency,
    trackingNumber: order.trackingNumber || "",
    createdAt: order.createdAt,
});

const orderListDTO = (orders) => orders.map(orderListItemDTO);

module.exports = {
    orderDTO,
    orderListDTO,
};
