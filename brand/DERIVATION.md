# Derivation: Groves Residential Framing brand tokens

This document traces every one of the 47 declarations required by the theme
compiler back to a named Groves brand token, a stated computation, or a
declared engine default. Nothing below is an invented value. Each entry is
one of three kinds:

- **DIRECT**: taken verbatim from a named Groves brand token.
- **DERIVED**: computed or reasoned from named Groves tokens, rule stated.
- **ENGINE DEFAULT**: the brand is silent; the value is a stated platform
  default with a reason, chosen for a square, structural framing identity.

The Groves brand source (authored earlier the same day) declares twenty
tokens: `--display`, `--body`, `--mono`; `--ink-900/700/500/300`; `--paper`,
`--paper-2`, `--paper-3`, `--paper-line`; `--signal`, `--signal-bright`,
`--signal-deep`; `--relation`; `--hot`, `--warn`, `--warn-soft`, `--ok`,
`--ok-soft`. Those twenty are the only source of truth for colour and type.

## `brand/ss-tokens.css` `:root` (13 declarations)

| token | value | kind | rule |
|---|---|---|---|
| `--ss-bg` | `#131110` | DIRECT | Groves `--paper` (near-black ground so lumber glows). |
| `--ss-surface` | `#1B1817` | DIRECT | Groves `--paper-2` (first raised step off the ground). |
| `--ss-surface-2` | `#252120` | DIRECT | Groves `--paper-3` (second raised step, used for code/quote background). |
| `--ss-ink` | `#F4EFE6` | DIRECT | Groves `--ink-900`, documented AAA on `--paper`. |
| `--ss-ink-soft` | `#C7BFB2` | DIRECT | Groves `--ink-700`, documented AAA on `--paper`; used for caption text where full-weight ink would over-emphasise. |
| `--ss-accent` | `#7E2026` | DIRECT | Groves `--signal`: "the surviving equity, modernised." Lands as button background and quote left border. |
| `--ss-accent-ink` | `#F4EFE6` | DERIVED | Reuses `--ink-900` for text sitting on `--ss-accent`. Computed contrast `--ink-900` on `--signal` = **8.64:1**, comfortably AA (and AAA): recomputed with the same relative-luminance formula the rod uses, not quoted from the brand doc. |
| `--ss-accent-2` | `#A92E33` | DIRECT | Groves `--signal-bright`. No style rule consumes this slot yet; chosen because it is the brand's own brighter step of the same hue family as `accent`, honest for a future hover/active state rather than a colour lifted from nowhere. |
| `--ss-accent-3` | `#6C8EB4` | DIRECT | Groves `--relation`: the brand states this hue is for "links, plans, references," which is exactly where `accent-3` lands (link text, pullquote text). |
| `--ss-positive` | `#94A87B` | DIRECT | Groves `--ok`. |
| `--ss-warning` | `#C79A5E` | DIRECT | Groves `--warn` (Douglas-fir mid-tone, explicitly "never hazard-stripe"). |
| `--ss-danger` | `#C6512C` | DIRECT | Groves `--hot`. Chosen over `--signal`/`--signal-deep` because `--hot` sits in the brand's own STATUS group alongside `--warn`/`--ok`, keeping all three semantic-state colours drawn from the same family rather than mixing in the identity-accent hue. |
| `--ss-border` | `#3A3430` | DIRECT | Groves `--paper-line`, the brand's own hairline/border colour. |

## `brand/ss-tokens.css` `.theme-midnight` (13 declarations)

**Judgment call, argued:** the Groves ground (`--paper`) is already
`#131110`, a near-black. The brand supplies exactly one palette; there is no
second, lighter Groves palette to draw a "light" scope from, and inventing
one would mean introducing colours with no named source, which this rung
treats as the single unacceptable outcome. The honest answer is that
`.theme-midnight` is declared **identical to `:root`, token for token**: the
brand is already at its darkest expression, so a deeper "midnight" scope
would either duplicate `:root` or fabricate values with no derivation. Every
row above therefore restates with the same value and the same rule.

## `brand/colors_and_type.css` `:root` (21 declarations)

