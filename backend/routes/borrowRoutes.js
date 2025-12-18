const express = require('express');
const router = express.Router();
const { 
    getBorrowLogForAdmin, 
    markBorrowReady, 
    markBorrowReturned 
} = require('../controllers/borrowController');
const { protect, admin } = require('../middleware/authMiddleware'); // Admin middleware required

// @route   GET /api/borrow/admin-log
// @desc    Admin fetches all active borrowed items
// @access  Private (Admin only)
router.get('/admin-log', protect, admin, getBorrowLogForAdmin); 

// @route   PUT /api/borrow/:orderId/mark-returned
// @desc    Admin marks containers as Returned (updates inventory)
// @access  Private (Admin only)
router.put('/:orderId/mark-returned', protect, admin, markBorrowReturned); 

// @route   PUT /api/borrow/:orderId/mark-ready
// @desc    Customer marks container as Ready to Return
// @access  Private (Customer only)
router.put('/:orderId/mark-ready', protect, markBorrowReady); 

module.exports = router;