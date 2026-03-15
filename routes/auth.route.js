import express from "express";
import { pool } from "../db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const router = express.Router();

router.post("/register", async (req, res) => {
  const { email, username, password, role } = req.body;

  if (!email || !username || !password) {
    return res.status(400).json("All fields are required");
  }

  const hashed = await bcrypt.hash(password, 10);

  const normalizedRole =
    typeof role === "string" ? role.trim().toLowerCase() : "";
  const safeRole = normalizedRole === "author" ? "author" : "reader";

  const result = await pool.query(
    "INSERT INTO users (email, username, password, role) VALUES ($1, $2, $3, $4) RETURNING id, email, username, role",
    [email, username, hashed, safeRole],
  );

  const user = result.rows[0];

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "10d",
  });

  res.status(201).json({
    token,
    user,
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const result = await pool.query(
    "SELECT id, email, password, role FROM users WHERE email=$1",
    [email],
  );

  const user = result.rows[0];

  if (!user) return res.status(401).json("Invalid email or password");

  const match = await bcrypt.compare(password, user.password);

  if (!match) return res.status(401).json("Wrong password");

  await pool.query("UPDATE users SET last_seen = NOW() WHERE id = $1", [
    user.id,
  ]);

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "10d",
  });

  res.json({
    token,
    user: { id: user.id, email: user.email, role: user.role },
  });
});

export default router;
