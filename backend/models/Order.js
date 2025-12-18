const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    orderIdCode: {
        type: String, 
        required: true,
        unique: true,
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    customerName: { type: String, required: true },
    customerAddress: { type: String, required: true },
    customerPhone: { type: String, required: true },
    datePlaced: {
        type: Date,
        default: Date.now,
    },
    containerType: { type: String, required: true }, 
    quantity: { type: Number, required: true },
    containerOption: {
        type: String,
        enum: ['Use Own Container', 'Borrow Container'],
        required: true,
    },
    totalAmount: { type: Number, required: true },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Preparing', 'On the Way', 'Delivered', 'Cancelled'],
        default: 'Pending',
    },
    paymentMethod: {
        type: String,
        default: 'Cash on Delivery', 
    },
    borrowStatus: {
        type: String,
        enum: ['N/A', 'Borrowed', 'Ready to Return', 'Returned'],
        default: 'N/A',
    },
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);