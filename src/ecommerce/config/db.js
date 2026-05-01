const mongoose = require("mongoose");
const config = require("../../config/env");

const ecommerceConnection = mongoose.createConnection(config.ecommerceMongoDBUri);

const connectEcommerceDB = async () => {
    try {
        const conn = await ecommerceConnection.asPromise();
        console.log(`✅ Ecommerce MongoDB connected: ${conn.host}`);
        console.log(`🛒 Ecommerce database: ${conn.name}`);
    } catch (error) {
        console.error("❌ Ecommerce MongoDB connection error:", error.message);
        process.exit(1);
    }
};

module.exports = {
    ecommerceConnection,
    connectEcommerceDB,
};
