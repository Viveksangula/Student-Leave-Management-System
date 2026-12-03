const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ======================
// MIDDLEWARES
// ======================
app.use(cors());             // Allow cross-origin requests
app.use(express.json());     // Parse JSON body
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// ======================
// DATABASE CONNECTION
// ======================
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/student_leave";
mongoose.connect(mongoUri)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => {
        console.warn("⚠️ Remote MongoDB Error, connecting to local MongoDB fallback...", err.message);
        mongoose.connect("mongodb://127.0.0.1:27017/student_leave")
            .then(() => console.log("✅ Fallback Local MongoDB Connected"))
            .catch(localErr => console.error("❌ Local MongoDB Connection Error:", localErr));
    });

// ======================   
// ROUTES
// ======================
// ======================   
// ROUTES
// ======================
// ======================
// ROUTES
// ======================
const authRoutes = require('./routes/auth');
const leaveRoutes = require('./routes/leave');
const counselorRoutes = require('./routes/counselor');
const teacherRoutes = require('./routes/teacher');
const hodRoutes = require('./routes/hod');
const adminRoutes = require('./routes/admin');
const departmentRoutes = require('./routes/department');
const sectionRoutes = require('./routes/section');

app.use('/api/auth', authRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/counselor', counselorRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/sections', sectionRoutes);

// ======================
// 5. TEST ROUTES
// ======================
app.get('/', (req, res) => {
    res.send("API Running...");
});

// A simple route to check if PUT is working at all
app.put('/api/check', (req, res) => {
    res.json({ message: "THE SERVER IS LISTENING FOR PUT REQUESTS!" });
});

// ======================
// 6. START SERVER
// ======================
const PORT = process.env.PORT || 5050;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
   
});