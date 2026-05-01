/**
 * Seed Script: Create First Ecommerce Admin Account
 *
 * Usage: node scripts/seed-ecommerce-admin.js
 */

require("dotenv").config();
const Account = require("../src/ecommerce/modules/accounts/account.model");
const { ECOMMERCE_ROLES } = require("../src/ecommerce/modules/accounts/account.model");
const { connectEcommerceDB } = require("../src/ecommerce/config/db");

const adminData = {
    firstName: process.env.ECOMMERCE_ADMIN_FIRST_NAME || "Store",
    lastName: process.env.ECOMMERCE_ADMIN_LAST_NAME || "Admin",
    email: process.env.ECOMMERCE_ADMIN_EMAIL || "store-admin@example.com",
    phone: process.env.ECOMMERCE_ADMIN_PHONE || "+10000000000",
    password: process.env.ECOMMERCE_ADMIN_PASSWORD || "temporary123",
    role: ECOMMERCE_ROLES.ADMIN,
    isActive: true,
};

async function seedEcommerceAdmin() {
    try {
        console.log("🌱 Starting ecommerce admin seed...");

        await connectEcommerceDB();

        const existingAdmin = await Account.findOne({ email: adminData.email });
        if (existingAdmin) {
            console.log("⚠️  Ecommerce admin account already exists with email:", adminData.email);
            console.log("   Role:", existingAdmin.role);
            process.exit(0);
        }

        const existingAdmins = await Account.find({ role: ECOMMERCE_ROLES.ADMIN });
        if (existingAdmins.length > 0) {
            console.log("⚠️  Ecommerce admin accounts already exist:");
            existingAdmins.forEach((admin) => {
                console.log(`   - ${admin.email}`);
            });
            process.exit(0);
        }

        const admin = await Account.create(adminData);
        console.log("✅ Ecommerce admin account created successfully!");

        console.log("\n📋 Ecommerce Admin Details:");
        console.log("   Name:", admin.firstName, admin.lastName);
        console.log("   Email:", admin.email);
        console.log("   Role:", admin.role);
        console.log("   Password:", adminData.password, "(change this after first login)");
        console.log("\n🔐 Next Steps:");
        console.log("   1. Login using POST /api/ecommerce/auth/login");
        console.log("   2. Change your password using POST /api/ecommerce/auth/change-password");
        console.log("   3. Manage ecommerce catalog via /api/ecommerce/admin/* routes");

        process.exit(0);
    } catch (error) {
        console.error("❌ Error seeding ecommerce admin account:", error.message);
        if (error.code === 11000) {
            console.error("   Duplicate key error - account with this email may already exist");
        }
        process.exit(1);
    }
}

seedEcommerceAdmin();
