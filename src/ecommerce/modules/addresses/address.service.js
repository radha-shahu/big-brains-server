const Address = require("./address.model");
const { addressDTO, addressListDTO } = require("./address.dto");
const { NotFoundError } = require("../../../utils/errors");

const getAddresses = async (userId) => {
    const addresses = await Address.find({ userId }).sort({
        isDefaultShipping: -1,
        isDefaultBilling: -1,
        createdAt: -1,
    });

    return addressListDTO(addresses);
};

const getAddressById = async (userId, addressId) => {
    const address = await Address.findOne({ _id: addressId, userId });

    if (!address) {
        throw new NotFoundError("Address not found");
    }

    return addressDTO(address);
};

const unsetDefault = async (userId, fieldName, exceptAddressId = null) => {
    const query = { userId };

    if (exceptAddressId) {
        query._id = { $ne: exceptAddressId };
    }

    await Address.updateMany(query, { [fieldName]: false });
};

const applyDefaultFlags = async (userId, address) => {
    if (address.isDefaultShipping) {
        await unsetDefault(userId, "isDefaultShipping", address._id);
    }

    if (address.isDefaultBilling) {
        await unsetDefault(userId, "isDefaultBilling", address._id);
    }
};

const createAddress = async (userId, addressData) => {
    const addressCount = await Address.countDocuments({ userId });
    const address = await Address.create({
        ...addressData,
        userId,
        country: addressData.country || "India",
        type: addressData.type || "HOME",
        isDefaultShipping: addressData.isDefaultShipping || addressCount === 0,
        isDefaultBilling: addressData.isDefaultBilling || addressCount === 0,
    });

    await applyDefaultFlags(userId, address);

    return addressDTO(address);
};

const updateAddress = async (userId, addressId, updateData) => {
    const address = await Address.findOne({ _id: addressId, userId });

    if (!address) {
        throw new NotFoundError("Address not found");
    }

    Object.assign(address, updateData);
    await address.save();
    await applyDefaultFlags(userId, address);

    return addressDTO(address);
};

const deleteAddress = async (userId, addressId) => {
    const address = await Address.findOne({ _id: addressId, userId });

    if (!address) {
        throw new NotFoundError("Address not found");
    }

    const wasDefaultShipping = address.isDefaultShipping;
    const wasDefaultBilling = address.isDefaultBilling;
    await address.deleteOne();

    const nextAddress = await Address.findOne({ userId }).sort({ createdAt: -1 });

    if (nextAddress && (wasDefaultShipping || wasDefaultBilling)) {
        if (wasDefaultShipping) nextAddress.isDefaultShipping = true;
        if (wasDefaultBilling) nextAddress.isDefaultBilling = true;
        await nextAddress.save();
    }

    return getAddresses(userId);
};

const setDefaultAddress = async (userId, addressId, defaultType) => {
    const address = await Address.findOne({ _id: addressId, userId });

    if (!address) {
        throw new NotFoundError("Address not found");
    }

    if (defaultType === "shipping") {
        await unsetDefault(userId, "isDefaultShipping", address._id);
        address.isDefaultShipping = true;
    }

    if (defaultType === "billing") {
        await unsetDefault(userId, "isDefaultBilling", address._id);
        address.isDefaultBilling = true;
    }

    if (defaultType === "both") {
        await unsetDefault(userId, "isDefaultShipping", address._id);
        await unsetDefault(userId, "isDefaultBilling", address._id);
        address.isDefaultShipping = true;
        address.isDefaultBilling = true;
    }

    await address.save();
    return addressDTO(address);
};

module.exports = {
    getAddresses,
    getAddressById,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
};
