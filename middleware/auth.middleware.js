const jwt = require("jsonwebtoken");
const User = require("../model/user/user.model.js");
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

// Generate JWT token
exports.generateToken = (userData) => {
    return jwt.sign(userData, JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
};

// Middleware to verify JWT token for regular users
exports.verifyUserToken = async (req, res, next) => {
    const token = req.headers["authorization"]?.split(" ")[1];
    
    if (!token) {
        return res.status(401).json({ 
            success: false,
            message: "No token provided" 
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Find user in database
        const user = await User.findOne({
            where: { 
                user_id: decoded.user_id,
                is_active: true,
                is_deleted: false 
            },
            attributes: { exclude: ['password'] } // Don't include password in the response
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid token or user not found",
            });
        }

        // Check if token is still valid (comparing issued at time)
        if (user.token_issued_at && decoded.iat < user.token_issued_at.getTime() / 1000) {
            return res.status(401).json({
                success: false,
                message: "Token has been revoked",
            });
        }

        // Attach user to request object
        req.user = user;
        req.userId = user.user_id;
        req.email = user.email;
        
        next();
    } catch (error) {
        console.error("Token verification error:", error);
        
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token has expired",
            });
        }
        
        return res.status(401).json({ 
            success: false, 
            message: "Invalid token",
            error: error.message 
        });
    }
};

// Middleware to verify admin token
exports.verifyAdminToken = async (req, res, next) => {
    const token = req.headers["authorization"]?.split(" ")[1];
    
    if (!token) {
        return res.status(401).json({ 
            success: false,
            message: "No token provided" 
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Check if user has admin role in the token
        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin privileges required.",
            });
        }

        // Find admin user in database
        const adminUser = await User.findOne({
            where: { 
                user_id: decoded.user_id,
                role: "admin",
                is_active: true,
                is_deleted: false 
            },
            attributes: { exclude: ['password'] }
        });

        if (!adminUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid admin token",
            });
        }

        // Check if token is still valid
        if (adminUser.token_issued_at && decoded.iat < adminUser.token_issued_at.getTime() / 1000) {
            return res.status(401).json({
                success: false,
                message: "Admin token has been revoked",
            });
        }

        // Attach admin user to request object
        req.user = adminUser;
        req.userId = adminUser.user_id;
        req.email = adminUser.email;
        req.role = "admin";
        
        next();
    } catch (error) {
        console.error("Admin token verification error:", error);
        
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Admin token has expired",
            });
        }
        
        return res.status(401).json({ 
            success: false, 
            message: "Invalid admin token",
            error: error.message 
        });
    }
};

// Generate token for API responses
exports.generateAuthResponse = (user) => {
    const tokenData = {
        user_id: user.user_id,
        email: user.email,
        role: user.role || 'user',
        iat: Math.floor(Date.now() / 1000)
    };
    
    const token = this.generateToken(tokenData);
    
    return {
        success: true,
        token,
        user: {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            role: user.role,
            is_email_verified: user.is_email_verified
        }
    };
};
