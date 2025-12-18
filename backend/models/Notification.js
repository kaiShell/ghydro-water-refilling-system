const mongoose = require('mongoose');

const notificationSchema = mongoose.Schema(
    {
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        message: {
            type: String,
            required: true,
        },
        type: {
            type: String, // e.g., 'Order Status Updated', 'New Order Request'
            required: true,
        },
        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
        },
        isRead: {
            type: Boolean,
            default: false,
        },
        isAdminNotification: {
            type: Boolean,
            default: false, // Set to true for alerts going to the Admin Panel
        },
        date: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;