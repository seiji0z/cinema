/**
 * Resolves Three.js scene palette colors from CSS custom properties in theme.css.
 * Falls back cleanly if called outside a browser.
 */

const TOKEN_FALLBACKS = {
  "--color-canvas": "#0d1523",
  "--color-surface": "#162235",
  "--color-surface-2": "#1b2a42",
  "--color-line": "#35465f",
  "--color-primary": "#155bce",
  "--color-primary-hover": "#1a66e0",
  "--color-accent": "#6ea0f7",
  "--color-fg": "#ffffff",
  "--color-fg-muted": "#a3aec2",
  "--color-fg-subtle": "#6b7a93",
  "--color-warning": "#f5b544",
};

function readCssToken(varName) {
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const val = getComputedStyle(document.documentElement)
      .getPropertyValue(varName)
      .trim();
    if (val) return val;
  }
  return TOKEN_FALLBACKS[varName];
}

export function getScenePalette() {
  return {
    canvas: readCssToken("--color-canvas"),
    surface: readCssToken("--color-surface"),
    surface2: readCssToken("--color-surface-2"),
    line: readCssToken("--color-line"),
    primary: readCssToken("--color-primary"),
    primaryHover: readCssToken("--color-primary-hover"),
    accent: readCssToken("--color-accent"),
    fg: readCssToken("--color-fg"),
    fgMuted: readCssToken("--color-fg-muted"),
    fgSubtle: readCssToken("--color-fg-subtle"),
    warning: readCssToken("--color-warning"),
  };
}
