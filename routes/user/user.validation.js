const { check } = require('express-validator');

// User registration validation
exports.registerValidator = [
    check('name')
        .notEmpty()
        .withMessage('Name is required')
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    
    check('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    check('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    
    check('role')
        .optional()
        .isIn(['user', 'admin'])
        .withMessage('Invalid role')
];

// User login validation
exports.loginValidator = [
    check('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    check('password')
        .notEmpty()
        .withMessage('Password is required')
];

// User update validation
exports.updateUserValidator = [
    check('name')
        .optional()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    
    check('email')
        .optional()
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    
    check('password')
        .optional()
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    
    check('role')
        .optional()
        .isIn(['user', 'admin'])
        .withMessage('Invalid role'),
    
    check('is_active')
        .optional()
        .isBoolean()
        .withMessage('is_active must be a boolean'),
    
    check('is_email_verified')
        .optional()
        .isBoolean()
        .withMessage('is_email_verified must be a boolean')
];
