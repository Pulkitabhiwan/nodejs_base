const { Op } = require("sequelize");
const User = require("../../model/user/user.model.js");
const bcrypt = require("bcrypt");
const { generateAuthResponse } = require("../../middleware/auth.middleware");

// Helper function to generate unique user_id
const generateUserId = async () => {
    const currentYear = new Date().getFullYear();
    const timestamp = Date.now();
    
    // Count users created this year
    const startOfYear = new Date(currentYear, 0, 1);
    const userCount = await User.count({
        where: {
            createdAt: {
                [require("sequelize").Op.gte]: startOfYear,
            },
        },
    });
    
    return `${timestamp}_${userCount + 1}`;
};

// Register User
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password, avatar, additional_info } = req.body;

        // Validation is handled by middleware

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User with this email already exists",
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate unique user_id
        const user_id = await generateUserId();

        // Create user
        const newUser = await User.create({
            user_id,
            name,
            email,
            password: hashedPassword,
            avatar: avatar || null,
            game_state: {},
            additional_info: additional_info || {},
            is_active: true,
            is_deleted: false,
            is_email_verified: false,
        });

        // Generate auth response with token
        const authResponse = generateAuthResponse(newUser);
        
        res.status(201).json({
            ...authResponse,
            message: "User registered successfully"
        });
    } catch (error) {
        console.error("Error in registerUser:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message,
        });
    }
};

// Login User
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation is handled by middleware

        // Find user by email
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Check if user is deleted
        if (user.is_deleted) {
            return res.status(403).json({
                success: false,
                message: "This account has been deleted",
            });
        }

        // Check if user is active
        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: "This account is inactive",
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        // Update token issue time
        await user.update({ 
            last_login: new Date(),
            token_issued_at: new Date() 
        });

        // Generate auth response with token
        const authResponse = generateAuthResponse(user);
        
        res.status(200).json({
            ...authResponse,
            message: "Login successful"
        });
    } catch (error) {
        console.error("Error in loginUser:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message,
        });
    }
};

// Get Current User
exports.getCurrentUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.user_id, {
            attributes: { exclude: ['password', 'token_issued_at'] }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error("Error in getCurrentUser:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
// Update User
exports.updateUser = async (req, res) => {
    try {
        const { user_id } = req.params;
        const updates = req.body;
        
        // Define allowed updates based on user role
        const allowedUpdates = ['name', 'avatar', 'game_state', 'additional_info'];
        const updateData = {};
        
        // Admin can update more fields
        if (req.user.role === 'admin') {
            allowedUpdates.push('is_active', 'is_email_verified', 'role');
        }
        
        // Only include allowed updates
        Object.keys(updates).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updateData[key] = updates[key];
            }
        });
        
        // Handle password update
        if (updates.password) {
            updateData.password = await bcrypt.hash(updates.password, 10);
        }
        
        // Handle email update
        if (updates.email && updates.email !== user.email) {
            const emailExists = await User.findOne({ where: { email: updates.email } });
            if (emailExists) {
                return res.status(400).json({
                    success: false,
                    message: "Email already in use"
                });
            }
            updateData.email = updates.email;
            updateData.is_email_verified = false; // Require email verification
        }
        
        await user.update(updateData);
        
        // Get updated user data without sensitive info
        const updatedUser = await User.findByPk(user_id, {
            attributes: { exclude: ['password', 'token_issued_at'] }
        });
        
        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: updatedUser
        });
    } catch (error) {
        console.error("Error in editUser:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message,
        });
    }
};

// Get All Users (Admin only)
exports.getAllUsers = async (req, res) => {
    try {
        // Authorization is handled by middleware
        
        const { page = 1, limit = 10, search, status } = req.query;
        const offset = (page - 1) * limit;
        
        // Build where clause
        const whereClause = {
            is_deleted: false
        };
        
        // Add search filter
        if (search) {
            whereClause[Op.or] = [
                { name: { [Op.iLike]: `%${search}%` } },
                { email: { [Op.iLike]: `%${search}%` } }
            ];
        }
        
        // Add status filter
        if (status === 'active') {
            whereClause.is_active = true;
        } else if (status === 'inactive') {
            whereClause.is_active = false;
        }
        
        // Get total count and paginated users
        const { count, rows: users } = await User.findAndCountAll({
            where: whereClause,
            attributes: { 
                exclude: ['password', 'token_issued_at'],
                include: [
                    [
                        sequelize.literal(`(
                            SELECT COUNT(*) FROM user_sessions 
                            WHERE user_sessions.user_id = "User".user_id
                        )`),
                        'activeSessions'
                    ]
                ]
            },
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });
        
        res.status(200).json({
            success: true,
            data: {
                users,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        console.error("Error in getAllUsers:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching users",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
