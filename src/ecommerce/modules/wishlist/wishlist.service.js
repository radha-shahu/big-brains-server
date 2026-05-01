const Wishlist = require("./wishlist.model");
const Product = require("../products/product.model");
const { wishlistDTO } = require("./wishlist.dto");
const { ConflictError, NotFoundError } = require("../../../utils/errors");

const getOrCreateWishlist = async (userId) => {
    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
        wishlist = await Wishlist.create({ userId, items: [] });
    }

    return wishlist;
};

const getPrimaryImage = (product) => {
    return product.images.find((image) => image.isPrimary) || product.images[0] || {};
};

const getWishlist = async (userId) => {
    const wishlist = await getOrCreateWishlist(userId);
    return wishlistDTO(wishlist);
};

const addWishlistItem = async (userId, productId) => {
    const product = await Product.findOne({ _id: productId, isActive: true });

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    const wishlist = await getOrCreateWishlist(userId);
    const existingItem = wishlist.items.find((item) => item.product.toString() === product._id.toString());

    if (existingItem) {
        throw new ConflictError("Product is already in wishlist");
    }

    const primaryImage = getPrimaryImage(product);

    wishlist.items.push({
        product: product._id,
        productName: product.name,
        productSlug: product.slug,
        productImage: {
            url: primaryImage.url || "",
            altText: primaryImage.altText || "",
        },
        price: product.price,
        stockStatus: product.stockStatus,
        averageRating: product.averageRating,
        reviewCount: product.reviewCount,
    });

    await wishlist.save();
    return wishlistDTO(wishlist);
};

const removeWishlistItem = async (userId, itemId) => {
    const wishlist = await getOrCreateWishlist(userId);
    const item = wishlist.items.id(itemId);

    if (!item) {
        throw new NotFoundError("Wishlist item not found");
    }

    item.deleteOne();
    await wishlist.save();

    return wishlistDTO(wishlist);
};

const removeWishlistProduct = async (userId, productId) => {
    const wishlist = await getOrCreateWishlist(userId);
    const item = wishlist.items.find((wishlistItem) => wishlistItem.product.toString() === productId);

    if (!item) {
        throw new NotFoundError("Wishlist item not found");
    }

    item.deleteOne();
    await wishlist.save();

    return wishlistDTO(wishlist);
};

const clearWishlist = async (userId) => {
    const wishlist = await getOrCreateWishlist(userId);
    wishlist.items = [];
    await wishlist.save();

    return wishlistDTO(wishlist);
};

module.exports = {
    getWishlist,
    addWishlistItem,
    removeWishlistItem,
    removeWishlistProduct,
    clearWishlist,
};
