const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

const usersFile = path.join(__dirname, "users.json");

const notices = [
  "Hostel gate closes at 10:00 PM",
  "Mess timing updated",
  "Fee submission deadline",
  "Maintenance work on Sunday"
];

app.get("/notices", (req, res) => {
  res.json(notices);
});

app.post("/register", (req, res) => {
  const { name, rollNumber, erpId, password } = req.body;

  if (!name || !rollNumber || !erpId || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!/^\d{15}$/.test(rollNumber)) {
    return res.status(400).json({ message: "Roll Number must be 15 digits" });
  }

  if (!/^\d{5}$/.test(erpId)) {
    return res.status(400).json({ message: "ERP ID must be 5 digits" });
  }

  const users = JSON.parse(fs.readFileSync(usersFile, "utf8"));

  const alreadyExists = users.find(
    user => user.rollNumber === rollNumber || user.erpId === erpId
  );

  if (alreadyExists) {
    return res.status(400).json({ message: "User already registered" });
  }

  users.push({ name, rollNumber, erpId, password });
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

  res.json({ message: "Registration successful" });
});

app.post("/login", (req, res) => {
  const { rollNumber, password } = req.body;

  if (!rollNumber || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const users = JSON.parse(fs.readFileSync(usersFile, "utf8"));

  const user = users.find(
    u => u.rollNumber === rollNumber && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid Roll Number or Password" });
  }

  res.json({
    message: "Login successful",
    user: {
      name: user.name,
      rollNumber: user.rollNumber,
      erpId: user.erpId
    }
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});