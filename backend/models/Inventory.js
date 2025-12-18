const mongoose = require('mongoose');

const inventorySchema = mongoose.Schema({
    containerType: { // Changed from 'name' to match your DB
        type: String,
        required: true,
        unique: true
    },
    currentStock: {
        type: Number,
        required: true,
        default: 0
    },
    price: {
        type: Number,
        required: true
    },
    inventoryLog: [
        {
            action: String,
            quantity: Number,
            performedBy: String,
            date: { type: Date, default: Date.now }
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);