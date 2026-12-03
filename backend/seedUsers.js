const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Department = require('./models/Department');
const Section = require('./models/Section');
require('dotenv').config();

async function seedUsers() {
    try {
        const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/student_leave";
        await mongoose.connect(mongoUri).catch(() => {
            console.warn("⚠️ Remote MongoDB connection failed in seed script, connecting to local MongoDB fallback...");
            return mongoose.connect("mongodb://127.0.0.1:27017/student_leave");
        });
        console.log("✅ Connected to DB for Seeding...");

        const users = [
            // ADMIN
            {
                name: "System Admin",
                email: "admin@test.com",
                password: "password123",
                role: "ADMIN",
                employeeId: "ADM001"
            },
            // HODs
            {
                name: "Dr. Sharma (CSE HOD)",
                email: "hod.cse@test.com",
                password: "password123",
                role: "HOD",
                department: "CSE",
                employeeId: "EMP_HOD_CSE"
            },
            {
                name: "Dr. Verma (ECE HOD)",
                email: "hod.ece@test.com",
                password: "password123",
                role: "HOD",
                department: "ECE",
                employeeId: "EMP_HOD_ECE"
            },
            {
                name: "Dr. Rao (EEE HOD)",
                email: "hod.eee@test.com",
                password: "password123",
                role: "HOD",
                department: "EEE",
                employeeId: "EMP_HOD_EEE"
            },
            {
                name: "Dr. Kumar (MECH HOD)",
                email: "hod.mech@test.com",
                password: "password123",
                role: "HOD",
                department: "MECH",
                employeeId: "EMP_HOD_MECH"
            },
            // TEACHERS
            {
                name: "Prof. Anil (CSE-A Teacher)",
                email: "teacher.csea@test.com",
                password: "password123",
                role: "TEACHER",
                department: "CSE",
                year: "4",
                section: "CSE-A",
                assignedSections: ["CSE-A"],
                employeeId: "EMP_T_CSEA"
            },
            {
                name: "Prof. Sunita (CSE-B Teacher)",
                email: "teacher.cseb@test.com",
                password: "password123",
                role: "TEACHER",
                department: "CSE",
                year: "4",
                section: "CSE-B",
                assignedSections: ["CSE-B"],
                employeeId: "EMP_T_CSEB"
            },
            {
                name: "Prof. Rajesh (ECE-A Teacher)",
                email: "teacher.ecea@test.com",
                password: "password123",
                role: "TEACHER",
                department: "ECE",
                year: "4",
                section: "ECE-A",
                assignedSections: ["ECE-A"],
                employeeId: "EMP_T_ECEA"
            },
            // STUDENTS
            {
                name: "Vivek",
                email: "vivek@test.com",
                password: "password123",
                role: "STUDENT",
                department: "CSE",
                year: "4",
                section: "CSE-A",
                rollNumber: "21CS001"
            },
            {
                name: "Rahul",
                email: "rahul@test.com",
                password: "password123",
                role: "STUDENT",
                department: "CSE",
                year: "4",
                section: "CSE-B",
                rollNumber: "21CS002"
            },
            {
                name: "Arjun",
                email: "arjun@test.com",
                password: "password123",
                role: "STUDENT",
                department: "ECE",
                year: "4",
                section: "ECE-A",
                rollNumber: "21EC001"
            }
        ];

        const createdUserMap = {};

        for (const u of users) {
            let userDoc = await User.findOne({ email: u.email });
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(u.password, salt);
            if (!userDoc) {
                userDoc = await User.create({ ...u, password: hashedPassword });
                console.log(`✅ Created user: ${u.name} (${u.email}) [${u.role}]`);
            } else {
                await User.updateOne({ email: u.email }, { ...u, password: hashedPassword });
                userDoc = await User.findOne({ email: u.email });
                console.log(`🔄 Updated user: ${u.name} (${u.email}) [${u.role}]`);
            }
            createdUserMap[u.email] = userDoc;
        }

        // SEED DEPARTMENTS
        const departmentsData = [
            { name: "Computer Science and Engineering", code: "CSE", hodEmail: "hod.cse@test.com" },
            { name: "Electronics and Communication Engineering", code: "ECE", hodEmail: "hod.ece@test.com" },
            { name: "Electrical and Electronics Engineering", code: "EEE", hodEmail: "hod.eee@test.com" },
            { name: "Mechanical Engineering", code: "MECH", hodEmail: "hod.mech@test.com" }
        ];

        const createdDeptMap = {};

        for (const d of departmentsData) {
            const hodUser = createdUserMap[d.hodEmail];
            let deptDoc = await Department.findOne({ code: d.code });
            if (!deptDoc) {
                deptDoc = await Department.create({
                    name: d.name,
                    code: d.code,
                    hod: hodUser ? hodUser._id : null
                });
                console.log(`🏛️ Created Department: ${d.name} (${d.code}) linked to HOD ${d.hodEmail}`);
            } else {
                await Department.updateOne(
                    { code: d.code },
                    { name: d.name, hod: hodUser ? hodUser._id : null }
                );
                deptDoc = await Department.findOne({ code: d.code });
                console.log(`🏛️ Updated Department: ${d.name} (${d.code}) linked to HOD ${d.hodEmail}`);
            }
            createdDeptMap[d.code] = deptDoc;
        }

        // SEED SECTIONS
        const sectionsData = [
            { name: "CSE-A", deptCode: "CSE", year: 4, teacherEmail: "teacher.csea@test.com" },
            { name: "CSE-B", deptCode: "CSE", year: 4, teacherEmail: "teacher.cseb@test.com" },
            { name: "ECE-A", deptCode: "ECE", year: 4, teacherEmail: "teacher.ecea@test.com" }
        ];

        for (const s of sectionsData) {
            const dept = createdDeptMap[s.deptCode];
            const teacher = createdUserMap[s.teacherEmail];
            let secDoc = await Section.findOne({ name: s.name, department: dept._id });
            if (!secDoc) {
                await Section.create({
                    name: s.name,
                    department: dept._id,
                    year: s.year,
                    classTeacher: teacher ? teacher._id : null
                });
                console.log(`🏫 Created Section: ${s.name} (Year ${s.year}, Dept ${s.deptCode}) -> Teacher: ${s.teacherEmail}`);
            } else {
                await Section.updateOne(
                    { _id: secDoc._id },
                    { year: s.year, classTeacher: teacher ? teacher._id : null }
                );
                console.log(`🏫 Updated Section: ${s.name} (Year ${s.year}, Dept ${s.deptCode}) -> Teacher: ${s.teacherEmail}`);
            }
        }

        console.log("🎉 Seeding complete. Exiting.");
        process.exit(0);
    } catch (err) {
        console.error("❌ Seeding Error:", err);
        process.exit(1);
    }
}

seedUsers();
