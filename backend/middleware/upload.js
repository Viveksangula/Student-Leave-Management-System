const multer = require('multer');
const path = require('path');

// 1. Where to store files and what to name them
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Save files in the /uploads folder
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`); // Give it a unique name
    }
});

// 2. Only allow Images or PDFs
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (ext) return cb(null, true);
    cb(new Error('Only Images or PDFs are allowed!'));
};

const upload = multer({ storage, fileFilter });

module.exports = upload;