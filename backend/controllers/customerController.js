const User = require('../models/User');
const asyncHandler = require('express-async-handler');

// @desc    Get all users with the 'customer' role
// @route   GET /api/customers
// @access  Private (Admin only)
exports.getAllCustomers = asyncHandler(async (req, res) => {
    const customers = await User.find({ role: 'customer' }).select('-password').sort({ joinedDate: -1 });
    res.json(customers);
});

// @desc    Admin updates a customer's profile
// @route   PUT /api/customers/:id
// @access  Private (Admin only)
exports.updateCustomerProfileByAdmin = asyncHandler(async (req, res) => {
    const { fullName, email, phone, address } = req.body;

    const customer = await User.findById(req.params.id);

    if (!customer || customer.role !== 'customer') {
        res.status(404);
        throw new Error('Customer not found.');
    }

    // Update fields (excluding critical role/password fields)
    customer.fullName = fullName || customer.fullName;
    customer.email = email || customer.email;
    customer.phone = phone || customer.phone;
    customer.address = address || customer.address;

    const updatedCustomer = await customer.save();
    
    // Return updated data without the password
    res.json({
        _id: updatedCustomer._id,
        fullName: updatedCustomer.fullName,
        email: updatedCustomer.email,
        phone: updatedCustomer.phone,
        address: updatedCustomer.address,
    });
});

// @desc    Admin deletes a customer account
// @route   DELETE /api/customers/:id
// @access  Private (Admin only)
exports.deleteCustomerByAdmin = asyncHandler(async (req, res) => {
    const customerId = req.params.id;
    
    // Find and delete, ensuring they are not an Admin
    const result = await User.deleteOne({ _id: customerId, role: 'customer' });

    if (result.deletedCount === 0) {
        res.status(404);
        throw new Error('Customer not found or is an Admin.');
    }

    res.json({ message: 'Customer account successfully deleted.' });
});