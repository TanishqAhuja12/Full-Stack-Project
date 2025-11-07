import React, { useEffect, useState } from "react";
import BackButton from "../components/BackButton";

export default function ModeratorDashboard() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);
  const [query, setQuery] = useState("");
  const API = "http://localhost:3000";

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const loadUsers = async () => {
    try {
      const res = await fetch(`${API}/users`, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setUsers(data.users || []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    if (!token) {
      setError("Not authenticated");
      return;
    }

    fetch(`${API}/moderator`, { headers })
      .then(async (res) => {
        const data = await res.json().catch(() => ({ message: "" }));
        if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
        setMessage(data.message);
      })
      .catch((err) => setError(err.message));

    loadUsers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <div className="card card--glass animate-in" style={{ padding: 24, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <BackButton />
          <h2 className="section-title">Moderator Dashboard</h2>
        </div>
        {message && <p style={{ margin: 0, color: "#16a34a" }}>{message}</p>}
        {error && <p style={{ margin: 0, color: "#dc2626" }}>{error}</p>}
      </div>

      <div className="card card--glass animate-in" style={{ padding: 24 }}>
        <div className="toolbar">
          <h3 className="section-title">All Users</h3>
          <input className="input" placeholder="Search users..." value={query || ''} onChange={(e)=>setQuery(e.target.value)} />
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>UID</th>
              </tr>
            </thead>
            <tbody>
              {(users || [])
                .filter(u => {
                  const s = (query || "").toLowerCase();
                  if (!s) return true;
                  const hay = [u.username, u.fullName, u.email, u.department, u.uid].map(v => (v||"").toLowerCase());
                  return hay.some(h => h.includes(s));
                })
                .map((u, idx) => (
                <tr
                  key={u.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => { e.preventDefault(); if (overIndex !== idx) setOverIndex(idx); }}
                  onDrop={(e) => { e.preventDefault(); if (dragIndex === null || dragIndex === idx) return; const arr = [...users]; const [m] = arr.splice(dragIndex, 1); arr.splice(idx, 0, m); setUsers(arr); setDragIndex(null); setOverIndex(null); }}
                  onDragEnd={() => { setDragIndex(null); setOverIndex(null); }}
                  className={`draggable-row${dragIndex===idx ? ' dragging' : ''}${overIndex===idx ? ' drag-over' : ''}`}
                >
                  <td>{u.username}</td>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.department}</td>
                  <td><span className={`badge badge-${(u.role||'').toLowerCase()}`}>{u.role}</span></td>
                  <td>{u.uid}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: 8, color: "var(--muted)" }}>No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
