const stockLabelDTO = (stockStatus) => {
    const labels = {
        IN_STOCK: "In Stock",
        LOW_STOCK: "Low Stock",
        OUT_OF_STOCK: "Out of Stock",
    };

    return labels[stockStatus] || stockStatus;
};

const wishlistItemDTO = (item) => ({
    id: item._id,
    product: {
        id: item.product,
        name: item.productName,
        slug: item.productSlug,
        image: {
            url: item.productImage?.url || "",
            altText: item.productImage?.altText || "",
        },
        price: item.price,
        stockStatus: item.stockStatus,
        stockLabel: stockLabelDTO(item.stockStatus),
        averageRating: item.averageRating,
        reviewCount: item.reviewCount,
    },
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
});

const wishlistDTO = (wishlist) => ({
    id: wishlist._id,
    userId: wishlist.userId,
    items: wishlist.items.map(wishlistItemDTO),
    itemCount: wishlist.itemCount,
    createdAt: wishlist.createdAt,
    updatedAt: wishlist.updatedAt,
});

module.exports = {
    wishlistDTO,
};
