import express from "express";
import { pool } from "../db.js";
import { protect } from "../middleware/auth.middleware.js";
import allowed from "../middleware/role.middleware.js";

const router = express.Router();

router.get("/profile", protect, allowed("author"), async (req, res) => {
  const result = await pool.query(
    `SELECT id,
            username,
            email,
            role FROM users WHERE id = $1
            `,
    [req.user.id],
  );
  return res.json(result.rows[0]);
});

export default router;
