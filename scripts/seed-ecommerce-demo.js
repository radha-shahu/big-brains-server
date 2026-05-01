/**
 * Seed Script: Populate Ecommerce Demo Data
 *
 * Usage: node scripts/seed-ecommerce-demo.js
 */

require("dotenv").config();
const { connectEcommerceDB, ecommerceConnection } = require("../src/ecommerce/config/db");
const Account = require("../src/ecommerce/modules/accounts/account.model");
const { ECOMMERCE_ROLES } = require("../src/ecommerce/modules/accounts/account.model");
const Category = require("../src/ecommerce/modules/categories/category.model");
const Product = require("../src/ecommerce/modules/products/product.model");
const Address = require("../src/ecommerce/modules/addresses/address.model");
const Wishlist = require("../src/ecommerce/modules/wishlist/wishlist.model");
const Cart = require("../src/ecommerce/modules/cart/cart.model");
const Review = require("../src/ecommerce/modules/reviews/review.model");

const DEFAULT_PASSWORD = "password123";

const categories = [
    {
        name: "Apparel",
        slug: "apparel",
        description: "Wearable merchandise including hoodies, tees, and caps.",
        imageUrl: "https://images.unsplash.com/photo-1523381294911-8d3cead13475",
        displayOrder: 1,
    },
    {
        name: "Accessories",
        slug: "accessories",
        description: "Everyday accessories for work, travel, and campus life.",
        imageUrl: "https://images.unsplash.com/photo-1511556820780-d912e42b4980",
        displayOrder: 2,
    },
    {
        name: "Desk Gear",
        slug: "desk-gear",
        description: "Useful gear for focused workspaces and study desks.",
        imageUrl: "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
        displayOrder: 3,
    },
    {
        name: "Drinkware",
        slug: "drinkware",
        description: "Bottles, mugs, and tumblers for daily hydration.",
        imageUrl: "https://images.unsplash.com/photo-1523362628745-0c100150b504",
        displayOrder: 4,
    },
];

