require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware'); 

// 1. --- Import Route Files ---
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const borrowRoutes = require('./routes/borrowRoutes');       
const salesRoutes = require('./routes/salesRoutes');         
const notificationRoutes = require('./routes/notificationRoutes'); // Supporting Source 16-18, 31

connectDB();
const app = express();

// 2. --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 3. --- Route Definitions ---

// Users & Customers (Matches Profile and Signup designs) [cite: 4, 5, 15]
app.use('/api/users', userRoutes);

// Admin Dashboard & Orders (Matches Order Management and Dashboards) [cite: 19, 21, 28]
app.use('/api/admin', adminRoutes); 
app.use('/api/orders', orderRoutes);

// Inventory (Matches Inventory Page and Log) [cite: 24, 25]
app.use('/api/inventory', inventoryRoutes);

// Secondary Admin Modules (Matches Sales and Borrow Log designs) [cite: 26, 28]
app.use('/api/borrow', borrowRoutes);
app.use('/api/sales', salesRoutes);

// Notifications (Crucial for the Notification Panels) 
app.use('/api/notifications', notificationRoutes); 

app.get('/', (req, res) => res.send('GHYDRO API is running!'));

// 4. --- Error Handling ---
app.use(notFound); 
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));