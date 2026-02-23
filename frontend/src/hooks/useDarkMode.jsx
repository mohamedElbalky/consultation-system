import { createContext, useContext, useEffect, useState } from "react";

const DarkModeContext = createContext();

// Apply the class synchronously so there's no flash on load
function applyDark(isDark) {
  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

function getInitialDark() {
  try {
    const stored = localStorage.getItem("cm-theme");
    if (stored === "dark")  return true;
    if (stored === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export function DarkModeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const initial = getInitialDark();
    applyDark(initial); // apply immediately, before first paint
    return initial;
  });

  useEffect(() => {
    applyDark(dark);
    try { localStorage.setItem("cm-theme", dark ? "dark" : "light"); } catch {}
  }, [dark]);

  const toggle = () => setDark(d => !d);

  return (
    <DarkModeContext.Provider value={{ dark, toggle }}>
      {children}
    </DarkModeContext.Provider>
  );
}

export function useDarkMode() {
  const ctx = useContext(DarkModeContext);
  if (!ctx) throw new Error("useDarkMode must be used inside DarkModeProvider");
  return ctx;
}