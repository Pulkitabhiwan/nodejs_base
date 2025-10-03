const { check, validationResult } = require("express-validator");

// Common validators
exports.emailValidator = check("email")
    .isEmail()
    .notEmpty()
    .withMessage("Email is required and must be valid")
    .normalizeEmail();

exports.passwordValidator = check("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long");

// Register validation
exports.registerValidator = [
    check("name")
        .notEmpty()
        .withMessage("Name is required")
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters"),
    
    check("email")
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
    
    check("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),
    
    check("avatar")
        .optional()
        .isURL()
        .withMessage("Avatar must be a valid URL"),
    
    check("additional_info")
        .optional()
        .isObject()
        .withMessage("Additional info must be an object")
];

// Login validation
exports.loginValidator = [
    check("email")
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
    
    check("password")
        .notEmpty()
        .withMessage("Password is required")
];

// User update validation
exports.updateUserValidator = [
    check("name")
        .optional()
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters"),
    
    check("email")
        .optional()
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
    
    check("password")
        .optional()
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),
    
    check("avatar")
        .optional()
        .isURL()
        .withMessage("Avatar must be a valid URL"),
    
    check("game_state")
        .optional()
        .isObject()
        .withMessage("Game state must be an object"),
    
    check("additional_info")
        .optional()
        .isObject()
        .withMessage("Additional info must be an object"),
    
    check("is_active")
        .optional()
        .isBoolean()
        .withMessage("is_active must be a boolean"),
    
    check("is_email_verified")
        .optional()
        .isBoolean()
        .withMessage("is_email_verified must be a boolean"),
    
    check("role")
        .optional()
        .isIn(['user', 'admin'])
        .withMessage("Invalid role")
];

// Extra keys validation
exports.allowedKeysMap = {
    "/register": ["name", "email", "password", "avatar", "additional_info"],
    "/login": ["email", "password"],
    "/me": ["name", "email", "password", "avatar", "game_state", "additional_info"],
    "/admin/users": ["page", "limit", "search", "status"]
};

// Middleware to check for extra keys
exports.extraKeysValidator = (req, res, next) => {
    const routePath = req.path.split('/').pop();
    const allowedKeys = this.allowedKeysMap[`/${routePath}`] || [];
    
    // For dynamic routes like /users/:id
    if (!allowedKeys.length && req.path.startsWith('/users/')) {
        allowedKeys.push(...this.allowedKeysMap['/me']);
    }
    
    const receivedKeys = Object.keys(req.body);
    const extraKeys = receivedKeys.filter(key => !allowedKeys.includes(key));
    
    if (extraKeys.length > 0) {
        return res.status(422).json({
            success: false,
            errors: [],
            message: `Unexpected keys found: ${extraKeys.join(", ")}`,
        });
    }
    next();
};

// Middleware to handle validation errors
exports.validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(422).json({
            success: false,
            errors: errors.array(),
            message: "Validation error"
        });
    }
    next();
};
