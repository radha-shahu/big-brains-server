const jwt = require("jsonwebtoken");
const Account = require("../modules/accounts/account.model");
const config = require("../../config/env");
const { asyncHandler } = require("../../middlewares/error.middleware");
const { ERROR_CODES, ForbiddenError, UnauthorizedError } = require("../../utils/errors");

const protectEcommerce = asyncHandler(async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        throw new UnauthorizedError("You are not logged in! Please log in to get access.");
    }

    let decoded;
    try {
        decoded = jwt.verify(token, config.jwtSecret);
    } catch (error) {
        throw new UnauthorizedError("Invalid or expired token. Please log in again.");
    }

    if (decoded.tokenType !== "ECOMMERCE" || !decoded.ecommerceAccountId) {
        throw new UnauthorizedError("Invalid ecommerce token. Please log in again.", ERROR_CODES.INVALID_ECOMMERCE_TOKEN);
    }

    const account = await Account.findById(decoded.ecommerceAccountId);

    if (!account) {
        throw new UnauthorizedError("The account belonging to this token no longer exists.");
    }

    if (!account.isActive) {
        throw new UnauthorizedError("Your account has been disabled. Please contact administrator.", ERROR_CODES.ACCOUNT_DISABLED);
    }

    req.ecommerceAccount = account;
    req.user = account;
    next();
});

const requireEcommerceRole = (...allowedRoles) => {
    return asyncHandler(async (req, res, next) => {
        if (!req.ecommerceAccount) {
            throw new UnauthorizedError("Authentication required");
        }

        if (!allowedRoles.includes(req.ecommerceAccount.role)) {
            throw new ForbiddenError("FORBIDDEN");
        }

        next();
    });
};

const requireEcommerceAdmin = requireEcommerceRole("ADMIN");

module.exports = {
    protectEcommerce,
    requireEcommerceRole,
    requireEcommerceAdmin,
};
