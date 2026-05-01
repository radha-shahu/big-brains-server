const config = require("../config/env");

const DEFAULT_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:4200",
    "http://localhost:5173",
    "http://localhost:8080",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:4200",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8080",
];

const getAllowedOrigins = () => {
    if (!config.corsOrigins) {
        return DEFAULT_ALLOWED_ORIGINS;
    }

    if (config.corsOrigins === "*") {
        return "*";
    }

    return config.corsOrigins.split(",").map((origin) => origin.trim()).filter(Boolean);
};

const corsMiddleware = (req, res, next) => {
    const allowedOrigins = getAllowedOrigins();
    const requestOrigin = req.headers.origin;

    if (allowedOrigins === "*") {
        res.setHeader("Access-Control-Allow-Origin", "*");
    } else if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
        res.setHeader("Access-Control-Allow-Origin", requestOrigin);
        res.setHeader("Vary", "Origin");
    }

    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
    res.setHeader("Access-Control-Max-Age", "86400");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
};

module.exports = corsMiddleware;
