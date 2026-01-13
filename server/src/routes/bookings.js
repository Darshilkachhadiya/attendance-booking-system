import express from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { firestore } from "../firebase.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const schema = z.object({ scheduleId: z.string().uuid() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const userId = req.user.uid;
  const { scheduleId } = parsed.data;

  const capR = await pool.query("SELECT capacity FROM schedules WHERE id=$1", [scheduleId]);
  if (!capR.rows[0]) return res.status(404).json({ error: "Schedule not found" });

  const capacity = capR.rows[0].capacity;

  const countR = await pool.query(
    "SELECT COUNT(*)::int AS cnt FROM bookings WHERE schedule_id=$1 AND status='CONFIRMED'",
    [scheduleId]
  );
  const booked = countR.rows[0].cnt;
  if (booked >= capacity) return res.status(409).json({ error: "Schedule is full" });

  try {
    const r = await pool.query(
      `INSERT INTO bookings (schedule_id, user_id)
       VALUES ($1, $2)
       RETURNING *`,
      [scheduleId, userId]
    );

    if (firestore) {
      await firestore.collection("schedules").doc(scheduleId)
        .collection("attendees").doc(userId)
        .set({ userId, status: "CONFIRMED", createdAt: new Date().toISOString() }, { merge: true });

      await firestore.collection("schedules").doc(scheduleId).set({
        bookedCount: booked + 1,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    }

    res.status(201).json({ booking: r.rows[0] });
  } catch {
    return res.status(409).json({ error: "Already booked" });
  }
});

export default router;
