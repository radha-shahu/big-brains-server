const express = require("express");
const router = express.Router();
const wishlistController = require("./wishlist.controller");
const { protectEcommerce } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce);

router.get("/", wishlistController.getWishlist);
router.delete("/", wishlistController.clearWishlist);
router.post("/items", wishlistController.addWishlistItem);
router.delete("/items/:itemId", wishlistController.removeWishlistItem);
router.delete("/products/:productId", wishlistController.removeWishlistProduct);

module.exports = router;
