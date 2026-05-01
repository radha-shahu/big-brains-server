const cartService = require("./cart.service");
const cartValidation = require("./cart.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoQueryParams } = require("../../../utils/validation");

// @desc    Get current user's cart
// @route   GET /api/ecommerce/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/cart");

    const cart = await cartService.getCart(req.user._id);

    res.status(200).json({
        status: "success",
        data: {
            cart,
        },
    });
});

// @desc    Add item to current user's cart
// @route   POST /api/ecommerce/cart/items
// @access  Private
const addCartItem = asyncHandler(async (req, res) => {
    cartValidation.validateAddCartItem(req.body);

    const cart = await cartService.addCartItem(req.user._id, req.body);

    res.status(200).json({
        status: "success",
        message: "Cart item added successfully",
        data: {
            cart,
        },
    });
});

// @desc    Update item quantity in current user's cart
// @route   PATCH /api/ecommerce/cart/items/:itemId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
    validateObjectId(req.params.itemId, "Cart item ID");
    cartValidation.validateUpdateCartItem(req.body);

    const cart = await cartService.updateCartItem(req.user._id, req.params.itemId, req.body.quantity);

    res.status(200).json({
        status: "success",
        message: "Cart item updated successfully",
        data: {
            cart,
        },
    });
});

// @desc    Remove item from current user's cart
// @route   DELETE /api/ecommerce/cart/items/:itemId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
    validateObjectId(req.params.itemId, "Cart item ID");
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/cart/items/:itemId");

    const cart = await cartService.removeCartItem(req.user._id, req.params.itemId);

    res.status(200).json({
        status: "success",
        message: "Cart item removed successfully",
        data: {
            cart,
        },
    });
});

// @desc    Clear current user's cart
// @route   DELETE /api/ecommerce/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/cart");

    const cart = await cartService.clearCart(req.user._id);

    res.status(200).json({
        status: "success",
        message: "Cart cleared successfully",
        data: {
            cart,
        },
    });
});

module.exports = {
    getCart,
    addCartItem,
    updateCartItem,
    removeCartItem,
    clearCart,
};
