const Notification = require('../models/Notification');
const User = require('../models/User');
const asyncHandler = require('express-async-handler');

// --- 1. Utility function to create a notification ---
exports.createNotification = async ({ userId, message, orderIdCode, type, targetRole }) => {
    try {
        if (targetRole === 'admin') {
            const admins = await User.find({ role: 'admin' }).select('_id');
            const adminNotifications = admins.map(admin => ({
                userId: admin._id,
                message,
                orderIdCode,
                type,
            }));
            await Notification.insertMany(adminNotifications);
        } else if (targetRole === 'customer' && userId) {
            await Notification.create({
                userId,
                message,
                orderIdCode,
                type,
            });
        }
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};

// --- 2. Fetch notifications for the logged-in user ---
exports.getMyNotifications = asyncHandler(async (req, res) => {
    if (!req.user) {
        res.status(401);
        throw new Error('Not authorized, user data missing');
    }

    const notifications = await Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 }) 
        .limit(25);
    res.json(notifications);
});

// --- 3. Mark a specific notification as read ---
exports.markAsRead = asyncHandler(async (req, res) => {
    if (!req.user) {
        res.status(401);
        throw new Error('Not authorized');
    }

    const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        { isRead: true },
        { new: true }
    );

    if (!notification) {
        res.status(404);
        throw new Error('Notification not found.');
    }
    res.json(notification);
});

// --- 4. Mark ALL notifications as read (Bulk) ---
exports.markAllAsRead = asyncHandler(async (req, res) => {
    if (!req.user) {
        res.status(401);
        throw new Error('Not authorized');
    }

    await Notification.updateMany(
        { userId: req.user._id, isRead: false },
        { isRead: true }
    );

    res.json({ message: 'All notifications marked as read' });
});

// --- 5. Delete a specific notification ---
exports.deleteNotification = asyncHandler(async (req, res) => {
    if (!req.user) {
        res.status(401);
        throw new Error('Not authorized');
    }

    const notification = await Notification.findOneAndDelete({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!notification) {
        res.status(404);
        throw new Error('Notification not found.');
    }
    res.json({ message: 'Notification deleted successfully.' });
});

// --- 6. Delete ALL notifications (Bulk) ---
exports.deleteAllNotifications = asyncHandler(async (req, res) => {
    if (!req.user) {
        res.status(401);
        throw new Error('Not authorized');
    }

    await Notification.deleteMany({ userId: req.user._id });

    res.json({ message: 'All notifications deleted successfully' });
});