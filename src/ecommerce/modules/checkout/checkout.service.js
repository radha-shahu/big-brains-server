const Cart = require("../cart/cart.model");
const Address = require("../addresses/address.model");
const Product = require("../products/product.model");
const Order = require("../orders/order.model");
const { orderDTO } = require("../orders/order.dto");
const { BadRequestError, ERROR_CODES, NotFoundError } = require("../../../utils/errors");

const TAX_RATE = 0.18;
const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 99;

const getPrimaryImage = (product) => {
    return product.images.find((image) => image.isPrimary) || product.images[0] || {};
};

const getUnitPrice = (product, variant) => {
    return variant.priceOverride !== undefined && variant.priceOverride !== null ? variant.priceOverride : product.price;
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

const addressSnapshot = (address) => ({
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

const calculateTotals = (subtotal) => {
    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const tax = Math.round(subtotal * TAX_RATE);
    const discount = 0;
    const total = subtotal + shippingFee + tax - discount;

    return {
        subtotal,
        shippingFee,
        tax,
        discount,
        total,
        currency: "INR",
    };
};

const generateOrderNumber = () => {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `ORD-${datePart}-${randomPart}`;
};

const getPaymentResult = (paymentMethod) => {
    if (paymentMethod === "COD") {
        return {
            paymentStatus: "PENDING",
            paymentReference: "",
        };
    }

    if (paymentMethod === "DUMMY_FAILED") {
        throw new BadRequestError("Dummy payment failed. No order was placed.", ERROR_CODES.PAYMENT_FAILED);
    }

    return {
        paymentStatus: "PAID",
        paymentReference: `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    };
};

const buildCheckoutSummary = async (userId, checkoutData) => {
    const cart = await Cart.findOne({ userId });

    if (!cart || cart.items.length === 0) {
        throw new BadRequestError("Cart is empty", ERROR_CODES.CART_EMPTY);
    }

    const [shippingAddress, billingAddress] = await Promise.all([
        Address.findOne({ _id: checkoutData.shippingAddressId, userId }),
        Address.findOne({ _id: checkoutData.billingAddressId || checkoutData.shippingAddressId, userId }),
    ]);

    if (!shippingAddress) {
        throw new NotFoundError("Shipping address not found");
    }

    if (!billingAddress) {
        throw new NotFoundError("Billing address not found");
    }

    const items = [];

    for (const cartItem of cart.items) {
        const product = await Product.findOne({ _id: cartItem.product, isActive: true });

        if (!product) {
            throw new NotFoundError(`Product no longer available: ${cartItem.productName}`);
        }

        const variant = findVariant(product, cartItem);

        if (!variant) {
            throw new NotFoundError(`Variant no longer available for ${product.name}`);
        }

        if (variant.stock < cartItem.quantity) {
            throw new BadRequestError(`Only ${variant.stock} unit(s) available for ${product.name}`, ERROR_CODES.INSUFFICIENT_STOCK);
        }

        const unitPrice = getUnitPrice(product, variant);
        const primaryImage = getPrimaryImage(product);

        items.push({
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
            quantity: cartItem.quantity,
            unitPrice,
            lineTotal: unitPrice * cartItem.quantity,
        });
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

    return {
        cart,
        items,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        shippingAddress: addressSnapshot(shippingAddress),
        billingAddress: addressSnapshot(billingAddress),
        totals: calculateTotals(subtotal),
    };
};

const previewCheckout = async (userId, checkoutData) => {
    const summary = await buildCheckoutSummary(userId, checkoutData);

    return {
        items: summary.items,
        itemCount: summary.itemCount,
        shippingAddress: summary.shippingAddress,
        billingAddress: summary.billingAddress,
        totals: summary.totals,
        paymentMethods: ["COD", "DUMMY_CARD", "DUMMY_UPI"],
    };
};

const decrementStock = async (items) => {
    for (const item of items) {
        const product = await Product.findById(item.product);

        if (!product) {
            throw new NotFoundError(`Product not found while placing order: ${item.productName}`);
        }

        const variant = findVariant(product, item);

        if (!variant) {
            throw new NotFoundError(`Variant not found while placing order: ${item.productName}`);
        }

        if (variant.stock < item.quantity) {
            throw new BadRequestError(`Only ${variant.stock} unit(s) available for ${item.productName}`, ERROR_CODES.INSUFFICIENT_STOCK);
        }

        variant.stock -= item.quantity;
        await product.save();
    }
};

const placeOrder = async (account, checkoutData) => {
    const summary = await buildCheckoutSummary(account._id, checkoutData);
    const paymentResult = getPaymentResult(checkoutData.paymentMethod);

    await decrementStock(summary.items);

    const order = await Order.create({
        orderNumber: generateOrderNumber(),
        userId: account._id,
        customer: {
            name: account.fullName || `${account.firstName} ${account.lastName}`,
            email: account.email,
            phone: account.phone || "",
        },
        items: summary.items,
        itemCount: summary.itemCount,
        shippingAddress: summary.shippingAddress,
        billingAddress: summary.billingAddress,
        paymentMethod: checkoutData.paymentMethod,
        paymentStatus: paymentResult.paymentStatus,
        paymentReference: paymentResult.paymentReference,
        orderStatus: "PLACED",
        subtotal: summary.totals.subtotal,
        shippingFee: summary.totals.shippingFee,
        tax: summary.totals.tax,
        discount: summary.totals.discount,
        total: summary.totals.total,
        currency: summary.totals.currency,
        notes: checkoutData.notes,
    });

    summary.cart.items = [];
    await summary.cart.save();

    return orderDTO(order);
};

module.exports = {
    previewCheckout,
    placeOrder,
};
