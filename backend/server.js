
const cors = require("cors");
const bcrypt = require("bcrypt");
const express = require("express");
const db = require("./db");
const app = express();

app.use((req, res, next) => {
    console.log("REQUEST RECEIVED:", req.method, req.url);
    next();
});

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
    res.send("SmartEdu Backend is Running!");
});
// Register a new student
app.post("/api/register", async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || password.length < 8) {
        return res.status(400).json({
            message: "Please provide valid details. Password must be at least 8 characters."
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = "INSERT INTO students (name, email, password, role) VALUES (?, ?, ?, ?)";

        db.query(sql, [name, email, hashedPassword, role || "student"], (err, result) => {
            if (err) {
                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        message: "Account already exists. Please login."
                    });
                }

                return res.status(500).json({
                    message: "Registration failed."
                });
            }

            res.status(201).json({
                message: "Registration successful!",
                studentId: result.insertId
            });
        });

    } catch (error) {
        console.log("Password hashing error:", error);
        res.status(500).json({
            message: "Registration failed."
        });
    }
});


// Login using bcrypt
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT id, name, email, password, role FROM students WHERE email = ?";

    db.query(sql, [email], async (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Login failed."
            });
        }

        if (result.length === 0) {
            return res.status(401).json({
                message: "Invalid Email or Password."
            });
        }

        try {
            const user = result[0];

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid Email or Password."
                });
            }

            res.json({
                message: "Login successful!",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            console.log("Login error:", error);
            res.status(500).json({
                message: "Login failed."
            });
        }
    });
});
// Get all students
app.get("/api/students", (req, res) => {
    const sql = "SELECT id, name, email, role FROM students";
    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }
        res.json(result);
    });
});
// Get student by ID
app.get("/api/students/:id", (req, res) => {
    const studentId = req.params.id;
    const sql = "SELECT id, name, email, role FROM students WHERE id = ?";
    db.query(sql, [studentId], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }
        if (result.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        res.json(result[0]);
    });
});
// Save student enrollment
app.post("/api/enrollments", (req, res) => {
    console.log("Enrollment API route reached!");
    const { student_id, classNum, board, subjects, type, fee } = req.body;
    const sql = `INSERT INTO enrollments
    (student_id, class, board, subjects, type, fee)
    VALUES (?, ?, ?, ?, ?, ?)`;
    db.query(
        sql,
        [student_id, classNum, board, JSON.stringify(subjects), type, fee],
        (err, result) => {
            if (err) {
                console.log("Enrollment error:", err);
                return res.status(500).json({ message: "Enrollment failed." });
            }
            res.status(201).json({
                message: "Enrollment successful!",
                enrollmentId: result.insertId
            });
        }
    );
});

// Get all enrollments of a student
app.get("/api/enrollments/:studentId", (req, res) => {

    const studentId = req.params.studentId;

    const sql = `
        SELECT id, class, board, subjects, type, fee, created_at
        FROM enrollments
        WHERE student_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [studentId], (err, result) => {

        if (err) {
            console.log("Fetch enrollment error:", err);
            return res.status(500).json({
                message: "Unable to fetch enrollments."
            });
        }

        res.json(result);
    });
});

console.log("UPDATED SERVER FILE LOADED");
app.listen(3000, () => {
    console.log("SmartEdu server running on port 3000");
});
