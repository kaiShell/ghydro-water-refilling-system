const Order = require('../models/Order');
const asyncHandler = require('express-async-handler');

// @desc    Get detailed sales report (Total Sales, Order Count, Daily/Monthly breakdown)
// @route   GET /api/sales/report
// @access  Private (Admin only)
exports.getSalesReport = asyncHandler(async (req, res) => {
    // 1. Total Sales and Order Count (Lifetime)
    const totalSalesAgg = await Order.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            totalDeliveredOrders: { $sum: 1 }
        }}
    ]);

    // 2. Daily Sales Breakdown
    const dailySalesAgg = await Order.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$datePlaced" } },
            dailyRevenue: { $sum: '$totalAmount' },
            dailyOrders: { $sum: 1 }
        }},
        { $sort: { _id: -1 } }
    ]);

    // 3. Product Sales Breakdown
    const productSalesAgg = await Order.aggregate([
        { $match: { status: 'Delivered' } },
        { $unwind: '$items' },
        { $group: {
            _id: '$items.name',
            totalQuantitySold: { $sum: '$items.quantity' },
            revenueFromItem: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }},
        { $sort: { totalQuantitySold: -1 } }
    ]);


    // --- Consolidate and Return ---
    res.json({
        summary: {
            totalRevenue: totalSalesAgg[0]?.totalRevenue || 0,
            totalDeliveredOrders: totalSalesAgg[0]?.totalDeliveredOrders || 0,
        },
        dailySales: dailySalesAgg,
        productSales: productSalesAgg,
    });
});