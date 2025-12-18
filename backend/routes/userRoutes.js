const express = require('express');
const router = express.Router();
const { 
    authUser, 
    registerUser, 
    getUserProfile,
    updateUserProfile,
    getCustomers,   // Fetches the list
    deleteCustomer  // Added: Logic to remove a user
} = require('../controllers/userController');

const { protect, admin } = require('../middleware/authMiddleware'); 

// --- Public routes ---
router.post('/signup', registerUser);
router.post('/login', authUser);

// --- Private routes (Logged-in Users) ---
router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);

// --- Admin only routes ---
// Fetches all customers for the table
router.get('/customers', protect, admin, getCustomers); 

// Deletes a specific customer by ID
router.delete('/customer/:id', protect, admin, deleteCustomer); 

module.exports = router;