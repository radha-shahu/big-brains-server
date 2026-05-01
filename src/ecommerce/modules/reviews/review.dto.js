const reviewDTO = (review) => ({
    id: review._id,
    productId: review.product,
    userId: review.userId,
    userName: review.userName,
    rating: review.rating,
    title: review.title || "",
    comment: review.comment,
    isActive: review.isActive,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
});

const publicReviewDTO = (review) => ({
    id: review._id,
    userName: review.userName,
    rating: review.rating,
    title: review.title || "",
    comment: review.comment,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
});

const reviewListDTO = (reviews, includeInactive = false) => {
    return reviews.map((review) => (includeInactive ? reviewDTO(review) : publicReviewDTO(review)));
};

module.exports = {
    reviewDTO,
    publicReviewDTO,
    reviewListDTO,
};