const products = [
    {
        name: "Classic Black Hoodie",
        slug: "classic-black-hoodie",
        category: "apparel",
        description: "Soft fleece hoodie with a clean Big Brains chest mark and relaxed everyday fit.",
        price: 2499,
        popularityScore: 95,
        images: [{ url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7", altText: "Black hoodie", isPrimary: true }],
        variants: [
            { sku: "BB-HOOD-BLK-S", size: "S", color: "Black", stock: 8 },
            { sku: "BB-HOOD-BLK-M", size: "M", color: "Black", stock: 14 },
            { sku: "BB-HOOD-BLK-L", size: "L", color: "Black", stock: 10 },
            { sku: "BB-HOOD-BLK-XL", size: "XL", color: "Black", stock: 5 },
        ],
    },
    {
        name: "Everyday Logo Tee",
        slug: "everyday-logo-tee",
        category: "apparel",
        description: "Breathable cotton tee with a small woven logo label and regular fit.",
        price: 899,
        popularityScore: 88,
        images: [{ url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab", altText: "Logo tee", isPrimary: true }],
        variants: [
            { sku: "BB-TEE-WHT-S", size: "S", color: "White", stock: 18 },
            { sku: "BB-TEE-WHT-M", size: "M", color: "White", stock: 24 },
            { sku: "BB-TEE-WHT-L", size: "L", color: "White", stock: 17 },
            { sku: "BB-TEE-NVY-M", size: "M", color: "Navy", stock: 12 },
        ],
    },
    {
        name: "Campus Baseball Cap",
        slug: "campus-baseball-cap",
        category: "apparel",
        description: "Six-panel cotton cap with adjustable back strap and embroidered logo.",
        price: 699,
        popularityScore: 71,
        images: [{ url: "https://images.unsplash.com/photo-1521369909029-2afed882baee", altText: "Baseball cap", isPrimary: true }],
        variants: [
            { sku: "BB-CAP-BLK-M", size: "M", color: "Black", stock: 22 },
            { sku: "BB-CAP-BEI-M", size: "M", color: "Beige", stock: 9 },
        ],
    },
    {
        name: "Canvas Tote Bag",
        slug: "canvas-tote-bag",
        category: "accessories",
        description: "Heavy canvas tote with reinforced handles and enough room for a laptop and books.",
        price: 799,
        popularityScore: 80,
        images: [{ url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7", altText: "Canvas tote bag", isPrimary: true }],
        variants: [
            { sku: "BB-TOTE-NAT-M", size: "M", color: "Natural", stock: 20 },
            { sku: "BB-TOTE-BLK-M", size: "M", color: "Black", stock: 11 },
        ],
    },
    {
        name: "Sticker Pack",
        slug: "sticker-pack",
        category: "accessories",
        description: "A playful set of vinyl stickers for laptops, notebooks, and water bottles.",
        price: 199,
        popularityScore: 67,
        images: [{ url: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe", altText: "Sticker pack", isPrimary: true }],
        variants: [
            { sku: "BB-STICKER-MIX-M", size: "M", color: "Mixed", stock: 50 },
        ],
    },
    {
        name: "Insulated Steel Bottle",
        slug: "insulated-steel-bottle",
        category: "drinkware",
        description: "Double-wall insulated bottle that keeps drinks cold through long workdays.",
        price: 1199,
        popularityScore: 91,
        images: [{ url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8", altText: "Steel bottle", isPrimary: true }],
        variants: [
            { sku: "BB-BOTTLE-BLK-M", size: "M", color: "Black", stock: 16 },
            { sku: "BB-BOTTLE-SLV-M", size: "M", color: "Silver", stock: 13 },
        ],
    },
    {
        name: "Ceramic Desk Mug",
        slug: "ceramic-desk-mug",
        category: "drinkware",
        description: "Matte ceramic mug with a comfortable handle and subtle logo print.",
        price: 599,
        popularityScore: 64,
        images: [{ url: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d", altText: "Ceramic mug", isPrimary: true }],
        variants: [
            { sku: "BB-MUG-WHT-M", size: "M", color: "White", stock: 19 },
            { sku: "BB-MUG-GRN-M", size: "M", color: "Green", stock: 7 },
        ],
    },
    {
        name: "Desk Mat",
        slug: "desk-mat",
        category: "desk-gear",
        description: "Wide anti-slip desk mat for keyboard, mouse, notebook, and coffee space.",
        price: 1499,
        popularityScore: 76,
        images: [{ url: "https://images.unsplash.com/photo-1616628188859-7a11abb6fcc9", altText: "Desk mat", isPrimary: true }],
        variants: [
            { sku: "BB-MAT-GRY-L", size: "L", color: "Grey", stock: 10 },
            { sku: "BB-MAT-BLK-L", size: "L", color: "Black", stock: 6 },
        ],
    },
    {
        name: "Notebook Set",
        slug: "notebook-set",
        category: "desk-gear",
        description: "Three ruled notebooks with thick covers and smooth writing paper.",
        price: 499,
        popularityScore: 58,
        images: [{ url: "https://images.unsplash.com/photo-1517842645767-c639042777db", altText: "Notebook set", isPrimary: true }],
        variants: [
            { sku: "BB-NOTE-MIX-M", size: "M", color: "Mixed", stock: 30 },
        ],
    },
    {
        name: "Laptop Sleeve",
        slug: "laptop-sleeve",
        category: "accessories",
        description: "Padded laptop sleeve with soft lining and a low-profile front pocket.",
        price: 1399,
        popularityScore: 73,
        images: [{ url: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed", altText: "Laptop sleeve", isPrimary: true }],
        variants: [
            { sku: "BB-SLEEVE-BLK-M", size: "M", color: "Black", stock: 8 },
            { sku: "BB-SLEEVE-GRY-L", size: "L", color: "Grey", stock: 3 },
        ],
    },
];

const accounts = [
    {
        firstName: "Store",
        lastName: "Admin",
        email: "store-admin@example.com",
        phone: "+911111111111",
        password: DEFAULT_PASSWORD,
        role: ECOMMERCE_ROLES.ADMIN,
    },
    {
        firstName: "Aarav",
        lastName: "Sharma",
        email: "aarav@example.com",
        phone: "+919999999999",
        password: DEFAULT_PASSWORD,
        role: ECOMMERCE_ROLES.CUSTOMER,
    },
    {
        firstName: "Mira",
        lastName: "Kapoor",
        email: "mira@example.com",
        phone: "+918888888888",
        password: DEFAULT_PASSWORD,
        role: ECOMMERCE_ROLES.CUSTOMER,
    },
    {
        firstName: "Kabir",
        lastName: "Rao",
        email: "kabir@example.com",
        phone: "+917777777777",
        password: DEFAULT_PASSWORD,
        role: ECOMMERCE_ROLES.CUSTOMER,
    },
];

const getPrimaryImage = (product) => product.images.find((image) => image.isPrimary) || product.images[0] || {};

const upsertByField = async (Model, field, data) => {
    const existing = await Model.findOne({ [field]: data[field] });

    if (existing) {
        Object.assign(existing, data);
        await existing.save();
        return existing;
    }

    return Model.create(data);
};

const createAccountIfMissing = async (accountData) => {
    const existing = await Account.findOne({ email: accountData.email });
    if (existing) return existing;

    return Account.create({
        ...accountData,
        isActive: true,
    });
};

const seedAddresses = async (account) => {
    const existing = await Address.countDocuments({ userId: account._id });
    if (existing > 0) return;

    await Address.create([
        {
            userId: account._id,
            fullName: `${account.firstName} ${account.lastName}`,
            phone: account.phone,
            line1: "221B MG Road",
            line2: "Near Metro Station",
            city: "Bengaluru",
            state: "Karnataka",
            postalCode: "560001",
            country: "India",
            type: "HOME",
            isDefaultShipping: true,
            isDefaultBilling: true,
        },
        {
            userId: account._id,
            fullName: `${account.firstName} ${account.lastName}`,
            phone: account.phone,
            line1: "91 Cyber City",
            line2: "Tower B",
            city: "Gurugram",
            state: "Haryana",
            postalCode: "122002",
            country: "India",
            type: "WORK",
            isDefaultShipping: false,
            isDefaultBilling: false,
        },
    ]);
};

const seedWishlist = async (account, productDocs) => {
    const existing = await Wishlist.findOne({ userId: account._id });
    if (existing && existing.items.length > 0) return;

    const picks = [productDocs[0], productDocs[5], productDocs[9]].filter(Boolean);
    const items = picks.map((product) => {
        const image = getPrimaryImage(product);
        return {
            product: product._id,
            productName: product.name,
            productSlug: product.slug,
            productImage: { url: image.url || "", altText: image.altText || "" },
            price: product.price,
            stockStatus: product.stockStatus,
            averageRating: product.averageRating,
            reviewCount: product.reviewCount,
        };
    });

    await Wishlist.findOneAndUpdate(
        { userId: account._id },
        { userId: account._id, items, itemCount: items.length },
        { upsert: true, new: true, runValidators: true }
    );
};

const seedCart = async (account, productDocs) => {
    const existing = await Cart.findOne({ userId: account._id });
    if (existing && existing.items.length > 0) return;

    const picks = [
        { product: productDocs[1], variantIndex: 1, quantity: 2 },
        { product: productDocs[6], variantIndex: 0, quantity: 1 },
    ].filter((pick) => pick.product);

    const items = picks.map(({ product, variantIndex, quantity }) => {
        const variant = product.variants[variantIndex] || product.variants[0];
        const image = getPrimaryImage(product);
        const unitPrice = variant.priceOverride ?? product.price;
        return {
            product: product._id,
            productName: product.name,
            productSlug: product.slug,
            productImage: { url: image.url || "", altText: image.altText || "" },
            variant: { sku: variant.sku, size: variant.size, color: variant.color },
            quantity,
            unitPrice,
            lineTotal: unitPrice * quantity,
        };
    });

    await Cart.findOneAndUpdate(
        { userId: account._id },
        {
            userId: account._id,
            items,
            itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
            subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
            currency: "INR",
        },
        { upsert: true, new: true, runValidators: true }
    );
};

const seedReviews = async (customerAccounts, productDocs) => {
    const reviewRows = [
        [customerAccounts[0], productDocs[0], 5, "Super comfortable", "The hoodie is soft, warm, and fits exactly as expected."],
        [customerAccounts[1], productDocs[0], 4, "Great quality", "Nice fabric and clean stitching. Slightly relaxed fit."],
        [customerAccounts[2], productDocs[1], 5, "Perfect daily tee", "Lightweight and breathable. Works well under a jacket too."],
        [customerAccounts[0], productDocs[5], 5, "Keeps water cold", "Solid bottle and no leaks so far."],
        [customerAccounts[1], productDocs[7], 4, "Desk feels cleaner", "Good grip and enough space for keyboard and mouse."],
        [customerAccounts[2], productDocs[9], 4, "Useful sleeve", "Padding is good and the pocket fits a charger."],
    ].filter((row) => row[0] && row[1]);

    for (const [account, product, rating, title, comment] of reviewRows) {
        await Review.findOneAndUpdate(
            { userId: account._id, product: product._id, isActive: true },
            {
                userId: account._id,
                userName: `${account.firstName} ${account.lastName}`,
                product: product._id,
                rating,
                title,
                comment,
                isActive: true,
            },
            { upsert: true, new: true, runValidators: true }
        );
    }

    for (const product of productDocs) {
        const reviews = await Review.find({ product: product._id, isActive: true });
        product.reviewCount = reviews.length;
        product.averageRating = reviews.length
            ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
            : 0;
        await product.save();
    }
};

async function seedEcommerceDemo() {
    try {
        console.log("🌱 Starting ecommerce demo seed...");
        await connectEcommerceDB();

        const categoryDocs = [];
        for (const category of categories) {
            categoryDocs.push(await upsertByField(Category, "slug", { ...category, isActive: true }));
        }

        const productDocs = [];
        for (const product of products) {
            productDocs.push(await upsertByField(Product, "slug", { ...product, isActive: true }));
        }

        const accountDocs = [];
        for (const account of accounts) {
            accountDocs.push(await createAccountIfMissing(account));
        }

        const customerAccounts = accountDocs.filter((account) => account.role === ECOMMERCE_ROLES.CUSTOMER);

        for (const account of customerAccounts) {
            await seedAddresses(account);
        }

        await seedWishlist(customerAccounts[0], productDocs);
        await seedCart(customerAccounts[0], productDocs);
        await seedReviews(customerAccounts, productDocs);

        console.log("✅ Ecommerce demo data seeded successfully!");
        console.log("");
        console.log("Accounts:");
        console.log(`  Admin:    store-admin@example.com / ${DEFAULT_PASSWORD}`);
        console.log(`  Customer: aarav@example.com / ${DEFAULT_PASSWORD}`);
        console.log(`  Customer: mira@example.com / ${DEFAULT_PASSWORD}`);
        console.log(`  Customer: kabir@example.com / ${DEFAULT_PASSWORD}`);
        console.log("");
        console.log("Seeded:");
        console.log(`  Categories: ${categoryDocs.length}`);
        console.log(`  Products:   ${productDocs.length}`);
        console.log(`  Customers:  ${customerAccounts.length}`);
        console.log("  Addresses:  2 for each customer");
        console.log("  Cart:       aarav@example.com has a ready cart");
        console.log("  Wishlist:   aarav@example.com has sample items");
        console.log("  Reviews:    sample reviews across products");

        await ecommerceConnection.close();
        process.exit(0);
    } catch (error) {
        console.error("❌ Error seeding ecommerce demo data:", error.message);
        await ecommerceConnection.close();
        process.exit(1);
    }
}

seedEcommerceDemo();
