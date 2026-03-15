import express from "express";
import { pool } from "../db.js";
import { protect } from "../middleware/auth.middleware.js";
import allowed from "../middleware/role.middleware.js";

const router = express.Router();

router.get("/posts", protect, allowed("author", "admin"), async (req, res) => {
  if (req.user.role === "admin") {
    const result = await pool.query(
      `
      SELECT
        p.id,
        p.title,
        p.text,
        p.image_url,
        p.status,
        p.author_id,
        u.username AS author_username,
        u.email AS author_email,
        p.created_at,
        p.updated_at,
        p.published_at,
        array_agg(t.tag_name) AS tags
      FROM posts p
      LEFT JOIN users u ON u.id = p.author_id
      LEFT JOIN tags t ON t.post_id = p.id
      GROUP BY p.id, u.username, u.email
      ORDER BY p.created_at DESC
      `,
    );

    return res.json(result.rows);
  }

  const result = await pool.query(
    `SELECT id,
            title,
            text,
            image_url,
            status,
            created_at,
            published_at
     FROM posts WHERE author_id = $1
     ORDER BY created_at DESC`,
    [req.user.id],
  );
  return res.json(result.rows);
});

router.get("/posts/:id", protect, allowed("author"), async (req, res) => {
  const postId = Number(req.params.id);
  const result = await pool.query(
    `SELECT id,
            title,
            text,
            image_url,
            status,
            created_at,
            published_at,
            updated_at
     FROM posts WHERE id = $1 AND author_id= $2
     ORDER BY created_at DESC`,
    [postId, req.user.id],
  );

  const post = result.rows[0];
  if (!post) return res.status(404).json("Post not found");

  return res.json(result.rows);
});

router.get("/", async (req, res) => {
  const result = await pool.query(`
      SELECT
        p.id,
        p.author_id,
        u.username AS author_username,
        p.title,
        p.text,
        p.image_url,
        p.status,
        p.published_at,
        p.created_at,
        p.updated_at,
        array_agg(t.tag_name) AS tags
      FROM posts p
      LEFT JOIN tags t ON t.post_id = p.id
      LEFT JOIN users u ON u.id = p.author_id
      WHERE p.status = 'published'
      GROUP BY p.id, u.username
      ORDER BY p.published_at DESC, p.created_at DESC
    `);

  return res.json(result.rows);
});

router.get("/:id", async (req, res) => {
  const postId = Number(req.params.id);

  const result = await pool.query(
    `
      SELECT
        p.id,
        p.author_id,
        u.username AS author_username,
        p.title,
        p.text,
        p.image_url,
        p.status,
        p.published_at,
        p.created_at,
        p.updated_at,
        array_agg(t.tag_name) AS tags
      FROM posts p
      LEFT JOIN tags t ON t.post_id = p.id
      LEFT JOIN users u ON u.id = p.author_id
      WHERE p.id = $1 AND p.status = 'published'
      GROUP BY p.id, u.username
    `,
    [postId],
  );

  const post = result.rows[0];
  if (!post) return res.status(404).json({ message: "Post not found" });

  return res.json(post);
});

router.post("/posts", protect, allowed("author"), async (req, res) => {
  const { title, text, imageUrl } = req.body;

  if (!title || !text) {
    return res.status(400).json("title and text are required!");
  }

  const safeImageUrl =
    typeof imageUrl === "string" && imageUrl.trim() ? imageUrl.trim() : null;

  const result = await pool.query(
    `INSERT INTO posts (author_id, title, text, image_url, status, created_at, updated_at) 
     VALUES ($1, $2, $3, $4, 'draft', NOW(), NOW()) 
     RETURNING id, title, image_url, status, created_at, updated_at`,
    [req.user.id, title, text, safeImageUrl],
  );
  return res.status(201).json(result.rows);
});

router.patch(
  "/posts/:id/publish",
  protect,
  allowed("author", "admin"),
  async (req, res) => {
    const postId = Number(req.params.id);

    const result = await pool.query(
      `
      UPDATE posts
      SET status = 'published', published_at = NOW(), updated_at = NOW()
      WHERE id = $1 AND author_id = $2
      RETURNING id, title, image_url, status, created_at, updated_at, published_at
      `,
      [postId, req.user.id],
    );

    const post = result.rows[0];
    if (!post) return res.status(404).json("Post not found");

    return res.json(post);
  },
);

router.patch(
  "/posts/:id/draft",
  protect,
  allowed("author"),
  async (req, res) => {
    const postId = Number(req.params.id);

    const result = await pool.query(
      `
      UPDATE posts
      SET status = 'draft', published_at = NULL, updated_at = NOW()
      WHERE id = $1 AND author_id = $2
      RETURNING id, title, image_url, status, created_at, updated_at, published_at
      `,
      [postId, req.user.id],
    );

    const post = result.rows[0];
    if (!post) return res.status(404).json("Post not found");

    return res.json(post);
  },
);

router.delete(
  "/posts/:id",
  protect,
  allowed("author", "admin"),
  async (req, res) => {
    const postId = Number(req.params.id);

    await pool.query("DELETE FROM tags WHERE post_id = $1", [postId]);

    const result = await pool.query(
      "DELETE FROM posts WHERE id = $1  RETURNING id",
      [postId],
    );

    if (!result.rows[0]) return res.status(404).json("Post not found");

    return res.json({ message: "Post deleted", postId: result.rows[0].id });
  },
);

export default router;
