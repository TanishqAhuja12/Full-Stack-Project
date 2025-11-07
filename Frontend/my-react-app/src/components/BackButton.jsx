import React from "react";
import { useNavigate } from "react-router-dom";

export default function BackButton({ to = "/" }) {
  const navigate = useNavigate();

  const handleBack = () => {
    try {
      const idx = window.history?.state && typeof window.history.state.idx === "number" ? window.history.state.idx : null;
      if ((idx !== null && idx > 0) || window.history.length > 1) {
        navigate(-1);
      } else {
        navigate(to);
      }
    } catch {
      navigate(to);
    }
  };

  return (
    <button type="button" className="btn btn-outline" onClick={handleBack} aria-label="Go back">
      ← Back
    </button>
  );
}
