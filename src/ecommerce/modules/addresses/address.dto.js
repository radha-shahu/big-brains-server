const addressDTO = (address) => ({
    id: address._id,
    userId: address.userId,
    fullName: address.fullName,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 || "",
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
    type: address.type,
    isDefaultShipping: address.isDefaultShipping,
    isDefaultBilling: address.isDefaultBilling,
    createdAt: address.createdAt,
    updatedAt: address.updatedAt,
});

const addressListDTO = (addresses) => addresses.map(addressDTO);

module.exports = {
    addressDTO,
    addressListDTO,
};
