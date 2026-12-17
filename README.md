# SmartEdu – Online Learning Platform

SmartEdu is a web-based learning platform that allows students to register, log in, enroll in courses, and access learning resources.

## Features

- Student registration and login
- Secure password hashing using bcrypt
- MySQL database integration
- Student profile management
- Course enrollment and fee calculation
- Enrollment history displayed on the dashboard
- Role-based dashboard interface
- AI Tutor interface

## Tech Stack

**Frontend:** HTML, CSS, JavaScript

**Backend:** Node.js, Express.js

**Database:** MySQL

**Packages:** mysql2, bcrypt, cors, dotenv

## Project Structure

```text
SmartEdu/
├── backend/
│   ├── .env.example
│   ├── db.js
│   └── server.js
├── database/
│   └── schema.sql
├── public/
│   ├── images/
│   ├── auth.js
│   ├── dashboard.js
│   └── ...
├── .gitignore
├── package.json
└── README.md
```

## Setup Instructions

1. Clone the repository.
2. Install dependencies using `npm install`.
3. Create a MySQL database using `database/schema.sql`.
4. Create `backend/.env` using `backend/.env.example` as a template.
5. Configure your local MySQL credentials in `backend/.env`.
6. Start the backend using:

```bash
node backend/server.js
```

7. Open `public/login.html` using Live Server.

## Note

This project is under development. Configure your own MySQL database before running it.