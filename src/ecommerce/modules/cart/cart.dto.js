const cartItemDTO = (item) => ({
    id: item._id,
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

const cartDTO = (cart) => ({
    id: cart._id,
    userId: cart.userId,
    items: cart.items.map(cartItemDTO),
    itemCount: cart.itemCount,
    subtotal: cart.subtotal,
    currency: cart.currency,
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
});

module.exports = {
    cartDTO,
};
