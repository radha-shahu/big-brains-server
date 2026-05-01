const express = require("express");
const router = express.Router();
const adminAccountController = require("./admin.account.controller");
const { protectEcommerce, requireEcommerceAdmin } = require("../../middlewares/ecommerce-auth.middleware");

router.use(protectEcommerce, requireEcommerceAdmin);

router.get("/", adminAccountController.getAccounts);
router.get("/:accountId", adminAccountController.getAccountById);
router.patch("/:accountId", adminAccountController.updateAccount);

module.exports = router;
