const express = require("express");
const router = express.Router();

/* ==========================
   USERS (LOGIN SYSTEM)
========================== */

let users = [
  { id: "admin1", password: "1234", role: "admin" },
  { id: "student1", password: "1234", role: "student" }
];

router.post("/login", (req, res) => {
  const { id, password } = req.body;

  const user = users.find(
    u => u.id === id && u.password === password
  );

  if (user) {
    res.json({ success: true, role: user.role, id: user.id });
  } else {
    res.status(401).json({
      success: false,
      message: "Invalid Credentials"
    });
  }
});

/* ==========================
   STUDENTS
========================== */

let students = [
  { id: "student1", name: "Aarav Sharma", course: "B.Tech", year: "2nd Year" }
];

router.get("/students", (req, res) => {
  res.json(students);
});

router.post("/students", (req, res) => {
  students.push(req.body);
  users.push({
    id: req.body.id,
    password: req.body.password || "1234",
    role: "student"
  });
  res.json({ success: true });
});

/* ==========================
   ATTENDANCE
========================== */

let attendance = [];

// Mark attendance
router.post("/attendance", (req, res) => {
  const { studentId, date, status } = req.body;

  attendance.push({ studentId, date, status });
  res.json({ success: true });
});

// Get attendance for a student
router.get("/attendance/:id", (req, res) => {
  const studentAttendance = attendance.filter(
    a => a.studentId === req.params.id
  );
  res.json(studentAttendance);
});

module.exports = router;