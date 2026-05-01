const wishlistService = require("./wishlist.service");
const wishlistValidation = require("./wishlist.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoQueryParams } = require("../../../utils/validation");

// @desc    Get current user's wishlist
// @route   GET /api/ecommerce/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/wishlist");

    const wishlist = await wishlistService.getWishlist(req.user._id);

    res.status(200).json({
        status: "success",
        data: {
            wishlist,
        },
    });
});

// @desc    Add product to current user's wishlist
// @route   POST /api/ecommerce/wishlist/items
// @access  Private
const addWishlistItem = asyncHandler(async (req, res) => {
    wishlistValidation.validateAddWishlistItem(req.body);

    const wishlist = await wishlistService.addWishlistItem(req.user._id, req.body.productId);

    res.status(200).json({
        status: "success",
        message: "Wishlist item added successfully",
        data: {
            wishlist,
        },
    });
});

// @desc    Remove item from current user's wishlist
// @route   DELETE /api/ecommerce/wishlist/items/:itemId
// @access  Private
const removeWishlistItem = asyncHandler(async (req, res) => {
    validateObjectId(req.params.itemId, "Wishlist item ID");
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/wishlist/items/:itemId");

    const wishlist = await wishlistService.removeWishlistItem(req.user._id, req.params.itemId);

    res.status(200).json({
        status: "success",
        message: "Wishlist item removed successfully",
        data: {
            wishlist,
        },
    });
});

// @desc    Remove product from current user's wishlist
// @route   DELETE /api/ecommerce/wishlist/products/:productId
// @access  Private
const removeWishlistProduct = asyncHandler(async (req, res) => {
    validateObjectId(req.params.productId, "Product ID");
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/wishlist/products/:productId");

    const wishlist = await wishlistService.removeWishlistProduct(req.user._id, req.params.productId);

    res.status(200).json({
        status: "success",
        message: "Wishlist product removed successfully",
        data: {
            wishlist,
        },
    });
});

// @desc    Clear current user's wishlist
// @route   DELETE /api/ecommerce/wishlist
// @access  Private
const clearWishlist = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/wishlist");

    const wishlist = await wishlistService.clearWishlist(req.user._id);

    res.status(200).json({
        status: "success",
        message: "Wishlist cleared successfully",
        data: {
            wishlist,
        },
    });
});

module.exports = {
    getWishlist,
    addWishlistItem,
    removeWishlistItem,
    removeWishlistProduct,
    clearWishlist,
};
