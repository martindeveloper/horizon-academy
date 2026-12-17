"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { ui } from "../i18n/index.ts";

const key = "ak1-theme";
const scheme = "(prefers-color-scheme: dark)";
const modes = {
  system: { label: ui.theme.system, Icon: Monitor, next: "light" },
  light: { label: ui.theme.light, Icon: Sun, next: "dark" },
  dark: { label: ui.theme.dark, Icon: Moon, next: "system" },
} as const;
type Mode = keyof typeof modes;
function modeOf(value: string | null): Mode {
  return value === "dark" || value === "light" ? value : "system";
}
function apply(mode: Mode) {
  document.documentElement.dataset.theme =
    mode === "system" ? (window.matchMedia(scheme).matches ? "dark" : "light") : mode;
}
export default function ThemeSwitch() {
  const [mode, setMode] = useState<Mode>("system");
  useEffect(() => {
    function refresh() {
      try {
        const next = modeOf(localStorage.getItem(key));
        apply(next);
        setMode(next);
      } catch {
        /* Bez úložiště použijeme systém. */
      }
    }
    function sync(e: StorageEvent) {
      if (e.key === key || e.key === null) refresh();
    }
    refresh();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    const system = window.matchMedia(scheme);
    const refresh = () => apply(mode);
    if (mode === "system") system.addEventListener("change", refresh);
    return () => system.removeEventListener("change", refresh);
  }, [mode]);
  const { Icon, label, next } = modes[mode];
  const title = ui.theme.title(label, modes[next].label);
  return (
    <button
      type="button"
      className="theme-switch"
      aria-label={title}
      title={title}
      onClick={() => {
        apply(next);
        setMode(next);
        try {
          localStorage.setItem(key, next);
        } catch {
          /* Volba platí do obnovení stránky. */
        }
      }}
    >
      <Icon key={mode} size={19} aria-hidden="true" />
    </button>
  );
}
