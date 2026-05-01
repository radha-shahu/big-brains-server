const express = require("express");
const router = express.Router();
const categoryController = require("./category.controller");

router.get("/", categoryController.getCategories);
router.get("/:categoryId", categoryController.getCategoryById);

module.exports = router;
