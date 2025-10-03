const express = require("express");
const router = express.Router();
const userController = require("../../controllers/user/user.controller.js");
const { validate } = require("../../middleware/validation.middleware.js");
const { verifyUserToken } = require("../../middleware/auth.middleware");
const {
    registerValidator,
    loginValidator,
    updateUserValidator
} = require("./user.validation.js");

// Public routes
router.post(
    "/register",
    registerValidator,
    validate,
    userController.registerUser
);

router.post(
    "/login",
    loginValidator,
    validate,
    userController.loginUser
);

// Protected routes (require authentication)
router.get(
    "/getuserProfile",
    verifyUserToken,
    userController.getCurrentUser
);

router.put(
    "/updateuserProfile",
    verifyUserToken,
    updateUserValidator,
    validate,
    userController.updateUser
);

module.exports = router;
