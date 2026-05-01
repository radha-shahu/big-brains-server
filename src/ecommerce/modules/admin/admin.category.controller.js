const categoryService = require("../categories/category.service");
const categoryValidation = require("../categories/category.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoQueryParams, validateNoUnknownFields } = require("../../../utils/validation");

const ALLOWED_CATEGORY_FIELDS = ["name", "slug", "description", "imageUrl", "displayOrder", "isActive"];

// @desc    Create ecommerce category
// @route   POST /api/ecommerce/admin/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
    categoryValidation.validateCategoryPayload(req.body);
    validateNoUnknownFields(req.body, ALLOWED_CATEGORY_FIELDS, "POST /api/ecommerce/admin/categories");

    const category = await categoryService.createCategory(req.body);

    res.status(201).json({
        status: "success",
        message: "Category created successfully",
        data: {
            category,
        },
    });
});

// @desc    Get all ecommerce categories for admin
// @route   GET /api/ecommerce/admin/categories
// @access  Private/Admin
const getCategories = asyncHandler(async (req, res) => {
    categoryValidation.validateCategoryQuery(req.query, true);

    const categories = await categoryService.getCategories(req.query, true);

    res.status(200).json({
        status: "success",
        results: categories.length,
        data: {
            categories,
        },
    });
});

// @desc    Get ecommerce category for admin
// @route   GET /api/ecommerce/admin/categories/:categoryId
// @access  Private/Admin
const getCategoryById = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/admin/categories/:categoryId");

    const category = await categoryService.getCategoryById(req.params.categoryId, true);

    res.status(200).json({
        status: "success",
        data: {
            category,
        },
    });
});

// @desc    Update ecommerce category
// @route   PATCH /api/ecommerce/admin/categories/:categoryId
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
    validateObjectId(req.params.categoryId, "Category ID");
    categoryValidation.validateCategoryPayload(req.body, true);
    validateNoUnknownFields(req.body, ALLOWED_CATEGORY_FIELDS, "PATCH /api/ecommerce/admin/categories/:categoryId");

    const category = await categoryService.updateCategory(req.params.categoryId, req.body);

    res.status(200).json({
        status: "success",
        message: "Category updated successfully",
        data: {
            category,
        },
    });
});

// @desc    Soft-delete ecommerce category
// @route   DELETE /api/ecommerce/admin/categories/:categoryId
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
    validateObjectId(req.params.categoryId, "Category ID");
    validateNoQueryParams(req.query, "DELETE /api/ecommerce/admin/categories/:categoryId");

    const category = await categoryService.deleteCategory(req.params.categoryId);

    res.status(200).json({
        status: "success",
        message: "Category deleted successfully",
        data: {
            category,
        },
    });
});

module.exports = {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
};
