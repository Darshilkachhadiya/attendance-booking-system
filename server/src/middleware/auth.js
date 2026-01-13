import { admin } from "../firebase.js";

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) return res.status(401).json({ error: "Missing Bearer token" });
    if (!admin.apps.length) return res.status(500).json({ error: "Firebase Admin not initialized" });

    const decoded = await admin.auth().verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email || "" };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid/expired token" });
  }
}
