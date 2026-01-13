import express from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { firestore } from "../firebase.js";

const router = express.Router();

router.post("/check-in", async (req, res) => {
  const schema = z.object({ scheduleId: z.string().uuid() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const userId = req.user.uid;
  const { scheduleId } = parsed.data;

  const b = await pool.query(
    "SELECT 1 FROM bookings WHERE schedule_id=$1 AND user_id=$2 AND status='CONFIRMED'",
    [scheduleId, userId]
  );
  if (!b.rows[0]) return res.status(403).json({ error: "No booking found" });

  const r = await pool.query(
    `INSERT INTO attendance (schedule_id, user_id, checked_in_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (schedule_id, user_id)
     DO UPDATE SET checked_in_at = NOW()
     RETURNING *`,
    [scheduleId, userId]
  );

  if (firestore) {
    await firestore.collection("schedules").doc(scheduleId)
      .collection("attendees").doc(userId)
      .set({ checkedInAt: new Date().toISOString() }, { merge: true });
  }

  res.json({ attendance: r.rows[0] });
});

export default router;
