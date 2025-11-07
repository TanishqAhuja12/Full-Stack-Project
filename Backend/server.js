const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// --- MongoDB Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// --- User Schema ---
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["Admin", "Moderator", "User"], default: "User" },
  uid: { type: String, unique: true },
  fullName: { type: String },
  email: { type: String },
  department: { type: String },
  phone: { type: String }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

// --- Login Route ---
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username, password });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate JWT token with role info
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// --- Middleware to verify token ---
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(403).json({ message: "Token missing" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });

    req.user = decoded; // attach decoded user info to request
    next();
  });
}

// --- Middleware to check role ---
function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied: Insufficient role" });
    }
    next();
  };
}

// --- Register Route ---
app.post("/register", async (req, res) => {
  try {
    const { username, password, role = "User" } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "username and password are required" });
    }
    if (!["Admin", "Moderator", "User"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    const exists = await User.findOne({ username });
    if (exists) return res.status(409).json({ message: "Username already exists" });
    await User.create({ username, password, role });
    return res.status(201).json({ message: "User registered" });
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// --- Protected Routes ---
app.get("/admin", verifyToken, authorizeRoles("Admin"), (req, res) => {
  res.json({ message: "Welcome, Admin! You have full access.", user: req.user });
});

app.get("/moderator", verifyToken, authorizeRoles("Moderator", "Admin"), (req, res) => {
  res.json({ message: "Welcome, Moderator! You can manage users.", user: req.user });
});

app.get("/user", verifyToken, authorizeRoles("User", "Moderator", "Admin"), (req, res) => {
  res.json({ message: "Welcome, User! You can view your profile.", user: req.user });
});

// --- Admin: Users management ---
app.get("/users", verifyToken, authorizeRoles("Admin", "Moderator"), async (req, res) => {
  try {
    const users = await User.find({}, { username: 1, role: 1, fullName: 1, email: 1, department: 1, uid: 1 }).sort({ username: 1 });
    const data = users.map(u => ({ id: u._id, username: u.username, role: u.role, fullName: u.fullName || "", email: u.email || "", department: u.department || "", uid: u.uid || "" }));
    res.json({ users: data });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Get one user (read-only for Admin/Moderator)
app.get("/users/:id", verifyToken, authorizeRoles("Admin", "Moderator"), async (req, res) => {
  try {
    const { id } = req.params;
    const u = await User.findById(id, { username: 1, role: 1, fullName: 1, email: 1, department: 1, uid: 1, createdAt: 1, updatedAt: 1 });
    if (!u) return res.status(404).json({ message: "User not found" });
    res.json({ id: u._id, username: u.username, role: u.role, fullName: u.fullName || "", email: u.email || "", department: u.department || "", uid: u.uid || "", createdAt: u.createdAt, updatedAt: u.updatedAt });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.post("/users", verifyToken, authorizeRoles("Admin"), async (req, res) => {
  try {
    const { username, password, role = "User", fullName, email, department, phone, uid } = req.body;
    if (!username || !password) return res.status(400).json({ message: "username and password are required" });
    if (!["Admin", "Moderator", "User"].includes(role)) return res.status(400).json({ message: "Invalid role" });

    const exists = await User.findOne({ username });
    if (exists) return res.status(409).json({ message: "Username already exists" });

    const genUid = () => "23BAI7" + Math.floor(10000 + Math.random() * 90000);
    const created = await User.create({ username, password, role, fullName, email, department, phone, uid: uid || genUid() });
    res.status(201).json({ id: created._id, username: created.username, role: created.role, fullName: created.fullName || "", email: created.email || "", department: created.department || "", uid: created.uid || "" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.delete("/users/:id", verifyToken, authorizeRoles("Admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await User.findByIdAndDelete(id);
    if (!result) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Current user profile
app.get("/me", verifyToken, async (req, res) => {
  try {
    const u = await User.findById(req.user.id, { username: 1, role: 1, fullName: 1, email: 1, department: 1, uid: 1, createdAt: 1 });
    if (!u) return res.status(404).json({ message: "User not found" });
    res.json({ id: u._id, username: u.username, role: u.role, fullName: u.fullName || "", email: u.email || "", department: u.department || "", uid: u.uid || "", createdAt: u.createdAt });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Update current user's basic profile (no password/uid change here)
app.patch("/me", verifyToken, async (req, res) => {
  try {
    const allow = ["fullName", "email", "department"]; // allowed fields to update
    const update = {};
    for (const k of allow) {
      if (typeof req.body[k] !== "undefined") update[k] = req.body[k];
    }
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }
    const u = await User.findByIdAndUpdate(req.user.id, { $set: update }, { new: true, projection: { username: 1, role: 1, fullName: 1, email: 1, department: 1, uid: 1, createdAt: 1 } });
    if (!u) return res.status(404).json({ message: "User not found" });
    res.json({ id: u._id, username: u.username, role: u.role, fullName: u.fullName || "", email: u.email || "", department: u.department || "", uid: u.uid || "", createdAt: u.createdAt });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// --- Start Server ---
app.listen(process.env.PORT, () => {
  console.log(`✅ Server running on http://localhost:${process.env.PORT}`);
});
