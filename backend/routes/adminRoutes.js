const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware'); 

// @route   GET /api/admin/dashboard-stats
// @desc    Admin fetches all critical dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard-stats', protect, admin, getDashboardStats);

module.exports = router;