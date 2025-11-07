import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import  jwtDecode  from "jwt-decode"; // ✅ Correct import for jwt-decode v4+
import Login from "./Login";
import AdminDashboard from "./pages/AdminDashboard";
import ModeratorDashboard from "./pages/ModeratorDashboard";
import UserDashboard from "./pages/UserDashboard";
import ThemeToggle from "./components/ThemeToggle";

// ✅ ProtectedRoute Component
function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  if (!token) {
    console.warn("No token found — redirecting to login.");
    return <Navigate to="/" replace />;
  }

  try {
    const decoded = jwtDecode(token);
    console.log("Decoded token:", decoded);

    if (!allowedRoles.includes(decoded.role)) {
      console.warn(`Access denied for role: ${decoded.role}`);
      return <h2 style={{ textAlign: "center", color: "red" }}>🚫 Access Denied</h2>;
    }

    return children; // ✅ Authorized, render the page

  } catch (err) {
    console.error("JWT Decode Error:", err);
    return <Navigate to="/" replace />;
  }
}

// ✅ Main App Component
function App() {
  return (
    <Router>
      <ThemeToggle />
      <Routes>
        {/* Login Page */}
        <Route path="/" element={<Login />} />

        {/* Admin Only */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Moderator + Admin */}
        <Route
          path="/moderator"
          element={
            <ProtectedRoute allowedRoles={["Moderator", "Admin"]}>
              <ModeratorDashboard />
            </ProtectedRoute>
          }
        />

        {/* User + Moderator + Admin */}
        <Route
          path="/user"
          element={
            <ProtectedRoute allowedRoles={["User", "Moderator", "Admin"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
