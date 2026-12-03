# Vendored libraries

Self-hosted copies of third-party browser builds. Nothing here loads from a CDN at
runtime (CLAUDE.md §1, §5). Don't edit these files by hand: to upgrade, download the
new pinned version over the old file and update the table below.

| File | Package | Version | Source | SHA-256 |
|---|---|---|---|---|
| `gsap.min.js` | gsap | 3.15.1 | `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js` | `3d1bea374ab1b703cc5c4105358eec63c4465efdc573931dc116e34a0a190c1b` |
| `ScrollTrigger.min.js` | gsap | 3.15.1 | `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js` | `b5bb360661f478f0ff6ffa11500d8ce5e2b6aaf6f7288237cdca3aac9548035a` |
| `SplitText.min.js` | gsap | 3.15.1 | `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js` | `7b299a6b26b36fd5ce1c0712f31d6d25f98f9a9860778c2d3a78ce8f880f2edf` |
| `DrawSVGPlugin.min.js` | gsap | 3.15.1 | `https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/DrawSVGPlugin.min.js` | `e950c5fb54281dcc8b17212b6e5d2b1dc225c1f7e214192a804ca83a8a8ef2e6` |
| `lenis.min.js` | lenis | 1.3.30 | `https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js` | `757d08064852aba68727c35e04841d306fa912c47da24c59258141d85852800e` |
| `lenis.css` | lenis | 1.3.30 | `https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.css` | `2f668ae84a668327f246faf8a770383a2bf69196d214290fbc4d5548910606c5` |

## Globals

All files are plain `<script>` builds (no modules, no bundler):

- `gsap.min.js` defines `window.gsap`. Load it first.
- `ScrollTrigger`, `SplitText`, `DrawSVGPlugin` define globals of the same name;
  register them with `gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin)`.
- `lenis.min.js` defines `window.Lenis`. `lenis.css` holds the small set of rules Lenis
  expects on `html.lenis`.

## Licences

- **GSAP** and its plugins (including SplitText and DrawSVG) are free to use under the
  GSAP Standard "No Charge" licence: <https://gsap.com/standard-license>.
- **Lenis** is MIT-licensed: <https://github.com/darkroomengineering/lenis>.

`lenis.min.js` ends with a `sourceMappingURL` comment; the `.map` file isn't vendored, so
browser devtools may log a harmless 404 for it.

Loaded on every page by `partials/head.html` (deferred, in the order above) and driven by `assets/js/motion.js`. `lenis.css` is not linked: its rules are copied into `assets/css/base.css`.
