import React, { useEffect, useState } from "react";

const getInitialTheme = () => {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
};

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const onToggle = (e) => setTheme(e.target.checked ? "dark" : "light");

  return (
    <div className="theme-toggle" title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
      <input
        aria-label="Toggle dark mode"
        className="theme-switch"
        type="checkbox"
        onChange={onToggle}
        checked={theme === "dark"}
      />
    </div>
  );
}
