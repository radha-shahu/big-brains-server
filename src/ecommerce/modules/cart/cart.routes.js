const express = require("express");
const router = express.Router();
const cartController = require("./cart.controller");
const { protectEcommerce } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce);

router.get("/", cartController.getCart);
router.delete("/", cartController.clearCart);
router.post("/items", cartController.addCartItem);
router.patch("/items/:itemId", cartController.updateCartItem);
router.delete("/items/:itemId", cartController.removeCartItem);

module.exports = router;
