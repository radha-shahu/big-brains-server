const adminAccountService = require("./admin.account.service");
const adminAccountValidation = require("./admin.account.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateObjectId, validateNoQueryParams } = require("../../../utils/validation");

// @desc    Get ecommerce accounts for admin
// @route   GET /api/ecommerce/admin/accounts
// @access  Private/Ecommerce Admin
const getAccounts = asyncHandler(async (req, res) => {
    adminAccountValidation.validateAccountQuery(req.query);

    const result = await adminAccountService.getAccounts(req.query);

    res.status(200).json({
        status: "success",
        results: result.accounts.length,
        data: result,
    });
});

// @desc    Get ecommerce account for admin
// @route   GET /api/ecommerce/admin/accounts/:accountId
// @access  Private/Ecommerce Admin
const getAccountById = asyncHandler(async (req, res) => {
    validateObjectId(req.params.accountId, "Account ID");
    validateNoQueryParams(req.query, "GET /api/ecommerce/admin/accounts/:accountId");

    const account = await adminAccountService.getAccountById(req.params.accountId);

    res.status(200).json({
        status: "success",
        data: {
            account,
        },
    });
});

// @desc    Update ecommerce account for admin
// @route   PATCH /api/ecommerce/admin/accounts/:accountId
// @access  Private/Ecommerce Admin
const updateAccount = asyncHandler(async (req, res) => {
    validateObjectId(req.params.accountId, "Account ID");
    adminAccountValidation.validateUpdateAccount(req.body);

    const account = await adminAccountService.updateAccount(req.ecommerceAccount._id, req.params.accountId, req.body);

    res.status(200).json({
        status: "success",
        message: "Account updated successfully",
        data: {
            account,
        },
    });
});

module.exports = {
    getAccounts,
    getAccountById,
    updateAccount,
};
