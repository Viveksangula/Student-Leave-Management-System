const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { 
        type: String,
        enum: ['Student','HOD','ClassTeacher','Counselor'],
        default: 'Student'
    },
    rollNumber: { type: String },
    department: { type: String, required: true },
    year: { type: String }
});

module.exports = mongoose.model('User', UserSchema);