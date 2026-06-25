const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // ensure path is correct relative to execution context
require('dotenv').config();

async function seedUsers() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB for Seeding...");

        const users = [
            {
                name: "Test Student",
                email: "student@test.com",
                password: "password123",
                role: "Student",
                department: "CS",
                year: "3",
                rollNumber: "CS101"
            },
            {
                name: "Test Teacher",
                email: "teacher@test.com",
                password: "password123",
                role: "ClassTeacher",
                department: "CS",
                year: "N/A",
                rollNumber: "N/A"
            },
            {
                name: "Test HOD",
                email: "hod@test.com",
                password: "password123",
                role: "HOD",
                department: "CS",
                year: "N/A",
                rollNumber: "N/A"
            }
        ];

        for (const u of users) {
            let exists = await User.findOne({ email: u.email });
            if (!exists) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(u.password, salt);
                await User.create({ ...u, password: hashedPassword });
                console.log(`Created user: ${u.email}`);
            } else {
                console.log(`User already exists: ${u.email}`);
            }
        }
        console.log("Seeding complete. Exiting.");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seedUsers();
