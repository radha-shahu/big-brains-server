const express = require("express");
const router = express.Router();
const orderController = require("./order.controller");
const { protectEcommerce } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce);

router.get("/", orderController.getOrders);
router.get("/:orderId", orderController.getOrderById);

module.exports = router;
