import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/bookings", async (req, res) => {
  const userId = req.user.uid;
  const r = await pool.query(
    `SELECT b.*, s.title, s.start_time, s.end_time
     FROM bookings b
     JOIN schedules s ON s.id = b.schedule_id
     WHERE b.user_id=$1
     ORDER BY s.start_time ASC`,
    [userId]
  );
  res.json({ bookings: r.rows });
});

export default router;
