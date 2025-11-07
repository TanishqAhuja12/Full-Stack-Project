// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import BackButton from "../components/BackButton";

function AdminDashboard() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [uName, setUName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [dept, setDept] = useState("");
  const [pwd, setPwd] = useState("");
  const [role, setRole] = useState("User");
  const [uidValue, setUidValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);
  const [q, setQ] = useState("");
  const API = "http://localhost:3000";

  const token = localStorage.getItem("token");
  const authHeaders = token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : {};

  const loadUsers = async () => {
    try {
      const res = await fetch(`${API}/users`, { headers: authHeaders });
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
    // greet message
    fetch(`${API}/admin`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({ message: "" }));
        if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
        setMessage(data.message);
      })
      .catch((err) => setError(err.message));

    loadUsers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onAdd = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/users`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ username: uName, password: pwd, role, fullName, email, department: dept, uid: uidValue || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setUName(""); setFullName(""); setEmail(""); setDept(""); setPwd(""); setRole("User"); setUidValue("");
      await loadUsers();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id) => {
    if (!id) return;
    const confirm = window.confirm("Delete this user?");
    if (!confirm) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/users/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Error ${res.status}`);
      }
      await loadUsers();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="card card--glass animate-in" style={{ padding: 24, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <BackButton />
          <h2 className="section-title">Admin Dashboard</h2>
        </div>
        {message && <p style={{ margin: 0, color: "#16a34a" }}>{message}</p>}
        {error && <p style={{ margin: 0, color: "#dc2626" }}>{error}</p>}
      </div>

      <div className="card card--glass animate-in" style={{ padding: 24, marginBottom: 16 }}>
        <h3 className="section-title" style={{ marginBottom: 12 }}>Add User</h3>
        <form onSubmit={onAdd} style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 12,
          alignItems: "center"
        }}>
          <input style={{ width: "100%" }} placeholder="Username" value={uName} onChange={(e) => setUName(e.target.value)} required />
          <input style={{ width: "100%" }} placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <input style={{ width: "100%" }} placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input style={{ width: "100%" }} placeholder="Department" value={dept} onChange={(e) => setDept(e.target.value)} />
          <input style={{ width: "100%" }} placeholder="Password" type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} required />
          <select style={{ width: "100%" }} value={role} onChange={(e) => setRole(e.target.value)}>
            <option>User</option>
            <option>Moderator</option>
            <option>Admin</option>
          </select>
          <input style={{ width: "100%" }} placeholder="UID (optional)" value={uidValue} onChange={(e) => setUidValue(e.target.value)} />
          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
            <button className="btn" type="submit" disabled={busy}>{busy ? "Adding..." : "Add"}</button>
          </div>
        </form>
      </div>

      <div className="card card--glass animate-in" style={{ padding: 24 }}>
        <div className="toolbar">
          <h3 className="section-title">Users</h3>
          <input className="input" placeholder="Search users..." value={q} onChange={(e)=>setQ(e.target.value)} />
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>Username</th>
                <th style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>Full Name</th>
                <th style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>Email</th>
                <th style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>Department</th>
                <th style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>Role</th>
                <th style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>UID</th>
                <th style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users
                .filter(u => {
                  const s = (q || "").toLowerCase();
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
                  <td style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>{u.username}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>{u.fullName}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>{u.email}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>{u.department}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>
                    <span className={`badge badge-${(u.role||'').toLowerCase()}`}>{u.role}</span>
                  </td>
                  <td style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>{u.uid}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid var(--input-border)" }}>
                    <button className="btn btn-outline" onClick={() => onDelete(u.id)} disabled={busy}>Delete</button>
                  </td>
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

export default AdminDashboard;
