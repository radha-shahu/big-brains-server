const imageDTO = (image) => ({
    url: image.url,
    altText: image.altText || "",
    isPrimary: image.isPrimary,
});

const variantDTO = (variant) => ({
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    stock: variant.stock,
    priceOverride: variant.priceOverride,
});

const stockLabelDTO = (stockStatus) => {
    const labels = {
        IN_STOCK: "In Stock",
        LOW_STOCK: "Low Stock",
        OUT_OF_STOCK: "Out of Stock",
    };

    return labels[stockStatus] || stockStatus;
};

const productListItemDTO = (product) => ({
    id: product._id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    price: product.price,
    primaryImage: imageDTO(product.images.find((image) => image.isPrimary) || product.images[0]),
    stockStatus: product.stockStatus,
    stockLabel: stockLabelDTO(product.stockStatus),
    totalStock: product.totalStock,
    popularityScore: product.popularityScore,
    averageRating: product.averageRating,
    reviewCount: product.reviewCount,
    createdAt: product.createdAt,
});

const productDTO = (product) => ({
    id: product._id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    description: product.description,
    price: product.price,
    images: product.images.map(imageDTO),
    variants: product.variants.map(variantDTO),
    stockStatus: product.stockStatus,
    stockLabel: stockLabelDTO(product.stockStatus),
    totalStock: product.totalStock,
    popularityScore: product.popularityScore,
    averageRating: product.averageRating,
    reviewCount: product.reviewCount,
    isActive: product.isActive,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
});

const productListDTO = (products) => products.map(productListItemDTO);

module.exports = {
    productDTO,
    productListDTO,
};
