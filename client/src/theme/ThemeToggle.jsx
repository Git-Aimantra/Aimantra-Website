import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeContext";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Light mode" : "Dark mode"}
    >
      <Sun size={16} strokeWidth={1.8} aria-hidden="true" className="theme-toggle__sun" />
      <Moon size={16} strokeWidth={1.8} aria-hidden="true" className="theme-toggle__moon" />
    </button>
  );
}
