import { defaultTheme } from "./defaults.js";

const fontStack = (name, fallback) => '"' + String(name).replace(/["\\]/g, "") + '", ' + fallback;

// Turns the saved theme into the :root block that drives the whole stylesheet.
export function themeToCss(theme = {}) {
  const t = { ...defaultTheme, ...theme };
  return "html:root{" + [
    "--bg:" + t.bg, "--surface:" + t.surface, "--surface-2:" + t.surface2, "--surface-3:" + t.surface3,
    "--text:" + t.text, "--muted:" + t.muted, "--line:" + t.line,
    "--orange:" + t.accent, "--orange-hover:" + t.accentHover, "--orange-light:" + t.accentLight,
    "--on-accent:" + t.onAccent, "--green:" + t.green,
    "--display:" + fontStack(t.fontDisplay, "sans-serif"),
    "--body:" + fontStack(t.fontBody, "sans-serif"),
    "--mono:" + fontStack(t.fontMono, "monospace"),
    "--max-width:" + t.maxWidth,
  ].join(";") + "}";
}
