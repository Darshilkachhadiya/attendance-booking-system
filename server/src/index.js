import "dotenv/config";
import express from "express";
import cors from "cors";
import { requireAuth } from "./middleware/auth.js";

import authRoutes from "./routes/auth.js";
import scheduleRoutes from "./routes/schedules.js";
import bookingRoutes from "./routes/bookings.js";
import attendanceRoutes from "./routes/attendance.js";
import meRoutes from "./routes/me.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/schedules", requireAuth, scheduleRoutes);
app.use("/bookings", requireAuth, bookingRoutes);
app.use("/attendance", requireAuth, attendanceRoutes);
app.use("/me", requireAuth, meRoutes);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`✅ Server running on http://localhost:${port}`));
