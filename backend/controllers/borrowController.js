const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const { createNotification } = require('./notificationController');

// @desc    Get all orders with borrowStatus 'Borrowed' or 'Ready to Return'
// @route   GET /api/borrow/admin-log
exports.getBorrowLogForAdmin = asyncHandler(async (req, res) => {
    const borrowedOrders = await Order.find({ 
        borrowStatus: { $in: ['Borrowed', 'Ready to Return'] }
    }).sort({ createdAt: -1 });

    res.json(borrowedOrders);
});

// @desc    Customer marks container as Ready to Return
// @route   PUT /api/borrow/:orderId/mark-ready
exports.markBorrowReady = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
        res.status(404);
        throw new Error('Order not found.');
    }
    
    // Authorization check
    if (order.customerId.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to update this order.');
    }

    order.borrowStatus = 'Ready to Return';
    await order.save();

    // Optional: Notify Admin
    if (typeof createNotification === 'function') {
        createNotification({
            message: `CONTAINER RETURN ALERT: ${order.customerName} marked Order ${order.orderIdCode} as READY TO RETURN.`,
            orderIdCode: order.orderIdCode,
            type: 'Borrow Ready',
            targetRole: 'admin',
        });
    }
    
    res.json({ message: 'Borrow status updated to Ready to Return.' });
});

// @desc    Admin marks container as Returned (CRITICAL INVENTORY UPDATE)
// @route   PUT /api/borrow/:orderId/mark-returned
exports.markBorrowReturned = asyncHandler(async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const order = await Order.findById(req.params.orderId).session(session);

        if (!order) {
            res.status(404);
            throw new Error('Order not found.');
        }

        order.borrowStatus = 'Returned';
        await order.save({ session });

        const inventoryItem = await Inventory.findOne({ name: order.containerType }).session(session);

        if (inventoryItem) {
            const previousStock = inventoryItem.currentStock;
            inventoryItem.currentStock += order.quantity;

            inventoryItem.inventoryLog.push({
                action: 'Customer Returned',
                quantity: order.quantity,
                previousStock,
                newStock: inventoryItem.currentStock,
                performedBy: req.user.fullName,
                orderId: order.orderIdCode,
                date: new Date()
            });

            await inventoryItem.save({ session });
        }

        await session.commitTransaction();
        res.json({ message: 'Stock updated and containers marked as returned.' });

    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
});