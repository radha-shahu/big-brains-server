const express = require("express");
const router = express.Router();
const checkoutController = require("./checkout.controller");
const { protectEcommerce } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce);

router.post("/preview", checkoutController.previewCheckout);
router.post("/place-order", checkoutController.placeOrder);

module.exports = router;
