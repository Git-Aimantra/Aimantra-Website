import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";

const KEY = "am-theme";
const ThemeContext = createContext(null);

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const synced = useRef(false);

  useLayoutEffect(() => {
    if (!synced.current) {
      synced.current = true;
      const saved = currentTheme();
      if (saved !== theme) {
        setTheme(saved);
        return undefined;
      }
    }
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#08101A" : "#F6F7F9");
    const frame = requestAnimationFrame(() => {
      document.documentElement.classList.add("am-theme-ready");
    });
    return () => cancelAnimationFrame(frame);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {
        /* private mode */
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
