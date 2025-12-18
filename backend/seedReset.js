const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('./models/Order'); 
const InventoryLog = require('./models/InventoryLog'); // Adjust path to your log model

dotenv.config();

const resetData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for data reset...');

        // 1. Delete all orders associated with testing
        const orderResult = await Order.deleteMany({});
        console.log(`✅ Deleted ${orderResult.deletedCount} old testing orders.`);

        // 2. Clear inventory logs to reset the history table
        if (InventoryLog) {
            const logResult = await InventoryLog.deleteMany({});
            console.log(`✅ Deleted ${logResult.deletedCount} inventory logs.`);
        }

        console.log('🚀 Database cleared! You can now place a fresh order.');
        process.exit();
    } catch (error) {
        console.error('❌ Reset failed:', error);
        process.exit(1);
    }
};

resetData();