const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
// Import your middleware functions using destructuring
const { auth, roleCheck } = require('../middleware/authMiddleware');

// ==========================================
// REGISTER ROUTE (Public)
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department, year, rollNumber } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    user = new User({ name, email, password, role, department, year, rollNumber });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();
    res.status(201).json({ message: "User registered successfully!" });
  } catch (err) {
    // 👇 ADD THIS EXACT LINE RIGHT HERE 👇
    console.error("🚨 REGISTRATION ERROR:", err); 
    
    res.status(500).json({ message: "Server Error" });
  }
});

// ==========================================
// LOGIN ROUTE (Public)
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("--- Login Attempt ---");
    console.log("Email from React:", email);
    console.log("Password from React:", password);

    const user = await User.findOne({ email: email.trim() });

    if (!user) {
      console.log("❌ Result: User not found in Database");
      return res.status(400).json({ message: "Invalid credentials" });
    }

    console.log("✅ User found in DB:", user.email);
    console.log("Hashed Password in DB:", user.password);

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Bcrypt Match Result:", isMatch);

    if (!isMatch) {
      console.log("❌ Result: Password Mismatch");
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = { user: { id: user.id, role: user.role } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

    console.log("🚀 Login Successful!");
    res.json({ token, role: user.role });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ==========================================
// PROTECTED USER DATA ROUTE (Requires Token)
// ==========================================
router.get('/user', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// ==========================================
// HOD ONLY ROUTE (Example of Role-Based)
// ==========================================
router.get('/hod-only', [auth, roleCheck(['HOD'])], (req, res) => {
  res.json({ message: "Welcome, HOD! This is a restricted area." });
});

module.exports = router;