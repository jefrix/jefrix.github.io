import { useEffect, useState } from "react";

export type GrokTheme = {
  kind: "light" | "dark";
  font: { family: string };
  bg: { base: string; elevated: string };
  text: { primary: string; secondary: string; tertiary: string };
  border: { default: string; strong: string };
  radius: { md: number; lg: number; xl: number };
  dataviz: string[];
};

const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';

const LIGHT: GrokTheme = {
  kind: "light",
  font: { family: FONT },
  bg: { base: "#f4f1ea", elevated: "#ffffff" },
  text: { primary: "#1d1d1f", secondary: "#5d5a55", tertiary: "#7a756c" },
  border: { default: "#d6d0c3", strong: "#b8b1a4" },
  radius: { md: 8, lg: 12, xl: 16 },
  dataviz: ["#d9702f", "#6f9a58", "#8aa6cc", "#b5684e", "#e0b23c"],
};

const DARK: GrokTheme = {
  kind: "dark",
  font: { family: FONT },
  bg: { base: "#14161a", elevated: "#1c1f26" },
  text: { primary: "#f2f2f2", secondary: "#c9ccd3", tertiary: "#9aa0aa" },
  border: { default: "#3a3f47", strong: "#565b66" },
  radius: { md: 8, lg: 12, xl: 16 },
  dataviz: ["#d9773a", "#3f6a3c", "#6f8fb8", "#8d4e3c", "#e8c15a"],
};

function readKind(): "light" | "dark" {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useGrokTheme(): GrokTheme {
  const [kind, setKind] = useState<"light" | "dark">(readKind);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setKind(mq.matches ? "dark" : "light");
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const theme = kind === "dark" ? DARK : LIGHT;
    document.documentElement.style.colorScheme = kind;
    document.body.style.background = theme.bg.base;
    document.body.style.color = theme.text.primary;
  }, [kind]);

  return kind === "dark" ? DARK : LIGHT;
}
