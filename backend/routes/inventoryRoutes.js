const express = require('express');
const router = express.Router();
const { 
    getInventoryStock, 
    updateInventoryStock 
} = require('../controllers/inventoryController');
const { protect, admin } = require('../middleware/authMiddleware');

// @route   GET /api/inventory
// @desc    Admin fetches all inventory items
// @access  Private (Admin only)
// CHANGED: Removed '/stock' so it matches axios.get('/api/inventory')
router.get('/', protect, admin, getInventoryStock); 

// @route   PUT /api/inventory/update
// @desc    Admin manually adds or removes stock
// @access  Private (Admin only)
router.put('/update', protect, admin, updateInventoryStock);

module.exports = router;