const categoryDTO = (category) => ({
    id: category._id,
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    imageUrl: category.imageUrl || "",
    displayOrder: category.displayOrder,
    isActive: category.isActive,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
});

const publicCategoryDTO = (category) => ({
    id: category._id,
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    imageUrl: category.imageUrl || "",
    displayOrder: category.displayOrder,
});

const categoryListDTO = (categories, includeInactive = false) => {
    return categories.map((category) => (includeInactive ? categoryDTO(category) : publicCategoryDTO(category)));
};

module.exports = {
    categoryDTO,
    publicCategoryDTO,
    categoryListDTO,
};
