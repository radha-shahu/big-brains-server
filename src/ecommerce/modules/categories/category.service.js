const mongoose = require("mongoose");
const Category = require("./category.model");
const { categoryDTO, categoryListDTO, publicCategoryDTO } = require("./category.dto");
const { ConflictError, NotFoundError } = require("../../../utils/errors");

const slugify = (value) => {
    return value
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const prepareCategoryData = (categoryData) => {
    const data = { ...categoryData };

    if (data.name && !data.slug) {
        data.slug = slugify(data.name);
    }

    if (data.slug) {
        data.slug = slugify(data.slug);
    }

    return data;
};

const buildCategoryQuery = (filters = {}, includeInactive = false) => {
    const query = {};

    if (!includeInactive) {
        query.isActive = true;
    } else if (filters.isActive !== undefined) {
        query.isActive = filters.isActive === "true";
    }

    if (filters.search) {
        const search = escapeRegExp(filters.search);
        query.$or = [
            { name: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
        ];
    }

    return query;
};

const getCategories = async (filters = {}, includeInactive = false) => {
    const categories = await Category.find(buildCategoryQuery(filters, includeInactive)).sort({
        displayOrder: 1,
        name: 1,
    });

    return categoryListDTO(categories, includeInactive);
};

const getCategoryById = async (categoryId, includeInactive = false) => {
    const query =
        mongoose.Types.ObjectId.isValid(categoryId) && categoryId.length === 24
            ? { _id: categoryId }
            : { slug: categoryId };

    if (!includeInactive) {
        query.isActive = true;
    }

    const category = await Category.findOne(query);

    if (!category) {
        throw new NotFoundError("Category not found");
    }

    return includeInactive ? categoryDTO(category) : publicCategoryDTO(category);
};

const createCategory = async (categoryData) => {
    const data = prepareCategoryData(categoryData);
    const existingCategory = await Category.findOne({ slug: data.slug });

    if (existingCategory) {
        throw new ConflictError("Category with this slug already exists");
    }

    const category = await Category.create(data);
    return categoryDTO(category);
};

const updateCategory = async (categoryId, updateData) => {
    const category = await Category.findById(categoryId);

    if (!category) {
        throw new NotFoundError("Category not found");
    }

    const data = prepareCategoryData(updateData);

    if (data.slug && data.slug !== category.slug) {
        const existingCategory = await Category.findOne({ slug: data.slug, _id: { $ne: category._id } });
        if (existingCategory) {
            throw new ConflictError("Category with this slug already exists");
        }
    }

    Object.assign(category, data);
    await category.save();

    return categoryDTO(category);
};

const deleteCategory = async (categoryId) => {
    const category = await Category.findByIdAndUpdate(
        categoryId,
        { isActive: false },
        {
            new: true,
            runValidators: true,
        }
    );

    if (!category) {
        throw new NotFoundError("Category not found");
    }

    return categoryDTO(category);
};

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};
