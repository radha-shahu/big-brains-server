const Account = require("../accounts/account.model");
const { accountDTO } = require("../accounts/account.dto");
const { BadRequestError, ERROR_CODES, NotFoundError } = require("../../../utils/errors");

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildAccountQuery = (filters = {}) => {
    const query = {};

    if (filters.role) {
        query.role = filters.role;
    }

    if (filters.isActive !== undefined) {
        query.isActive = filters.isActive === "true";
    }

    if (filters.search) {
        const search = escapeRegExp(filters.search);
        query.$or = [
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
        ];
    }

    return query;
};

const getAccounts = async (filters = {}) => {
    const page = Number(filters.page) || 1;
    const limit = Math.min(Number(filters.limit) || 20, 50);
    const skip = (page - 1) * limit;
    const query = buildAccountQuery(filters);

    const [accounts, total] = await Promise.all([
        Account.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
        Account.countDocuments(query),
    ]);

    return {
        accounts: accounts.map(accountDTO),
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    };
};

const getAccountById = async (accountId) => {
    const account = await Account.findById(accountId);

    if (!account) {
        throw new NotFoundError("Account not found");
    }

    return accountDTO(account);
};

const updateAccount = async (adminAccountId, accountId, updateData) => {
    if (adminAccountId.toString() === accountId.toString() && updateData.isActive === false) {
        throw new BadRequestError("You cannot deactivate your own admin account", ERROR_CODES.SELF_DEACTIVATION_NOT_ALLOWED);
    }

    const account = await Account.findByIdAndUpdate(accountId, updateData, {
        new: true,
        runValidators: true,
    });

    if (!account) {
        throw new NotFoundError("Account not found");
    }

    return accountDTO(account);
};

module.exports = {
    getAccounts,
    getAccountById,
    updateAccount,
};
