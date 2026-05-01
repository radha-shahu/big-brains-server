const express = require("express");
const router = express.Router();
const accountRoutes = require("../modules/accounts/account.routes");
const productRoutes = require("../modules/products/product.routes");
const categoryRoutes = require("../modules/categories/category.routes");
const cartRoutes = require("../modules/cart/cart.routes");
const reviewRoutes = require("../modules/reviews/review.routes");
const wishlistRoutes = require("../modules/wishlist/wishlist.routes");
const addressRoutes = require("../modules/addresses/address.routes");
const checkoutRoutes = require("../modules/checkout/checkout.routes");
const orderRoutes = require("../modules/orders/order.routes");
const adminAccountRoutes = require("../modules/admin/admin.account.routes");
const adminOrderRoutes = require("../modules/admin/admin.order.routes");
const adminProductRoutes = require("../modules/admin/admin.product.routes");
const adminCategoryRoutes = require("../modules/admin/admin.category.routes");

router.get("/", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Ecommerce service is running",
        version: "1.0.0",
    });
});

router.use("/", accountRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/cart", cartRoutes);
router.use("/reviews", reviewRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/addresses", addressRoutes);
router.use("/checkout", checkoutRoutes);
router.use("/orders", orderRoutes);
router.use("/admin/accounts", adminAccountRoutes);
router.use("/admin/orders", adminOrderRoutes);
router.use("/admin/products", adminProductRoutes);
router.use("/admin/categories", adminCategoryRoutes);

module.exports = router;
