const jwt = require('jsonwebtoken');
// Install this package: npm install express-async-handler
const asyncHandler = require('express-async-handler'); 
const User = require('../models/User');

// --- 1. Protection Middleware (Checks for a valid token) ---
// Wrapped in asyncHandler to catch exceptions in async code
const protect = asyncHandler(async (req, res, next) => {
    let token;

    // 1. Check if token exists in the 'Authorization' header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Extract the token (e.g., "Bearer YOUR_TOKEN_STRING")
            token = req.headers.authorization.split(' ')[1];

            // 2. Verify token
            // Use only the environment variable for the secret
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 3. Find the user by ID and attach to req (excluding password)
            req.user = await User.findById(decoded.id).select('-password');
            
            if (!req.user) {
                res.status(401);
                throw new Error('Not authorized, user not found');
            }

            next(); // Proceed to the next middleware or controller

        } catch (error) {
            console.error('Token verification failed:', error);
            res.status(401);
            // Throwing an error here lets asyncHandler catch it
            throw new Error('Not authorized, token failed');
        }
    }

    // 4. If no token found in header
    if (!token) {
        res.status(401);
        throw new Error('Not authorized, no token');
    }
});

// --- 2. Admin Role Middleware (Checks if the user is an Admin) ---
const admin = (req, res, next) => {
    // req.user must be set by 'protect' before 'admin' is run
    if (req.user && req.user.role === 'admin') {
        next(); // User is an admin, proceed
    } else {
        res.status(403); // Forbidden
        throw new Error('Not authorized as an admin');
    }
};

module.exports = { protect, admin };