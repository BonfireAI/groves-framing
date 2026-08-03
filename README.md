# Groves Residential Framing brand

This repository holds the brand source tokens for Groves Residential
Framing and the tests that pin them against a theme compiler's contract.

## What is here

- `brand/ss-tokens.css`: the thirteen colour roles required by the
  compiler, declared as literal hex values in a `:root` scope and a
  `.theme-midnight` scope. Every value in this file is `--ss-*`.
- `brand/colors_and_type.css`: type families, spacing, shadow, radius and
  stroke tokens, twenty-one declarations in `:root`, none of them `--ss-*`.
- `brand/DERIVATION.md`: for every one of the forty-seven required
  declarations, states whether the value is taken directly from a named
  Groves brand token, derived from named tokens by a stated rule, or is an
  engine default with a stated reason. No value in the two CSS files above
  exists without a traceable entry here.
- `tests/`: the rod. Reads the two CSS files above as plain text (no build
  step, no compiler) and checks completeness, literal-hex discipline,
  scope separation, computed contrast, and clean px-to-rem spacing.

## What is not here, and why

This repository does not contain `themes/groves/theme.json` or
`themes/groves/styles/midnight.json`. Those are compiled artifacts,
produced by a theme compiler that lives in a separate repository and reads
`brand/ss-tokens.css` and `brand/colors_and_type.css` as its only input.

That boundary is a property of this product, not a gap in this repository.
The whole point of the two-file brand contract is that every value a theme
consumer sees traces back to one of these declarations or to a rule
recorded in `DERIVATION.md`. A hand-typed copy of a compiled artifact,
however accurate at the moment it was typed, breaks that guarantee the
next time either source file changes. Keeping the compiler and its output
out of this repository is what keeps the brand source the single place
anyone needs to check.

## Running the tests

This project has no dependencies. With Node 22 or later installed:

```
npm test
```

That runs every file under `tests/` with Node's built in test runner and a
TAP reporter. The tests read the committed CSS text directly; nothing in
this repository shells out to, imports, or otherwise depends on the
compiler.
