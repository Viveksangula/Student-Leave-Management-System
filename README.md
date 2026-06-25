# Student Leave Management System

A full-stack web application designed to streamline and automate the student leave application, vetting, and approval process across a college/university structure.

## 🚀 Features
- **Student Dashboard:** Apply for leave by filling details and uploading medical certificates or proof documents. Track application timeline status.
- **Class Teacher Dashboard:** Review pending student leave applications, view submitted proof, and vet/forward valid requests to the HOD.
- **HOD Dashboard:** Final authority dashboard to officially approve or reject leave requests and provide custom remarks.
- **Secure Authentication:** Multi-role secure login system implemented using JWT tokens and password hashing.

## 🛠️ Tech Stack
- **Frontend:** React.js, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose ODM
- **Authentication:** JSON Web Tokens (JWT), bcryptjs

## 📦 Project Structure
```text
mini-project/
├── backend/          # Node.js/Express.js server, models, and API routes
├── frontend/         # React.js application components and pages
└── .gitignore        # Rules to skip node_modules and secret environment variables
