# Partials

The single source for markup shared by every page. Not deployed.

| File | Goes in |
|---|---|
| `head.html` | Top of `<head>`: charset, viewport, CSS, `main.js`, favicon, font preloads |
| `header.html` | Start of `<body>`: skip link, header, Solutions + Platform mega menus, mobile drawer |
| `footer.html` | End of `<body>`: four link columns, brand row, socials, 18+ note |
| `preview.html` | Dev-only page for checking the partials at every width |

## Page skeleton

```html
<!doctype html>
<html lang="en">
<head>
<!-- partial:head -->
<!-- /partial:head -->
<title>White Label iGaming Platform · Star Gaming Tech</title>
<meta name="description" content="…">
<link rel="canonical" href="https://stargamingtech.com/solutions/white-label.html">
<!-- Open Graph tags … -->
</head>
<body class="page-white-label">
<!-- partial:header -->
<!-- /partial:header -->
<main id="main" class="site-main">
  …
</main>
<!-- partial:footer -->
<!-- /partial:footer -->
</body>
</html>
```

## Syncing

After editing a partial, or after adding a page:

```sh
python tools/sync-partials.py                         # all pages
python tools/sync-partials.py partials/preview.html   # the preview page (skipped by default)
python tools/sync-partials.py --check                 # CI-style check, no writes
```

The script fills the space between the markers, swaps `{{root}}` for `""` or `"../"`,
adds `aria-current="page"` to links to the current page, and highlights the
Solutions / Platform trigger on pages in those folders. Never hand-edit the markup
between markers in a page; it is overwritten on the next sync.

## Placeholders

The only contact channel is email (`info@stargamingtech.com`). To change it,
edit it here, then sync, and update the in-page CTAs, `contact.html` and `demo.html`.
