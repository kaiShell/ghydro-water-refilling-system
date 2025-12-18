const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    // 1. Ensure the secret is available
    if (!process.env.JWT_SECRET) {
        console.error("CRITICAL ERROR: JWT_SECRET is not defined in the environment variables.");
    }

    // 2. Generates a token that expires in 30 days
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', 
    });
};

module.exports = generateToken;