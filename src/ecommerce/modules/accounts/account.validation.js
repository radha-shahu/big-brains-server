const { ValidationError } = require("../../../utils/errors");

const validateEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

const validateRegister = (body) => {
    ["firstName", "lastName", "email", "password"].forEach((field) => {
        if (!body[field] || typeof body[field] !== "string") {
            throw new ValidationError(`${field} is required and must be a string`);
        }
    });

    if (!validateEmail(body.email)) {
        throw new ValidationError("email must be valid");
    }

    if (body.password.length < 6) {
        throw new ValidationError("password must be at least 6 characters");
    }

    if (body.phone !== undefined && typeof body.phone !== "string") {
        throw new ValidationError("phone must be a string");
    }
};

const validateLogin = (body) => {
    if (!body.email || typeof body.email !== "string" || !validateEmail(body.email)) {
        throw new ValidationError("email is required and must be valid");
    }

    if (!body.password || typeof body.password !== "string") {
        throw new ValidationError("password is required and must be a string");
    }
};

const validateChangePassword = (body) => {
    if (!body.currentPassword || typeof body.currentPassword !== "string") {
        throw new ValidationError("currentPassword is required and must be a string");
    }

    if (!body.newPassword || typeof body.newPassword !== "string" || body.newPassword.length < 6) {
        throw new ValidationError("newPassword is required and must be at least 6 characters");
    }
};

const validateUpdateProfile = (body) => {
    const allowedFields = ["firstName", "lastName", "email", "phone"];
    const unknownFields = Object.keys(body).filter((field) => !allowedFields.includes(field));

    if (unknownFields.length > 0) {
        throw new ValidationError(`Unsupported field(s): ${unknownFields.join(", ")}`);
    }

    if (Object.keys(body).length === 0) {
        throw new ValidationError("At least one profile field is required");
    }

    ["firstName", "lastName", "phone"].forEach((field) => {
        if (body[field] !== undefined && typeof body[field] !== "string") {
            throw new ValidationError(`${field} must be a string`);
        }
    });

    if (body.email !== undefined && (typeof body.email !== "string" || !validateEmail(body.email))) {
        throw new ValidationError("email must be valid");
    }
};

module.exports = {
    validateRegister,
    validateLogin,
    validateChangePassword,
    validateUpdateProfile,
};
