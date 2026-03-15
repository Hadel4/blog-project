import express from "express";
import { pool } from "../db.js";
import { protect } from "../middleware/auth.middleware.js";
import allowed from "../middleware/role.middleware.js";

const router = express.Router();

router.get("/search", async (req, res) => {
  const q = req.query.q || " ";

  const result = await pool.query(
    "SELECT p.*, u.username AS author_username FROM posts p JOIN tags t ON t.post_id = p.id LEFT JOIN users u ON u.id = p.author_id WHERE t.tag_name ILIKE '%' || $1 || '%' AND p.status= 'published' ORDER BY p.published_at DESC",
    [`%${q}%`],
  );
  res.json(result.rows);
});

router.get("/tags", protect, allowed("admin"), async (req, res) => {
  const result = await pool.query(
    `
    SELECT
      t.id,
      t.post_id,
      t.tag_name,
      t.created_at,
      p.title AS post_title,
      u.username AS author_username
    FROM tags t
    LEFT JOIN posts p ON p.id = t.post_id
    LEFT JOIN users u ON u.id = p.author_id
    ORDER BY t.created_at DESC
    `,
  );

  return res.json(result.rows);
});

router.post("/tags", protect, allowed("author", "admin"), async (req, res) => {
  const { postId, tagName } = req.body;

  if (!postId || !tagName) {
    return res.status(400).json({ message: "postId and tagName are required" });
  }

  if (req.user.role !== "admin") {
    const owns = await pool.query(
      "SELECT id FROM posts WHERE id = $1 AND author_id = $2",
      [postId, req.user.id],
    );
    if (!owns.rows[0])
      return res.status(403).json({ message: "Not your post" });
  }

  const exists = await pool.query(
    "SELECT id FROM tags WHERE post_id = $1 AND tag_name = $2",
    [postId, tagName],
  );
  if (exists.rows[0])
    return res.status(409).json({ message: "Tag already exists" });

  const result = await pool.query(
    `
      INSERT INTO tags (post_id, tag_name, created_at)
      VALUES ($1, $2, NOW())
      RETURNING id, post_id, tag_name, created_at
      `,
    [postId, tagName],
  );

  res.status(201).json(result.rows[0]);
});

router.delete("/", protect, allowed("author", "admin"), async (req, res) => {
  const { postId, tagName } = req.body;

  if (!postId || !tagName) {
    return res.status(400).json({ message: "postId and tagName are required" });
  }
  if (req.user.role !== "admin") {
    const owns = await pool.query(
      "SELECT id FROM posts WHERE id = $1 AND author_id = $2",
      [postId, req.user.id],
    );
    if (!owns.rows[0])
      return res.status(403).json({ message: "Not your post" });
  }
  const result = await pool.query(
    "DELETE FROM tags WHERE post_id = $1 AND tag_name = $2 RETURNING id",
    [postId, tagName],
  );

  if (!result.rows[0])
    return res.status(404).json({ message: "Tag not found" });

  res.json({ message: "Tag removed" });
});

export default router;
