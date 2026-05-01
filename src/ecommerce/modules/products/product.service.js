const mongoose = require("mongoose");
const Product = require("./product.model");
const { productDTO, productListDTO } = require("./product.dto");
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

const buildProductQuery = (filters = {}) => {
    const query = { isActive: true };

    if (filters.search) {
        const search = escapeRegExp(filters.search);
        query.$or = [
            { name: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } },
        ];
    }

    if (filters.category) {
        query.category = filters.category.toLowerCase();
    }

    if (filters.size || filters.color) {
        query.variants = {
            $elemMatch: {
                ...(filters.size && { size: filters.size }),
                ...(filters.color && { color: { $regex: `^${escapeRegExp(filters.color)}$`, $options: "i" } }),
            },
        };
    }

    if (filters.stockStatus) {
        query.stockStatus = filters.stockStatus;
    }

    return query;
};

const buildAdminProductQuery = (filters = {}) => {
    const query = buildProductQuery(filters);

    if (filters.isActive !== undefined) {
        query.isActive = filters.isActive === "true";
    } else {
        delete query.isActive;
    }

    return query;
};

const getSortOptions = (sort) => {
    const sorts = {
        price_asc: { price: 1 },
        price_desc: { price: -1 },
        newest: { createdAt: -1 },
        popularity: { popularityScore: -1, createdAt: -1 },
    };

    return sorts[sort] || sorts.newest;
};

const prepareProductData = (productData) => {
    const data = { ...productData };

    if (data.name && !data.slug) {
        data.slug = slugify(data.name);
    }

    if (data.category) {
        data.category = data.category.toLowerCase();
    }

    if (data.images && data.images.length > 0 && !data.images.some((image) => image.isPrimary)) {
        data.images = data.images.map((image, index) => ({
            ...image,
            isPrimary: index === 0,
        }));
    }

    return data;
};

const getProducts = async (filters = {}) => {
    const page = Number(filters.page) || 1;
    const limit = Math.min(Number(filters.limit) || 20, 50);
    const skip = (page - 1) * limit;
    const query = buildProductQuery(filters);

    const [products, total] = await Promise.all([
        Product.find(query).sort(getSortOptions(filters.sort)).skip(skip).limit(limit),
        Product.countDocuments(query),
    ]);

    return {
        products: productListDTO(products),
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    };
};

const getProductsForAdmin = async (filters = {}) => {
    const page = Number(filters.page) || 1;
    const limit = Math.min(Number(filters.limit) || 20, 50);
    const skip = (page - 1) * limit;
    const query = buildAdminProductQuery(filters);

    const [products, total] = await Promise.all([
        Product.find(query).sort(getSortOptions(filters.sort)).skip(skip).limit(limit),
        Product.countDocuments(query),
    ]);

    return {
        products: products.map(productDTO),
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    };
};

const getProductById = async (productId) => {
    const query =
        mongoose.Types.ObjectId.isValid(productId) && productId.length === 24
            ? { _id: productId, isActive: true }
            : { slug: productId, isActive: true };

    const product = await Product.findOne(query);

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    return productDTO(product);
};

const getProductByIdForAdmin = async (productId) => {
    const query =
        mongoose.Types.ObjectId.isValid(productId) && productId.length === 24
            ? { _id: productId }
            : { slug: productId };

    const product = await Product.findOne(query);

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    return productDTO(product);
};

const createProduct = async (productData) => {
    const data = prepareProductData(productData);
    const existingProduct = await Product.findOne({ slug: data.slug });

    if (existingProduct) {
        throw new ConflictError("Product with this slug already exists");
    }

    const product = await Product.create(data);
    return productDTO(product);
};

const updateProduct = async (productId, updateData) => {
    const product = await Product.findById(productId);

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    const data = prepareProductData(updateData);

    if (data.slug && data.slug !== product.slug) {
        const existingProduct = await Product.findOne({ slug: data.slug, _id: { $ne: product._id } });
        if (existingProduct) {
            throw new ConflictError("Product with this slug already exists");
        }
    }

    Object.assign(product, data);
    await product.save();

    return productDTO(product);
};

const deleteProduct = async (productId) => {
    const product = await Product.findByIdAndUpdate(
        productId,
        { isActive: false },
        {
            new: true,
            runValidators: true,
        }
    );

    if (!product) {
        throw new NotFoundError("Product not found");
    }

    return productDTO(product);
};

module.exports = {
    getProducts,
    getProductsForAdmin,
    getProductById,
    getProductByIdForAdmin,
    createProduct,
    updateProduct,
    deleteProduct,
};
