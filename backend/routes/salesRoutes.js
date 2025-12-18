const express = require('express');
const router = express.Router();
const { getSalesReport } = require('../controllers/salesController');
const { protect, admin } = require('../middleware/authMiddleware'); 

// @route   GET /api/sales/report
// @desc    Admin fetches detailed sales report
// @access  Private (Admin only)
router.get('/report', protect, admin, getSalesReport);

module.exports = router;