const express = require("express");
const router = express.Router();
const adminCategoryController = require("./admin.category.controller");
const { protectEcommerce, requireEcommerceAdmin } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce, requireEcommerceAdmin);

router.post("/", adminCategoryController.createCategory);
router.get("/", adminCategoryController.getCategories);
router.get("/:categoryId", adminCategoryController.getCategoryById);
router.patch("/:categoryId", adminCategoryController.updateCategory);
router.delete("/:categoryId", adminCategoryController.deleteCategory);

module.exports = router;
