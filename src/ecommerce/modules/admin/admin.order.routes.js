const express = require("express");
const router = express.Router();
const adminOrderController = require("./admin.order.controller");
const { protectEcommerce, requireEcommerceAdmin } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce, requireEcommerceAdmin);

router.get("/", adminOrderController.getOrders);
router.get("/:orderId", adminOrderController.getOrderById);
router.patch("/:orderId", adminOrderController.updateOrder);

module.exports = router;
