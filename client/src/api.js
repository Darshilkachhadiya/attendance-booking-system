import { auth } from "./firebase";

const API = "http://localhost:4000";

async function authHeader() {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken(true);
  return { Authorization: `Bearer ${token}` };
}

export async function syncUser(fullName) {
  const res = await fetch(`${API}/auth/sync-user`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeader()) },
    body: JSON.stringify({ fullName })
  });
  return res.json();
}

export async function getSchedules() {
  const res = await fetch(`${API}/schedules`, { headers: await authHeader() });
  return res.json();
}
