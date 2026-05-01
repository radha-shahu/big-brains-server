const app = require("./app");
const connectDB = require("./config/db");
const { connectEcommerceDB } = require("./ecommerce/config/db");
const config = require("./config/env");

// Connect to MongoDB databases
Promise.all([connectDB(), connectEcommerceDB()]).then(() => {
    // Start server
    const PORT = config.port;
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
});
