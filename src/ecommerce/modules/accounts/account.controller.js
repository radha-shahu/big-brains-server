const accountService = require("./account.service");
const accountValidation = require("./account.validation");
const { asyncHandler } = require("../../../middlewares/error.middleware");
const { validateNoQueryParams, validateNoUnknownFields } = require("../../../utils/validation");

// @desc    Register ecommerce customer
// @route   POST /api/ecommerce/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
    accountValidation.validateRegister(req.body);
    validateNoUnknownFields(req.body, ["firstName", "lastName", "email", "phone", "password"], "POST /api/ecommerce/auth/register");

    const { account, token } = await accountService.registerCustomer(req.body);

    res.status(201).json({
        status: "success",
        message: "Registration successful",
        token,
        data: {
            account,
        },
    });
});

// @desc    Login ecommerce customer/admin
// @route   POST /api/ecommerce/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
    accountValidation.validateLogin(req.body);
    validateNoUnknownFields(req.body, ["email", "password"], "POST /api/ecommerce/auth/login");

    const { email, password } = req.body;
    const { account, token } = await accountService.login(email, password);

    res.status(200).json({
        status: "success",
        message: "Login successful",
        token,
        data: {
            account,
        },
    });
});

// @desc    Get ecommerce profile
// @route   GET /api/ecommerce/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
    validateNoQueryParams(req.query, "GET /api/ecommerce/profile");

    const profile = accountService.getProfile(req.ecommerceAccount);

    res.status(200).json({
        status: "success",
        data: {
            profile,
        },
    });
});

// @desc    Update ecommerce profile
// @route   PATCH /api/ecommerce/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
    accountValidation.validateUpdateProfile(req.body);

    const profile = await accountService.updateProfile(req.ecommerceAccount._id, req.body);

    res.status(200).json({
        status: "success",
        message: "Profile updated successfully",
        data: {
            profile,
        },
    });
});

// @desc    Change ecommerce account password
// @route   POST /api/ecommerce/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
    accountValidation.validateChangePassword(req.body);
    validateNoUnknownFields(req.body, ["currentPassword", "newPassword"], "POST /api/ecommerce/auth/change-password");

    const result = await accountService.changePassword(
        req.ecommerceAccount._id,
        req.body.currentPassword,
        req.body.newPassword
    );

    res.status(200).json({
        status: "success",
        message: result.message,
    });
});

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword,
};
