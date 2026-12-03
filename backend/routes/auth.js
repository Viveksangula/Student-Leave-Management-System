const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth, roleCheck } = require('../middleware/authMiddleware');

// ==========================================
// REGISTER ROUTE (Public)
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department, year, section, assignedSections, rollNumber, employeeId } = req.body;

    let user = await User.findOne({ email: email.toLowerCase().trim() });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Normalize role string
    let normalizedRole = role || 'STUDENT';
    if (normalizedRole === 'Student') normalizedRole = 'STUDENT';
    if (normalizedRole === 'ClassTeacher') normalizedRole = 'TEACHER';

    // Parse assignedSections if passed as comma-separated string
    let parsedAssignedSections = [];
    if (Array.isArray(assignedSections)) {
      parsedAssignedSections = assignedSections;
    } else if (typeof assignedSections === 'string' && assignedSections.trim()) {
      parsedAssignedSections = assignedSections.split(',').map(s => s.trim());
    } else if (section) {
      parsedAssignedSections = [section];
    }

    user = new User({
      name,
      email: email.toLowerCase().trim(),
      password,
      role: normalizedRole,
      department,
      year,
      section,
      assignedSections: parsedAssignedSections,
      rollNumber,
      employeeId
    });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    // Strip password before returning
    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({ message: "User registered successfully!", user: userObj });
  } catch (err) {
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

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (user.isActive === false) {
      return res.status(403).json({ message: "Account is disabled. Please contact system administrator." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = { user: { id: user.id, role: user.role } };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secretKey', { expiresIn: "1d" });

    // Return token and user metadata WITHOUT password
    const userObj = user.toObject();
    delete userObj.password;

    res.json({ token, role: user.role, user: userObj });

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
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// ==========================================
// GET ALL USERS (Admin / Debug)
// ==========================================
router.get('/users', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;