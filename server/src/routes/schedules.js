import express from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { firestore } from "../firebase.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  const r = await pool.query(
    `SELECT s.*, u.full_name AS created_by_name
     FROM schedules s
     LEFT JOIN users u ON u.id = s.created_by
     ORDER BY start_time ASC`
  );
  res.json({ schedules: r.rows });
});

router.post("/", async (req, res) => {
  const uid = req.user.uid;
  const u = await pool.query("SELECT role FROM users WHERE id=$1", [uid]);
  const role = u.rows[0]?.role || "USER";
  if (role !== "ADMIN") return res.status(403).json({ error: "Admin only" });

  const schema = z.object({
    title: z.string().min(3),
    startTime: z.string(),
    endTime: z.string(),
    capacity: z.number().int().min(1).max(500)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { title, startTime, endTime, capacity } = parsed.data;

  const r = await pool.query(
    `INSERT INTO schedules (title, start_time, end_time, capacity, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [title, startTime, endTime, capacity, uid]
  );

  if (firestore) {
    const schedule = r.rows[0];
    await firestore.collection("schedules").doc(schedule.id).set({
      title: schedule.title,
      startTime: schedule.start_time,
      endTime: schedule.end_time,
      capacity: schedule.capacity,
      bookedCount: 0,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  }

  res.status(201).json({ schedule: r.rows[0] });
});

export default router;
