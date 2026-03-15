import express from "express";
import { pool } from "../db.js";
import { protect } from "../middleware/auth.middleware.js";
import allowed from "../middleware/role.middleware.js";

const router = express.Router();

router.get("/profile", protect, allowed("admin"), async (req, res) => {
  const result = await pool.query(
    `SELECT id,
            username,
            email,
            role
     FROM users WHERE id = $1
    `,
    [req.user.id],
  );

  return res.json(result.rows[0]);
});

router.get("/users", protect, allowed("admin"), async (req, res) => {
  const result = await pool.query(
    "SELECT u.id, u.username, u.email, u.role, last_seen, COUNT(DISTINCT p.id) AS posts_count, COUNT(DISTINCT t.id) AS tags_count FROM users u LEFT JOIN posts p ON p.author_id = u.id LEFT JOIN tags t ON t.post_id = p.id GROUP BY u.id ORDER BY u.role, u.username",
  );

  const authors = result.rows
    .filter((p) => p.role === "author")
    .map((p) => ({
      id: p.id,
      username: p.username,
      email: p.email,
      posts_count: p.posts_count,
      tags_count: p.tags_count,
      last_seen: p.last_seen ? new Date(p.last_seen).toLocaleString() : "Never",
    }));

  const readers = result.rows
    .filter((p) => p.role === "reader")
    .map((p) => ({
      id: p.id,
      username: p.username,
      email: p.email,
      posts_count: p.posts_count,
      tags_count: p.tags_count,
      last_seen: p.last_seen ? new Date(p.last_seen).toLocaleString() : "Never",
    }));

  return res.json({
    authors,
    readers,
  });
});

router.delete("/users/:id", protect, allowed("admin"), async (req, res) => {
  const userId = Number(req.params.id);

  const result = await pool.query(
    "DELETE FROM users WHERE id = $1 RETURNING id",
    [userId],
  );

  if (result.rows.length === 0) {
    return res.status(404).json("User not found");
  }

  res.json({ message: "User deleted", userId: result.rows[0].id });
});

export default router;
