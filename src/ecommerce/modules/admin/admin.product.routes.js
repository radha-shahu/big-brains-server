const express = require("express");
const router = express.Router();
const adminProductController = require("./admin.product.controller");
const { protectEcommerce, requireEcommerceAdmin } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce, requireEcommerceAdmin);

router.post("/", adminProductController.createProduct);
router.get("/", adminProductController.getProducts);
router.get("/:productId", adminProductController.getProductById);
router.patch("/:productId", adminProductController.updateProduct);
router.delete("/:productId", adminProductController.deleteProduct);

module.exports = router;
