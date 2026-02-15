const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const seedUsers = async () => {
    try {
        // Clear existing users? Or just upsert?
        // Let's clear to ensure clean state for demo
        await User.deleteMany({});
        console.log('Users cleared...');

        const users = [
            {
                username: 'drqueue',
                password: 'queue',
                role: 'doctor',
                department: 'Cardiology' // Default dept
            },
            {
                username: 'adminqueue',
                password: 'queue',
                role: 'admin'
            }
        ];

        for (const u of users) {
            const user = new User(u);
            // Password hashing happens in pre-save middleware in User.js
            await user.save();
            console.log(`Created user: ${u.username}`);
        }

        console.log('Data Imported!');
        if (require.main === module) {
            process.exit();
        }
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

if (require.main === module) {
    connectDB().then(seedUsers);
}

module.exports = seedUsers;
