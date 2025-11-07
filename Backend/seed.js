require("dotenv").config();
const mongoose = require("mongoose");

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding");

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

    const users = [
      // Admins
      { username: "adminUser",  password: "admin123", role: "Admin",    fullName: "System Admin", email: "admin@rbac.local",  department: "IT",        phone: "" },
      { username: "aliceAdmin", password: "alice123", role: "Admin",    fullName: "Alice Patel",  email: "alice@rbac.local",  department: "Ops",       phone: "" },
      { username: "bobAdmin",   password: "bob123",   role: "Admin",    fullName: "Bob Singh",    email: "bob@rbac.local",    department: "Security",  phone: "" },

      // Moderators
      { username: "modUser",    password: "mod123",   role: "Moderator", fullName: "Moderator One", email: "mod1@rbac.local",   department: "Content",  phone: "" },
      { username: "mikeMod",    password: "mike123",  role: "Moderator", fullName: "Mike Rao",       email: "mike@rbac.local",   department: "Content",  phone: "" },
      { username: "miaMod",     password: "mia123",   role: "Moderator", fullName: "Mia Khan",       email: "mia@rbac.local",    department: "Support",  phone: "" },

      // Users
      { username: "normalUser", password: "user123",  role: "User",      fullName: "Normal User",   email: "user@rbac.local",   department: "Sales",    phone: "" },
      { username: "johnUser",   password: "john123",  role: "User",      fullName: "John Doe",      email: "john@rbac.local",   department: "Sales",    phone: "" },
      { username: "janeUser",   password: "jane123",  role: "User",      fullName: "Jane Doe",      email: "jane@rbac.local",   department: "HR",       phone: "" },
      { username: "samUser",    password: "sam123",   role: "User",      fullName: "Sam Sharma",    email: "sam@rbac.local",    department: "Finance",  phone: "" },
      { username: "saraUser",   password: "sara123",  role: "User",      fullName: "Sara Ali",      email: "sara@rbac.local",   department: "Marketing", phone: "" },
      { username: "leeUser",    password: "lee123",   role: "User",      fullName: "Lee Wong",      email: "lee@rbac.local",    department: "Support",  phone: "" },

      // Extra users requested
      { username: "Sameer",      password: "sameer123", role: "User",     fullName: "Sameer Rawat",  email: "sameer@rbac.local", department: "Engineering", phone: "", uid: "23BAI70262" },
      { username: "Tanvi",       password: "tanvi123",  role: "User",     fullName: "Tanvi Gupta",   email: "tanvi@rbac.local",  department: "Design",     phone: "", uid: "23BAI70227" },
    ];

    // Generate UID helper
    const generateUID = () => "23BAI7" + Math.floor(10000 + Math.random() * 90000);

    // Upsert users
    for (const u of users) {
      if (!u.uid) u.uid = generateUID();
      await User.updateOne({ username: u.username }, { $set: u }, { upsert: true });
    }

    const count = await User.countDocuments();
    console.log(`Seeding complete. Total users in DB: ${count}`);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
