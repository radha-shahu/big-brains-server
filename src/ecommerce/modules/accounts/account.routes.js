const express = require("express");
const router = express.Router();
const accountController = require("./account.controller");
const { protectEcommerce } = require("../../middlewares/ecommerce-auth.middleware");

router.post("/auth/register", accountController.register);
router.post("/auth/login", accountController.login);

router.get("/profile", protectEcommerce, accountController.getProfile);
router.patch("/profile", protectEcommerce, accountController.updateProfile);
router.post("/auth/change-password", protectEcommerce, accountController.changePassword);

module.exports = router;
