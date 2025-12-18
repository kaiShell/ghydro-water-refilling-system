const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const Notification = require('../models/Notification');
const User = require('../models/User'); // <--- ADDED: Needed to find the Admin
const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');

// Helper to generate unique Order IDs
const generateOrderIdCode = () => `ORDER-${Date.now()}`;

// 1. Place Order (Handles initial stock deduction for borrowed items)
exports.placeOrder = asyncHandler(async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const { 
            containerType, 
            quantity, 
            containerOption, 
            customerAddress, 
            customerPhone, 
            totalAmount, 
            paymentMethod 
        } = req.body;

        const { _id: customerId, fullName } = req.user;
        const isBorrowed = containerOption === 'Borrow Container';

        if (isBorrowed) {
            // Search using 'containerType' field with case-insensitive regex
            const inventoryItem = await Inventory.findOne({ 
                containerType: { $regex: new RegExp(`^${containerType}$`, 'i') } 
            }).session(session);

            if (!inventoryItem) {
                res.status(404);
                throw new Error(`Inventory record for '${containerType}' not found in system.`);
            }

            if (inventoryItem.currentStock < parseInt(quantity)) {
                res.status(400);
                throw new Error(`Insufficient stock for ${containerType}. Available: ${inventoryItem.currentStock}`);
            }

            // Deduct stock for new borrow request 
            inventoryItem.currentStock -= parseInt(quantity);
            await inventoryItem.save({ session });
        }

        const newOrder = new Order({
            orderIdCode: generateOrderIdCode(),
            customerId,
            customerName: fullName,
            customerAddress, 
            customerPhone,   
            containerType,
            quantity: parseInt(quantity),
            containerOption,
            totalAmount: parseFloat(totalAmount),
            paymentMethod: paymentMethod || 'Cash on Delivery',
            status: 'Pending',
            borrowStatus: isBorrowed ? 'Borrowed' : 'N/A'
        });

        await newOrder.save({ session });

        // CREATE NOTIFICATION: Order Placed Successfully for Customer
        await Notification.create([{
            recipientId: customerId,
            message: `Your order ${newOrder.orderIdCode} has been received and is being processed`,
            type: 'Order Placed Successfully',
            orderId: newOrder._id,
            date: new Date()
        }], { session });

        // --- FIX: DYNAMIC ADMIN LOOKUP ---
        // 1. Try to find a user with role 'admin'
        const adminUser = await User.findOne({ role: 'admin' }).session(session);
        
        // 2. Determine who gets the notification (Real Admin OR Fallback to Self to prevent crash)
        const notificationRecipient = adminUser ? adminUser._id : customerId;

        // CREATE NOTIFICATION: Alert Admin (or Fallback) of New Request 
        await Notification.create([{
            recipientId: notificationRecipient, 
            message: `New Order ${newOrder.orderIdCode} received from ${fullName}`,
            type: 'New Order Request',
            orderId: newOrder._id,
            isAdminNotification: true,
            date: new Date()
        }], { session });

        await session.commitTransaction();
        res.status(201).json({ message: 'Order placed successfully!', order: newOrder });
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
});

// 2. Customer: Get Own Order Stats
exports.getCustomerOrderStats = asyncHandler(async (req, res) => {
    const orders = await Order.find({ customerId: req.user._id });
    res.json(orders);
});

// 3. Customer: Get Active Orders
exports.getMyActiveOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ 
        customerId: req.user._id, 
        status: { $in: ['Pending', 'Delivered'] } 
    });
    res.json(orders);
});

// 4. Customer: Get Full History
exports.getMyOrderHistory = asyncHandler(async (req, res) => {
    const orders = await Order.find({ customerId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
});

// 5. Admin: Get All Orders for Dashboard/Log
exports.getAllOrdersForAdmin = asyncHandler(async (req, res) => {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
});

// 6. Admin: Update General Order Status
exports.updateOrderStatus = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (order) {
        const oldStatus = order.status;
        order.status = req.body.status || order.status;
        const updatedOrder = await order.save();

        // CREATE NOTIFICATION: Status Update for Customer 
        if (oldStatus !== updatedOrder.status) {
            await Notification.create({
                recipientId: order.customerId,
                message: `Your order ${order.orderIdCode} is now ${updatedOrder.status.toLowerCase()}`,
                type: 'Order Status Updated',
                orderId: order._id,
                date: new Date()
            });
        }

        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// 7. Admin: Update Borrow Status & RESTORE Inventory
exports.updateBorrowStatus = asyncHandler(async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const order = await Order.findById(req.params.id).session(session);
        const { borrowStatus } = req.body;

        if (!order) {
            res.status(404);
            throw new Error('Order not found');
        }

        const oldBorrowStatus = order.borrowStatus;

        // Logic: If status is changing TO 'Returned', add stock back to inventory
        if (borrowStatus === 'Returned' && oldBorrowStatus !== 'Returned') {
            const inventoryItem = await Inventory.findOne({ 
                containerType: order.containerType 
            }).session(session);

            if (inventoryItem) {
                inventoryItem.currentStock += order.quantity;
                
                // Log the return in inventory history 
                if (inventoryItem.inventoryLog) {
                    inventoryItem.inventoryLog.push({
                        action: 'Customer Returned',
                        quantity: order.quantity,
                        performedBy: req.user.fullName,
                        date: new Date()
                    });
                }
                
                await inventoryItem.save({ session });

                // CREATE NOTIFICATION: Container Returned Notification for Customer
                await Notification.create([{
                    recipientId: order.customerId,
                    message: `Admin confirmed return of ${order.quantity} ${order.containerType}(s) for ${order.orderIdCode}`,
                    type: 'Container Returned',
                    orderId: order._id,
                    date: new Date()
                }], { session });
            }
        }

        order.borrowStatus = borrowStatus;
        await order.save({ session });

        await session.commitTransaction();
        res.json({ message: 'Borrow status updated and inventory synced', order });
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
});

// 8. Admin/Customer: Get Single Order Details
exports.getOrderDetails = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (order) {
        res.json(order);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});