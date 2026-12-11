# Design Tokens

Tokens defined in `src/styles/theme.css`. Dark theme only.

## Color Tokens

| Token | CSS Variable | Hex / Value | Description |
|---|---|---|---|
| `canvas` | `--color-canvas` | `#0D1523` | Global page background |
| `surface` | `--color-surface` | `#162235` | Cards, inputs, panels |
| `surface-2` | `--color-surface-2` | `#1B2A42` | Raised/hover surface |
| `line` | `--color-line` | `#35465F` | Borders, strokes, dividers |
| `primary` | `--color-primary` | `#155BCE` | Primary CTAs, active/selected states |
| `primary-hover` | `--color-primary-hover` | `#1A66E0` | Primary hover state |
| `accent` | `--color-accent` | `#6EA0F7` | Eyebrow labels, focus rings, links |
| `fg` | `--color-fg` | `#FFFFFF` | Primary text |
| `fg-muted` | `--color-fg-muted` | `#A3AEC2` | Secondary text |
| `fg-subtle` | `--color-fg-subtle` | `#8A9AB2` | Placeholders, captions (accessible contrast on dark surfaces) |
| `success` | `--color-success` | `#34D399` | Available seats, confirmed checks |
| `warning` | `--color-warning` | `#F5B544` | "Few seats left" warnings |
| `danger` | `--color-danger` | `#EF4444` | Errors, occupied seats, map pins |
| `glow-mid` | `--color-glow-mid` | `#11274D` | Hero gradient stop (73%) |
| `glow-end` | `--color-glow-end` | `#16458C` | Hero gradient stop (100%) |

## Radius & Typography

| Token | CSS Variable | Value | Description |
|---|---|---|---|
| `font-sans` | `--font-sans` | `"Inter Variable", ...` | Self-hosted Inter font |
| `text-sm` | `--text-sm` | `1rem` (16px) | Readable body text and controls |
| `radius-control`| `--radius-control` | `0.5rem` (8px) | Buttons, inputs, standard cards |
| `radius-panel` | `--radius-panel` | `0.75rem` (12px) | Large modal / dialog panels |
