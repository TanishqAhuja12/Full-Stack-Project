import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import jwtDecode from "jwt-decode";
import "./Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState("");
  const navigate = useNavigate();

  const presets = {
    Admin: { username: "adminUser", password: "admin123" },
    Moderator: { username: "modUser", password: "mod123" },
    User: { username: "normalUser", password: "user123" },
  };
  const applyPreset = (role) => {
    const p = presets[role];
    if (!p) return;
    setUsername(p.username);
    setPassword(p.password);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!loginType) {
      setError("Please select Login type");
      return;
    }

    if (!username || !password) {
      setError("Please fill in both fields");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed");

      // ✅ Save and decode token
      localStorage.setItem("token", data.token);
      let decoded = null;
      try {
        decoded = jwtDecode(data.token);
        console.log("Decoded Token:", decoded);
      } catch (err) {
        console.error('JWT decode failed:', err);
        // proceed without decoded info — token may still be valid server-side
      }

      // ✅ Check selected login type vs actual role BEFORE success alert
      const selected = (loginType || "").toLowerCase();
      const actual = (decoded?.role || "").toLowerCase();
      if (selected && selected !== actual) {
        alert(`Selected "${loginType}" but account role is "${decoded.role}". Please choose the correct Login type.`);
        setError(`Selected ${loginType} but logged-in role is ${decoded.role}.`);
        return;
      }

      // Success alert after validation
      if (decoded) {
        alert(`✅ Logged in as ${decoded.username} (${decoded.role})`);
      }

      // ✅ Role-based navigation
      if (decoded.role === "Admin") navigate("/admin");
      else if (decoded.role === "Moderator") navigate("/moderator");
      else navigate("/user");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container login-card card animate-in">
      <h2 className="login-title" style={{ textAlign: "center", marginBottom: 8 }}>Login</h2>

      <form onSubmit={handleSubmit} className="login-form">
        <div className="field">
          <label htmlFor="loginType">Login type</label>
          <select
            id="loginType"
            value={loginType}
            onChange={(e) => setLoginType(e.target.value)}
          >
            <option value="">Select…</option>
            <option value="User">User</option>
            <option value="Moderator">Moderator</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder={loginType ? "Enter your username" : "Select login type first"}
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={!loginType}
            title={!loginType ? "Select Login type to enable" : ""}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder={loginType ? "••••••••" : "Select login type first"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={!loginType}
            title={!loginType ? "Select Login type to enable" : ""}
          />
        </div>

        {error && <p className="error">{error}</p>}

        <button className="btn btn-plain" type="submit" disabled={loading}>
          {loading ? "Logging in..." : (loginType ? `Logging as ${loginType}` : "Login")}
        </button>
      </form>
    </div>
  );
}

export default Login;
