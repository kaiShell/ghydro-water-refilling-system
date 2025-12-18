const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/userModel'); // Adjust path to your user model
const dotenv = require('dotenv');

dotenv.config();

const seedAdmin = async () => {
    await mongoose.connect(process.env.MONGO_URI);

    const adminExists = await User.findOne({ email: 'admin@ghydro.com' });
    if (adminExists) {
        console.log('Admin already exists');
        process.exit();
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
        fullName: 'System Admin',
        email: 'admin@ghydro.com',
        password: hashedPassword,
        phone: '09123456789',
        address: 'GHYDRO Office',
        role: 'admin'
    });

    console.log('Admin account created successfully!');
    process.exit();
};

seedAdmin();