const express = require("express");
const router = express.Router();
const addressController = require("./address.controller");
const { protectEcommerce } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce);

router.get("/", addressController.getAddresses);
router.post("/", addressController.createAddress);
router.get("/:addressId", addressController.getAddressById);
router.patch("/:addressId", addressController.updateAddress);
router.delete("/:addressId", addressController.deleteAddress);
router.patch("/:addressId/default", addressController.setDefaultAddress);

module.exports = router;
