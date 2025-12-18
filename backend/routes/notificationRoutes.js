const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const asyncHandler = require('express-async-handler');
const Notification = require('../models/Notification');

// @desc    Get all notifications for logged-in user (Customer Side)
// @route   GET /api/notifications/my-notifications
router.get('/my-notifications', protect, asyncHandler(async (req, res) => {
    // Filters to only show notifications meant for customers
    const notifications = await Notification.find({ 
        recipientId: req.user._id,
        isAdminNotification: false 
    }).sort({ createdAt: -1 });
    res.json(notifications);
}));

// @desc    Get all notifications for Admin (Admin Side)
// @route   GET /api/notifications/admin-notifications
router.get('/admin-notifications', protect, admin, asyncHandler(async (req, res) => {
    // Fetches alerts like 'New Order Request' or 'Ready to Return'
    const notifications = await Notification.find({ 
        isAdminNotification: true 
    }).sort({ createdAt: -1 });
    res.json(notifications);
}));

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
router.put('/:id/read', protect, asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);
    if (notification) {
        notification.isRead = true;
        await notification.save();
        res.json({ message: 'Notification marked as read' });
    } else {
        res.status(404);
        throw new Error('Notification not found');
    }
}));

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
router.delete('/:id', protect, asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);
    if (notification) {
        await notification.deleteOne();
        res.json({ message: 'Notification removed' });
    } else {
        res.status(404);
        throw new Error('Notification not found');
    }
}));

module.exports = router;