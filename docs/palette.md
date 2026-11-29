# From tokens to editor colours

Every theme in this repository comes from one function, `buildPalette()` in
[`generator/palette.mjs`](../generator/palette.mjs). It takes the 16 colour tokens of one mode
(the Lumen token schema, [`src/core.ts`](../src/core.ts), shared with the other Lumen themes) and
returns the palette that every target in [`generator/targets/`](../generator/targets/) reads.

## Surfaces

| Palette | Token | Used for |
|---|---|---|
| `bg` | `surface` | editor, terminal |
| `bgAlt` | `surfaceSunken` | side bars, panels, tab strip |
| `bgChrome` | `canvas` | title bar, status bar |
| `bgRaised` | `surfaceRaised` | popups, menus, completion |
| `border` | `border` | borders, separators |
| `selection` | `accent` mixed into `bg` (30 % dark, 20 % light) | selection |
| `lineHighlight` | `text` mixed into `bg` (5 % / 4 %) | current line |

## Syntax

| Role | Source |
|---|---|
| strings | `success` |
| numbers, constants, escapes | `warning` |
| errors | `danger` |
| functions, headings, links | `accentText` (moved to a free hue if the accent shares a hue with strings, numbers or errors) |
| keywords, tags | the free hue furthest from the hues above, searched in 15° steps from accent + 60° |
| types, attributes, decorators | the next free hue, searched from accent − 45° |
| properties, parameters, namespaces, operators | `text` tinted towards types, numbers or keywords |
| punctuation | `textMuted` |
| comments | `textMuted` mixed 72 % into `bg` |

Made-up hues take the accent's OKLCH lightness (kept between 0.72 and 0.80 in dark themes,
0.42 and 0.52 in light ones) and its chroma (at least 0.12).

## Contrast

After the mapping every colour is **fitted**: its OKLCH lightness moves away from the background
(hue kept) until it reaches the minimum against both the editor background and the current-line
highlight:

- 4.5:1 for every syntax role, the text, and the ANSI colours;
- 3:1 for comments, line numbers and the dim ANSI grey (bright black in dark themes, white in
  light themes).

ANSI black in dark themes and bright white in light themes are background-like by convention and
exempt. `node scripts/build.mjs --report` prints the closest ratio of each variant;
[`dist/palette/`](../dist/palette/) lists every measured pair. The tests check the same rules
again with an independent implementation and with 150 random token sets.

## ANSI colours

Red, green and yellow are `danger`, `success` and `warning`. Blue, magenta and cyan reuse the
closest token within 30° of the ANSI hue (accent, secondary accent, info, focus, keyword or type
colour), or are made at that hue. Bright colours are 0.07 lighter in OKLCH, then fitted again.
