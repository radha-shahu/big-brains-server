const productService = require("../products/product.service");
const productValidation = require("../products/product.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoUnknownFields } = require("../../../utils/validation");

const ALLOWED_PRODUCT_FIELDS = [
    "name",
    "slug",
    "category",
    "description",
    "price",
    "images",
    "variants",
    "popularityScore",
    "isActive",
];

// @desc    Get all merchandise products for admin
// @route   GET /api/ecommerce/admin/products
// @access  Private/Admin
const getProducts = asyncHandler(async (req, res) => {
    productValidation.validateAdminProductQuery(req.query);

    const result = await productService.getProductsForAdmin(req.query);

    res.status(200).json({
        status: "success",
        results: result.products.length,
        data: result,
    });
});

// @desc    Get merchandise product for admin
// @route   GET /api/ecommerce/admin/products/:productId
// @access  Private/Admin
const getProductById = asyncHandler(async (req, res) => {
    const product = await productService.getProductByIdForAdmin(req.params.productId);

    res.status(200).json({
        status: "success",
        data: {
            product,
        },
    });
});

// @desc    Create merchandise product
// @route   POST /api/ecommerce/admin/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
    productValidation.validateProductPayload(req.body);
    validateNoUnknownFields(req.body, ALLOWED_PRODUCT_FIELDS, "POST /api/ecommerce/admin/products");

    const product = await productService.createProduct(req.body);

    res.status(201).json({
        status: "success",
        message: "Product created successfully",
        data: {
            product,
        },
    });
});

// @desc    Update merchandise product
// @route   PATCH /api/ecommerce/admin/products/:productId
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
    validateObjectId(req.params.productId, "Product ID");
    productValidation.validateProductPayload(req.body, true);
    validateNoUnknownFields(req.body, ALLOWED_PRODUCT_FIELDS, "PATCH /api/ecommerce/admin/products/:productId");

    const product = await productService.updateProduct(req.params.productId, req.body);

    res.status(200).json({
        status: "success",
        message: "Product updated successfully",
        data: {
            product,
        },
    });
});

// @desc    Soft-delete merchandise product
// @route   DELETE /api/ecommerce/admin/products/:productId
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
    validateObjectId(req.params.productId, "Product ID");

    const product = await productService.deleteProduct(req.params.productId);

    res.status(200).json({
        status: "success",
        message: "Product deleted successfully",
        data: {
            product,
        },
    });
});

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};
