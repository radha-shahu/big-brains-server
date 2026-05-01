const accountDTO = (account) => ({
    id: account._id,
    firstName: account.firstName,
    lastName: account.lastName,
    fullName: account.fullName || `${account.firstName} ${account.lastName}`,
    email: account.email,
    phone: account.phone || "",
    role: account.role,
    isActive: account.isActive,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
});

module.exports = {
    accountDTO,
};
