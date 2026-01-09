// components/theme-toggle.tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="w-[50px] h-[26px]" />;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="theme-switch flex items-center justify-between px-2"
      aria-label="Toggle Theme"
    >
      <span className="text-[10px] opacity-0 dark:opacity-100 transition-opacity">
        🌙
      </span>
      <span className="text-[10px] opacity-100 dark:opacity-0 transition-opacity">
        ☀️
      </span>
    </button>
  );
}
