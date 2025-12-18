const Inventory = require('../models/Inventory');
const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');

// @desc    Fetch all inventory items
// @route   GET /api/inventory
// @access  Private (Admin only)
exports.getInventoryStock = asyncHandler(async (req, res) => {
    // We find all items. If the collection is empty, it returns an empty array [].
    const inventoryItems = await Inventory.find({});
    res.json(inventoryItems);
});

// @desc    Admin manually adds or removes stock
// @route   PUT /api/inventory/update
// @access  Private (Admin only)
exports.updateInventoryStock = asyncHandler(async (req, res) => {
    const { id, quantity, action } = req.body;
    
    // Safety check for input
    if (!id || !quantity || !action) {
        res.status(400);
        throw new Error('Please provide id, quantity, and action');
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const adminName = req.user.fullName; // Derived from 'protect' middleware
        const inventoryItem = await Inventory.findById(id).session(session);

        if (!inventoryItem) {
            res.status(404);
            throw new Error('Inventory item not found.');
        }

        const qty = parseInt(quantity);
        const previousStock = inventoryItem.currentStock;
        let logAction = '';

        if (action === 'Add Stock') {
            inventoryItem.currentStock += qty;
            logAction = 'Admin Added Stock';
        } else if (action === 'Remove Stock') {
            if (inventoryItem.currentStock < qty) {
                res.status(400);
                throw new Error(`Insufficient stock. Only ${previousStock} units available.`);
            }
            inventoryItem.currentStock -= qty;
            logAction = 'Admin Deducted Stock';
        } else {
            res.status(400);
            throw new Error('Invalid action. Use "Add Stock" or "Remove Stock"');
        }

        // Maintain the history log
        inventoryItem.inventoryLog.push({
            action: logAction,
            containerType: inventoryItem.name,
            quantity: qty,
            previousStock: previousStock,
            newStock: inventoryItem.currentStock,
            performedBy: adminName,
            timestamp: new Date()
        });

        await inventoryItem.save({ session });
        
        await session.commitTransaction();
        res.json({ 
            message: `${inventoryItem.name} stock successfully updated.`,
            newStock: inventoryItem.currentStock 
        });
    } catch (error) {
        await session.abortTransaction();
        throw error; // Let errorHandler middleware catch this
    } finally {
        session.endSession();
    }
});