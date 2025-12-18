const express = require('express');
const router = express.Router();
const { 
    getAllCustomers, 
    updateCustomerProfileByAdmin, 
    deleteCustomerByAdmin 
} = require('../controllers/customerController');
const { protect, admin } = require('../middleware/authMiddleware'); // Admin access required

// @route   GET /api/customers
// @desc    Admin fetches the list of all customers
// @access  Private (Admin only)
router.get('/', protect, admin, getAllCustomers);

// @route   PUT /api/customers/:id
// @desc    Admin updates a customer's profile details
// @access  Private (Admin only)
router.put('/:id', protect, admin, updateCustomerProfileByAdmin);

// @route   DELETE /api/customers/:id
// @desc    Admin deletes a customer account
// @access  Private (Admin only)
router.delete('/:id', protect, admin, deleteCustomerByAdmin);

module.exports = router;