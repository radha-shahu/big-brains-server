const Cart = require("./cart.model");
const Product = require("../products/product.model");
const { cartDTO } = require("./cart.dto");
const { BadRequestError, ERROR_CODES, NotFoundError } = require("../../../utils/errors");

const getOrCreateCart = async (userId) => {
    let cart = await Cart.findOne({ userId });

    if (!cart) {
        cart = await Cart.create({ userId, items: [] });
    }

    return cart;
};

const findVariant = (product, itemData) => {
    if (itemData.sku) {
        return product.variants.find((variant) => variant.sku === itemData.sku.trim().toUpperCase());
    }

    return product.variants.find(
        (variant) =>
            variant.size === itemData.size &&
            variant.color.trim().toLowerCase() === itemData.color.trim().toLowerCase()
    );
};

const getPrimaryImage = (product) => {
    return product.images.find((image) => image.isPrimary) || product.images[0] || {};
};

const getUnitPrice = (product, variant) => {
    return variant.priceOverride !== undefined && variant.priceOverride !== null ? variant.priceOverride : product.price;
};

const findCartItem = (cart, productId, variant) => {
    return cart.items.find((item) => {
        return (
            item.product.toString() === productId.toString() &&
            item.variant.size === variant.size &&
            item.variant.color.trim().toLowerCase() === variant.color.trim().toLowerCase() &&
            (item.variant.sku || "") === (variant.sku || "")
        );
    });
};

const getCart = async (userId) => {
    const cart = await getOrCreateCart(userId);
    return cartDTO(cart);
};

const addCartItem = async (userId, itemData) => {
    const product = await Product.findOne({ _id: itemData.productId, isActive: true });

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    const variant = findVariant(product, itemData);

    if (!variant) {
        throw new NotFoundError("Product variant not found");
    }

    const cart = await getOrCreateCart(userId);
    const existingItem = findCartItem(cart, product._id, variant);
    const newQuantity = (existingItem?.quantity || 0) + itemData.quantity;

    if (variant.stock < newQuantity) {
        throw new BadRequestError("Requested quantity exceeds available stock", ERROR_CODES.INSUFFICIENT_STOCK);
    }

    const unitPrice = getUnitPrice(product, variant);
    const primaryImage = getPrimaryImage(product);

    if (existingItem) {
        existingItem.quantity = newQuantity;
        existingItem.unitPrice = unitPrice;
        existingItem.lineTotal = unitPrice * newQuantity;
        existingItem.productName = product.name;
        existingItem.productSlug = product.slug;
        existingItem.productImage = {
            url: primaryImage.url || "",
            altText: primaryImage.altText || "",
        };
    } else {
        cart.items.push({
            product: product._id,
            productName: product.name,
            productSlug: product.slug,
            productImage: {
                url: primaryImage.url || "",
                altText: primaryImage.altText || "",
            },
            variant: {
                sku: variant.sku,
                size: variant.size,
                color: variant.color,
            },
            quantity: itemData.quantity,
            unitPrice,
            lineTotal: unitPrice * itemData.quantity,
        });
    }

    await cart.save();
    return cartDTO(cart);
};

const updateCartItem = async (userId, itemId, quantity) => {
    const cart = await getOrCreateCart(userId);
    const item = cart.items.id(itemId);

    if (!item) {
        throw new NotFoundError("Cart item not found");
    }

    const product = await Product.findOne({ _id: item.product, isActive: true });

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    const variant = findVariant(product, item.variant);

    if (!variant) {
        throw new NotFoundError("Product variant not found");
    }

    if (variant.stock < quantity) {
        throw new BadRequestError("Requested quantity exceeds available stock", ERROR_CODES.INSUFFICIENT_STOCK);
    }

    const unitPrice = getUnitPrice(product, variant);
    const primaryImage = getPrimaryImage(product);

    item.quantity = quantity;
    item.unitPrice = unitPrice;
    item.lineTotal = unitPrice * quantity;
    item.productName = product.name;
    item.productSlug = product.slug;
    item.productImage = {
        url: primaryImage.url || "",
        altText: primaryImage.altText || "",
    };

    await cart.save();
    return cartDTO(cart);
};

const removeCartItem = async (userId, itemId) => {
    const cart = await getOrCreateCart(userId);
    const item = cart.items.id(itemId);

    if (!item) {
        throw new NotFoundError("Cart item not found");
    }

    item.deleteOne();
    await cart.save();

    return cartDTO(cart);
};

const clearCart = async (userId) => {
    const cart = await getOrCreateCart(userId);
    cart.items = [];
    await cart.save();

    return cartDTO(cart);
};

module.exports = {
    getCart,
    addCartItem,
    updateCartItem,
    removeCartItem,
    clearCart,
};
