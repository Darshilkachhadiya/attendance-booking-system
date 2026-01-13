import { useEffect, useState } from "react";
import { auth, googleProvider } from "./firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { syncUser, getSchedules } from "./api";

export default function App() {
  const [user, setUser] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setMsg("");
      if (u) {
        const r = await syncUser(u.displayName || "User");
        if (r?.error) setMsg("Backend sync failed: " + r.error);

        const s = await getSchedules();
        if (s?.error) setMsg("Schedules load failed: " + s.error);
        setSchedules(s.schedules || []);
      } else {
        setSchedules([]);
      }
    });
  }, []);

  async function login() {
    await signInWithPopup(auth, googleProvider);
  }

  async function logout() {
    await signOut(auth);
  }

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", fontFamily: "system-ui" }}>
      <h1>Attendance & Booking System</h1>

      {!user ? (
        <button onClick={login} style={{ padding: 10, cursor: "pointer" }}>
          Sign in with Google
        </button>
      ) : (
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div>
            Logged in as <b>{user.email}</b>
          </div>
          <button onClick={logout} style={{ padding: 10, cursor: "pointer" }}>
            Logout
          </button>
        </div>
      )}

      {msg && <p style={{ marginTop: 12 }}>{msg}</p>}

      {user && (
        <>
          <h2 style={{ marginTop: 24 }}>Schedules (from PostgreSQL via API)</h2>
          {schedules.length === 0 ? (
            <p>No schedules yet (Admin can create them).</p>
          ) : (
            <ul>
              {schedules.map((s) => (
                <li key={s.id}>
                  <b>{s.title}</b> — {new Date(s.start_time).toLocaleString()}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
