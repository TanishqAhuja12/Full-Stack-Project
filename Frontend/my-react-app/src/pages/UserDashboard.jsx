import React, { useEffect, useState } from "react";
import BackButton from "../components/BackButton";

export default function UserDashboard() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [me, setMe] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", department: "" });
  const API = "http://localhost:3000";

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Not authenticated");
      return;
    }

    // authorization check
    fetch(`${API}/user`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({ message: "" }));
        if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
        setMessage(data.message);
      })
      .catch((err) => setError(err.message));

    // fetch my profile
    fetch(`${API}/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
        setMe(data);
        setForm({ fullName: data.fullName || "", email: data.email || "", department: data.department || "" });
      })
      .catch((err) => console.error(err));
  }, []);

  const onEdit = () => {
    if (me) setForm({ fullName: me.fullName || "", email: me.email || "", department: me.department || "" });
    setEditing(true);
  };

  const onCancel = () => {
    setEditing(false);
    if (me) setForm({ fullName: me.fullName || "", email: me.email || "", department: me.department || "" });
  };

  const onSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
      setMe(data);
      setEditing(false);
      setMessage("Profile updated");
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="page">
      <div className="card animate-in" style={{ padding: 24, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <BackButton />
          <h2 style={{ margin: 0 }}>User Dashboard</h2>
        </div>
        {message && <p style={{ margin: 0, color: "#16a34a" }}>{message}</p>}
        {error && <p style={{ margin: 0, color: "#dc2626" }}>{error}</p>}
      </div>

      {me && (
        <div className="card animate-in" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
            <h3 style={{ marginTop: 0, marginBottom: 0 }}>My Profile</h3>
            {!editing ? (
              <button className="btn btn-outline" onClick={onEdit}>Edit</button>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn" onClick={onSave}>Save</button>
                <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
              </div>
            )}
          </div>

          {!editing ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              <div><strong>Username:</strong> {me.username}</div>
              <div><strong>Role:</strong> {me.role}</div>
              <div><strong>Full name:</strong> {me.fullName || "—"}</div>
              <div><strong>Email:</strong> {me.email || "—"}</div>
              <div><strong>Department:</strong> {me.department || "—"}</div>
              <div><strong>UID:</strong> {me.uid || "—"}</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              <div className="field">
                <label>Full name</label>
                <input value={form.fullName} onChange={(e)=>setForm({...form, fullName: e.target.value})} />
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e)=>setForm({...form, email: e.target.value})} />
              </div>
              <div className="field">
                <label>Department</label>
                <input value={form.department} onChange={(e)=>setForm({...form, department: e.target.value})} />
              </div>
              <div className="field">
                <label>UID</label>
                <input value={me.uid || ''} disabled />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
