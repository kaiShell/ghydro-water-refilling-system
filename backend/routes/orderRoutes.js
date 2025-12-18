const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');

const {
    placeOrder, 
    updateOrderStatus, 
    updateBorrowStatus, 
    getOrderDetails, 
    getCustomerOrderStats,
    getAllOrdersForAdmin,
    getMyActiveOrders,
    getMyOrderHistory 
} = require('../controllers/orderController');

// ==========================================
// --- Customer Routes (Requires Login) ---
// ==========================================

// @desc    Place a new water order
router.post('/place', protect, placeOrder);

// @desc    Get order statistics for customer
router.get('/stats/customer', protect, getCustomerOrderStats);

// @desc    Get current active orders
router.get('/my-active', protect, getMyActiveOrders); 

// @desc    Get full order history
router.get('/my-orders', protect, getMyOrderHistory);

// ==========================================
// --- Shared/Admin Routes ---
// ==========================================

// @desc    Update container borrow status (e.g., Borrowed to Ready to Return)
// FIXED: Removed 'admin' middleware so Customers can "Mark Ready to Return"
// Admin can still use this to mark as "Returned" to restore stock
router.put('/:id/borrow-status', protect, updateBorrowStatus); 

// @desc    Get specific details for a single order
router.get('/:id/details', protect, admin, getOrderDetails);

// @desc    Get every order for Dashboard/Sales/Borrow Log
router.get('/admin-all', protect, admin, getAllOrdersForAdmin);

// @desc    Update general order status (Pending to Delivered)
router.put('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;