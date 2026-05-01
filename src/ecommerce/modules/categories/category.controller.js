const categoryService = require("./category.service");
const categoryValidation = require("./category.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateNoQueryParams } = require("../../../utils/validation");

// @desc    Get active ecommerce categories
// @route   GET /api/ecommerce/categories
// @access  Public
const getCategories = asyncHandler(async (req, res) => {
    categoryValidation.validateCategoryQuery(req.query);

    const categories = await categoryService.getCategories(req.query);

    res.status(200).json({
        status: "success",
        results: categories.length,
        data: {
            categories,
        },
    });
});

// @desc    Get active ecommerce category detail
// @route   GET /api/ecommerce/categories/:categoryId
// @access  Public
const getCategoryById = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/categories/:categoryId");

    const category = await categoryService.getCategoryById(req.params.categoryId);

    res.status(200).json({
        status: "success",
        data: {
            category,
        },
    });
});

module.exports = {
    getCategories,
    getCategoryById,
};
