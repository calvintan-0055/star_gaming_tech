# Fonts (self-hosted, no CDN)

`assets/css/tokens.css` loads these variable woff2 files from this folder. All are
Latin subsets from [Fontsource](https://fontsource.org) `@fontsource-variable/*` v5.3.0,
licensed under the SIL Open Font License 1.1.

| File | Family | Weights | Use | Preloaded |
|---|---|---|---|---|
| `sora-variable.woff2` | Sora | 100–800 | Display: headings, logo, nav titles (`--font-display`) | Yes |
| `ibm-plex-sans-variable.woff2` | IBM Plex Sans | 100–700 | Body text and UI (`--font-body`) | Yes |
| `ibm-plex-sans-variable-italic.woff2` | IBM Plex Sans Italic | 100–700 | Body italics | No |
| `jetbrains-mono-variable.woff2` | JetBrains Mono | 100–800 | Eyebrows, section labels, stats, `dash-mock` (`--font-mono`) | Yes |

Each file is 33–50 KB. Every HTML `<head>` (and `partials/head.html`) preloads the
three upright files; keep those `<link rel="preload">` tags in sync with this table.

## Updating

Fetch at build time only; pages never link to a CDN. Pin the version:

```sh
U=https://unpkg.com/@fontsource-variable
curl -fL -o sora-variable.woff2                "$U/sora@5.3.0/files/sora-latin-wght-normal.woff2"
curl -fL -o ibm-plex-sans-variable.woff2        "$U/ibm-plex-sans@5.3.0/files/ibm-plex-sans-latin-wght-normal.woff2"
curl -fL -o ibm-plex-sans-variable-italic.woff2 "$U/ibm-plex-sans@5.3.0/files/ibm-plex-sans-latin-wght-italic.woff2"
curl -fL -o jetbrains-mono-variable.woff2       "$U/jetbrains-mono@5.3.0/files/jetbrains-mono-latin-wght-normal.woff2"
```

The Latin subset covers U+0000–00FF, general punctuation (U+2000–206F), €, ™, − and
a few others. Glyphs outside it (for example Σ in the pricing formula) fall back to the
system font for that character only.
