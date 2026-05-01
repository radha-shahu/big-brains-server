const productService = require("./product.service");
const productValidation = require("./product.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateNoQueryParams } = require("../../../utils/validation");

// @desc    Discover merchandise products
// @route   GET /api/ecommerce/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
    productValidation.validateProductQuery(req.query);

    const result = await productService.getProducts(req.query);

    res.status(200).json({
        status: "success",
        results: result.products.length,
        data: {
            products: result.products,
            pagination: result.pagination,
        },
    });
});

// @desc    Get product detail page data
// @route   GET /api/ecommerce/products/:productId
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/products/:productId");

    const product = await productService.getProductById(req.params.productId);

    res.status(200).json({
        status: "success",
        data: {
            product,
        },
    });
});

module.exports = {
    getProducts,
    getProductById,
};
