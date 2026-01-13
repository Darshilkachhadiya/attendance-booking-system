import express from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/sync-user", requireAuth, async (req, res) => {
  const bodySchema = z.object({
    fullName: z.string().min(2).max(80).optional(),
    role: z.enum(["USER", "ADMIN"]).optional()
  });

  const body = bodySchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: body.error.flatten() });

  const uid = req.user.uid;
  const email = req.user.email || "";
  const fullName = body.data.fullName || "User";
  const role = body.data.role || "USER";

  const q = `
    INSERT INTO users (id, email, full_name, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email)
    DO UPDATE SET full_name = EXCLUDED.full_name
    RETURNING id, email, full_name, role;
  `;
  const r = await pool.query(q, [uid, email, fullName, role]);
  res.json({ user: r.rows[0] });
});

export default router;
