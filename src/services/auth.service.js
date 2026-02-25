const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

async function register({ email, password, role }) {
  if (!email || !password) {
    const err = new Error("Email and password are required");
    err.status = 400;
    throw err;
  }

  const normalizedEmail = normalizeEmail(email);
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    const err = new Error("Email already in use");
    err.status = 409;
    throw err;
  }

  const hashed = await bcrypt.hash(password, 10);

  const orgId = new mongoose.Types.ObjectId(); // Generate a new orgId for the user

  const user = await User.create({
    orgId,
    email: normalizedEmail,
    password: hashed,
    role: role || "user",
  });

  return {
    id: user._id,
    email: user.email,
    role: user.role,
  };
}

async function login({ email, password }) {
  if (!email || !password) {
    const err = new Error("Email and password are required");
    err.status = 400;
    throw err;
  }

  const normalizedEmail = normalizeEmail(email);
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    const err = new Error("Invalid email or password");
    err.status = 401;
    throw err;
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    const err = new Error("Invalid email or password");
    err.status = 401;
    throw err;
  }

  const token = jwt.sign(
    { userId: user._id, email: user.email, role: user.role, orgId: user.orgId },
    process.env.JWT_SECRET,
    { expiresIn: "24h" },
  );

  return {
    token,
    user: {
      id: user._id,
      email: user.email,
      role: user.role,
      orgId: user.orgId,
    },
  };
}

module.exports = { register, login };
