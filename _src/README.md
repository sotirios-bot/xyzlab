# How the tool pages are built

`python3 _src/build.py` writes static HTML. Never edit a generated `index.html`.

| What | Where |
|---|---|
| Header, footer, WhatsApp button, author, services, tool cards | `_src/build.py`, text in `_src/strings/site.json` |
| Icons | one Lucide file per icon in `_src/icons`, built into `assets/icons.svg`. `icon('name')` in `build.py`, `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#name"/></svg>` in a page |
| Colours, shapes, page parts | `style.css` |
| `sitemap.xml` | written by every build, in menu order. `_src/lastmod.json` remembers the words of each page, so a date changes only when the text changes |
| `llms.txt` | by hand: check it when a page, a price or a tool changes |
| Buttons and messages every tool shares | `_src/strings/core.json` (reach them as `{{core.x}}` in a page, `XL.t('x')` in JS) |
| One tool | `_src/tools/<slug>/`: `config.json`, `page.tpl`, `en.json` `de.json` `es.json` `fr.json` `pt.json` `ru.json` |
| Browser code | `assets/tools/core.js` (shared), `assets/tools/<slug>.js`, look: `assets/tools/tools.css`, optional `assets/tools/<slug>.css` |

`python3 _src/build.py <slug>` builds one tool. `--chrome` refreshes header and footer on the hand-written pages. `--draft` also builds paid tools that still miss their shop link, price or pictures. With `--no-pictures` as well, a missing picture leaves no dashed box. The build lists what is missing.

## config.json

`{"category": "BusinessApplication", "params": ["url", "h1"], "og_image": "/assets/img/og-x-{lang}.png", "scripts": ["assets/tools/extra.js"]}`

`params` are the tool's own old query-string names. A script at the top of `<head>` moves them (and any `#v=2` link) into `window.__shared`
and cleans the address bar before any tag runs. Campaign parameters such as `utm_*` stay.

`"data": {"ga4": "channels.json"}` hands a data file to the browser as `XL.t('ga4')`. Its rules follow Google's default channel group page and its list of known sites, last compared on 23 December 2026: that date belongs here, never on the page. `"merge": {"channels": ["ga4", "rules"]}` joins its rows with each
language's text by `id`, so a table on the page and the tool use the same data.

A paid tool has no `page.tpl`. It shares `_src/tools/product.tpl`, `assets/tools/product.css` and `product.js`:
`{"template": "product.tpl", "version": "0.4.0", "systems": "Windows 10, macOS 12 or newer", "needs": "Chrome or Edge", "shop": {"price": "19.99", "link": "https://..."}, "file": "PromoEmailGrabber",
"app": ["app-email.png", 1060, 1590], "reports": [["report.png", 2826, 1106, "example.xlsx"]], "more": {"app": [...], "reports": [...]}, "styles": [...], "scripts": [...]}`.
`app` and `reports` are pictures in `assets/img` with their size in pixels. Each file has a clear margin for its own shadow, which `product.css` lets hang out of the column: 90 px left and right, 70 px above and 120 px below a window, 80, 60 and 110 px around a report. A fourth part is an Excel file in `assets/examples` that can be downloaded under the picture. `file` is the first part of the names of the sold zip files.
`more` belongs to a second way to use the app (Compare pages, Several pages): its texts are under `more` in `en.json`, with a section of its own after "What you get in Excel".
What all paid tools say in the same words (offer, buttons, first start, privacy, the last question) is in `_src/strings/product.json`.

## Strings

- A tool has a page in every language it has a text file for. Links from the other languages go to the English page.
- Same keys in all files. The build stops on a missing key, an em dash, a space before a comma, or text left in English.
- Required: `meta` {`title` (max 65), `description` (70 to 165), `name`, `alt`, `crumb`, `features` []}, `faq` [{`q`, `a`}], `js` {} (reaches the browser as `XL.t('key')`).
- The FAQ, its structured data and the meta tags all come from these strings, so they always match.
- `"_same": ["key"]` in en.json lists strings that are meant to be identical in every language.
- Portuguese is Brazilian. German uses "Sie", Spanish "tú", French "vous", Russian "вы".

## page.tpl

(The folder `_src` stays off the site, see `.vercelignore`.)

`{{key}}` inserts HTML, `{{key|attr}}` escapes for an attribute, `{{#list}}..{{/list}}` repeats (`{{.}}` or the item's keys), `{{^key}}..{{/key}}` shows if empty.
Ready-made: `{{shared_crumb}}` `{{shared_author}}` `{{shared_services}}` `{{shared_more}}` `{{shared_faq}}` `{{links.utm}}` `{{links.qr}}`.

```html
<section class="tool-hero"><div class="container">{{shared_crumb}}<h1>{{h1}}</h1><p>{{intro}}</p></div></section>
<section class="tool-section" aria-label="{{meta.name|attr}}"><div class="tool-wrap">
  <form class="tool-grid">...</form>
</div></section>
<div class="page-wrap"> tips, spec table, steps, {{shared_author}} {{shared_services}} {{shared_more}} {{shared_faq}} </div>
```

Look (see `tools.css`): `.field` + label, `.hint`, `.err`, `.row-2`, `.switch`, `.seg` (radio group), `.dropzone`, `.filebar`,
`details.panel` > `summary` + `.panel-body`, `.btn-main` `.btn-alt` `.btn-quiet`, `.actions`, `.preview-note`,
`.content-section`, `.card-grid` > `.tip-card`, `ol.steps`, `.table-scroll` > `table.spec`.

## core.js (window.XL)

`$ $$ el fill add t debounce say toast track trackOnce` · links: `url domain encode decode shared shareLink copy` ·
files: `image blob free dropzone save csv script` · UI: `focusField reset`

- Write user text with `textContent`, `XL.el(..., {text})` or `setAttribute`. Never build HTML from it.
- `XL.track` never receives copy, URLs, names or file names.
