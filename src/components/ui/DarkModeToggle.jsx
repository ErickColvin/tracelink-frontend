import { useEffect, useState } from "react";

export default function DarkModeToggle() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  return (
    <button
      className="text-sm px-3 py-2 rounded-lg hover:bg-muted"
      onClick={() => setDark((v) => !v)}
      aria-label="Toggle theme"
    >
      {dark ? "☾ Oscuro" : "☀ Claro"}
    </button>
  );
}
