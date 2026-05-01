const express = require("express");
const router = express.Router();
const reviewController = require("./review.controller");
const { protectEcommerce } = require("../../middlewares/ecommerce-auth.middleware");

router.get("/products/:productId", reviewController.getProductReviews);

router.use(protectEcommerce);

router.post("/", reviewController.createReview);
router.patch("/:reviewId", reviewController.updateReview);
router.delete("/:reviewId", reviewController.deleteReview);

module.exports = router;
