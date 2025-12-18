const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const User = require('../models/User');
const asyncHandler = require('express-async-handler');

exports.getDashboardStats = asyncHandler(async (req, res) => {
    // 1. Sales and Order Metrics (Delivered orders only)
    const salesAgg = await Order.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: {
            _id: null,
            totalSales: { $sum: '$totalAmount' },
            totalOrders: { $sum: 1 }
        }}
    ]);
    
    // 2. Pending Orders Count
    const pendingOrdersCount = await Order.countDocuments({ status: 'Pending' });

    // 3. Current Inventory Stock
    const inventoryItems = await Inventory.find({});
    const containersInStock = inventoryItems.reduce((sum, item) => sum + item.currentStock, 0);

    // 4. Low Stock Alerts (New Logic)
    // Filters for items where currentStock is less than 10
    const lowStockThreshold = 10;
    const lowStockItems = await Inventory.find({ 
        currentStock: { $lt: lowStockThreshold } 
    }).select('name currentStock');

    // 5. Containers Currently Borrowed
    const borrowedAgg = await Order.aggregate([
        { $match: { borrowStatus: { $in: ['Borrowed', 'Ready to Return'] } } },
        { $group: {
            _id: null,
            containersBorrowed: { $sum: '$quantity' }
        }}
    ]);

    // 6. Total Customers
    const customersCount = await User.countDocuments({ role: 'customer' });

    // --- Consolidate and Return ---
    res.json({
        totalSales: salesAgg[0]?.totalSales || 0,
        totalOrders: salesAgg[0]?.totalOrders || 0,
        pendingOrders: pendingOrdersCount,
        containersInStock: containersInStock,
        containersBorrowed: borrowedAgg[0]?.containersBorrowed || 0,
        customers: customersCount,
        lowStockAlerts: lowStockItems, // Sends list of items with low stock
        lowStockCount: lowStockItems.length // Sends total number of alerts
    });
});