const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('express-async-handler');

// Helper function to get the response data
const getAuthResponse = (user) => {
    return {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone, // Added for frontend auto-fill
        address: user.address, // Added for frontend auto-fill
        role: user.role,
        token: generateToken(user._id),
    };
};

// @desc    Register a new customer
// @route   POST /api/users/signup
exports.registerUser = asyncHandler(async (req, res) => {
    const { fullName, phone, address, email, password } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }
    
    // Creates user with initial contact and delivery data
    const user = await User.create({ 
        fullName, 
        phone, 
        address, 
        email, 
        password, 
        role: 'customer' 
    });

    if (user) {
        res.status(201).json(getAuthResponse(user));
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Authenticate user & get token
// @route   POST /api/users/login
exports.authUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json(getAuthResponse(user));
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
});

// @desc    Get user profile (Used by PlaceOrder.js for auto-fill)
// @route   GET /api/users/profile
exports.getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
        res.json(user);
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
exports.updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if (user) {
        // Allows updating names and delivery details
        user.fullName = req.body.fullName || user.fullName;
        user.phone = req.body.phone || user.phone;
        user.address = req.body.address || user.address;
        
        // Only update password if provided
        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();
        res.json({
            _id: updatedUser._id,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            phone: updatedUser.phone,
            address: updatedUser.address,
            role: updatedUser.role,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Get all customers (Admin view)
// @route   GET /api/users/customers
exports.getCustomers = asyncHandler(async (req, res) => {
    const customers = await User.find({ role: 'customer' }).select('-password');
    res.json(customers);
});

// @desc    Delete customer
// @route   DELETE /api/users/customer/:id
exports.deleteCustomer = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (user && user.role === 'customer') {
        await user.deleteOne();
        res.json({ message: 'Customer removed' });
    } else {
        res.status(404);
        throw new Error('Customer not found');
    }
});