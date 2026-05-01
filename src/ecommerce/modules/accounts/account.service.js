const jwt = require("jsonwebtoken");
const Account = require("./account.model");
const { ECOMMERCE_ROLES } = require("./account.model");
const { accountDTO } = require("./account.dto");
const config = require("../../../config/env");
const { BadRequestError, ConflictError, NotFoundError, UnauthorizedError, ERROR_CODES } = require("../../../utils/errors");

const generateEcommerceToken = (accountId) => {
    return jwt.sign({ ecommerceAccountId: accountId, tokenType: "ECOMMERCE" }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn,
    });
};

const registerCustomer = async (accountData) => {
    const email = accountData.email.toLowerCase();
    const existingAccount = await Account.findOne({ email });

    if (existingAccount) {
        throw new ConflictError("Account with this email already exists");
    }

    const account = await Account.create({
        firstName: accountData.firstName,
        lastName: accountData.lastName,
        email,
        phone: accountData.phone,
        password: accountData.password,
        role: ECOMMERCE_ROLES.CUSTOMER,
    });

    return {
        account: accountDTO(account),
        token: generateEcommerceToken(account._id),
    };
};

const login = async (email, password) => {
    const account = await Account.findOne({ email: email.toLowerCase() }).select("+password");

    if (!account) {
        throw new UnauthorizedError("Invalid email or password", ERROR_CODES.INVALID_CREDENTIALS);
    }

    if (!account.isActive) {
        throw new UnauthorizedError("Your account has been disabled. Please contact administrator.", ERROR_CODES.ACCOUNT_DISABLED);
    }

    if (!(await account.comparePassword(password))) {
        throw new UnauthorizedError("Invalid email or password", ERROR_CODES.INVALID_CREDENTIALS);
    }

    return {
        account: accountDTO(account),
        token: generateEcommerceToken(account._id),
    };
};

const getProfile = (account) => {
    return accountDTO(account);
};

const updateProfile = async (accountId, updateData) => {
    const filteredData = {};
    ["firstName", "lastName", "email", "phone"].forEach((field) => {
        if (updateData[field] !== undefined) {
            filteredData[field] = updateData[field];
        }
    });

    if (filteredData.email) {
        filteredData.email = filteredData.email.toLowerCase();
        const existingAccount = await Account.findOne({ email: filteredData.email });
        if (existingAccount && existingAccount._id.toString() !== accountId.toString()) {
            throw new ConflictError("Email is already taken");
        }
    }

    const account = await Account.findByIdAndUpdate(accountId, filteredData, {
        new: true,
        runValidators: true,
    });

    if (!account) {
        throw new NotFoundError("Account not found");
    }

    return accountDTO(account);
};

const changePassword = async (accountId, currentPassword, newPassword) => {
    const account = await Account.findById(accountId).select("+password");

    if (!account) {
        throw new BadRequestError("Account not found", ERROR_CODES.RESOURCE_NOT_FOUND);
    }

    if (!(await account.comparePassword(currentPassword))) {
        throw new UnauthorizedError("Current password is incorrect", ERROR_CODES.INVALID_CREDENTIALS);
    }

    account.password = newPassword;
    await account.save();

    return {
        message: "Password changed successfully",
    };
};

module.exports = {
    generateEcommerceToken,
    registerCustomer,
    login,
    getProfile,
    updateProfile,
    changePassword,
};
