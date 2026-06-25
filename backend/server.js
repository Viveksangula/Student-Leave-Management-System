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
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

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
const teacherRoutes = require('./routes/teacher');// ✅ ADD THIS
const hodRoutes = require('./routes/hod');

app.use('/api/auth', authRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/counselor', counselorRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/hod', hodRoutes);   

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