| token | value | kind | rule |
|---|---|---|---|
| `--display` | `"Oswald", "Archivo Narrow", "Helvetica Neue Condensed", Impact, sans-serif` | DIRECT | Groves `--display`, copied verbatim. |
| `--body` | `"Source Sans 3", "Source Sans Pro", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif` | DIRECT | Groves `--body`, copied verbatim. |
| `--mono` | `"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` | DIRECT | Groves `--mono`, copied verbatim. |
| `--space-1` | `8px` | DERIVED | The 16" o.c. module the brand states: "studs land at 16 inches on center… 8 · 16 · 24 · 32 · 48 · 64 · 96 · 128." That sequence has exactly eight steps, one per `--space-N`, taken in order. |
| `--space-2` | `16px` | DERIVED | Same module, second step. |
| `--space-3` | `24px` | DERIVED | Same module, third step. |
| `--space-4` | `32px` | DERIVED | Same module, fourth step. |
| `--space-5` | `48px` | DERIVED | Same module, fifth step. |
| `--space-6` | `64px` | DERIVED | Same module, sixth step. |
| `--space-7` | `96px` | DERIVED | Same module, seventh step. |
| `--space-8` | `128px` | DERIVED | Same module, eighth and final stated step. |
| `--shadow-sm` | `0 1px 2px rgba(0, 0, 0, 0.4)` | ENGINE DEFAULT | The brand states no shadow system. Chosen as a shallow, low-opacity drop on a near-black ground, where any visible lift has to come from a soft black rather than a lighter grey (grey would read as an invented colour). |
| `--shadow-md` | `0 4px 8px rgba(0, 0, 0, 0.45)` | ENGINE DEFAULT | Same reasoning, next step up; offset and blur scale with `--space-1`/`--space-2` rhythm. |
| `--shadow-lg` | `0 8px 24px rgba(0, 0, 0, 0.5)` | ENGINE DEFAULT | Same reasoning, largest step; offset matches `--space-1`, blur approaches `--space-3`. |
| `--r-sm` | `2px` | ENGINE DEFAULT | The brand declares no radius and is a framing identity: "square and structural." A near-zero radius keeps small elements (chips, inputs) from reading as sharp glass while still committing to squareness over roundness. |
| `--r-md` | `4px` | ENGINE DEFAULT | Same reasoning, one step up for cards/blocks; still visually square at normal viewing size. |
| `--r-lg` | `8px` | ENGINE DEFAULT | Same reasoning, largest non-pill step, for large panels where a hard corner would look unfinished rather than structural. |
| `--r-pill` | `999px` | ENGINE DEFAULT | Standard fully-round value reserved for pill-shaped elements (tags/badges): the one place a framing identity still needs a rounded terminus, kept as the platform's conventional "always round" sentinel rather than a brand-sourced number. |
| `--stroke-hair` | `1px` | ENGINE DEFAULT | The brand declares no line-weight system. `1px` is the thinnest renderable stroke, used for the lightest dividers. |
| `--stroke-soft` | `1.5px` | ENGINE DEFAULT | Mid step between hair and full stroke, for secondary borders that need to read slightly heavier than a hairline. |
| `--stroke` | `2px` | ENGINE DEFAULT | Full-weight stroke for primary borders (buttons, blocks), heavy enough to read as structural on the near-black ground. |

None of the 21 declarations above is spelled `--ss-*`; that prefix is
reserved entirely to `brand/ss-tokens.css`.

## Colour landing summary (from the compiler's documented mapping)

- `accent` on `bg`/`surface` is the button background and the quote left
  border.
- `accent-ink` sits **on** `accent` (button text): verified above at
  8.64:1, which is why `--ink-900` was reused rather than a separate value.
- `accent-3` lands as link text and pullquote text, matching the brand's own
  "links, plans, references" description of `--relation`.
- `accent-2` is currently a palette-only entry; see its row above for why
  `--signal-bright` was chosen rather than left unsourced.
- `positive`, `warning`, `danger` are palette-only entries at this rung.

## Contrast, measured

- `ink` (`#F4EFE6`) on `bg` (`#131110`), both scopes: **~16.4:1**, computed
  here with the same relative-luminance formula the rod uses (not simply
  copied from the brand document's own quoted ~15.9:1, which uses a
  slightly different rounding path but agrees to the same conclusion: well
  past the 4.5:1 AA floor).
- `accent-ink` (`#F4EFE6`) on `accent` (`#7E2026`): **~8.64:1**: recorded
  here for the next rung, which is expected to assert this pairing.
