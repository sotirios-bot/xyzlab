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

`python3 _src/build.py <slug>` builds one tool. `--chrome` refreshes header and footer on the hand-written pages.

## config.json

`{"category": "BusinessApplication", "params": ["url", "h1"], "og_image": "/assets/img/og-x-{lang}.png", "scripts": ["assets/tools/extra.js"]}`

`params` are the tool's own old query-string names. A script at the top of `<head>` moves them (and any `#v=2` link) into `window.__shared`
and cleans the address bar before any tag runs. Campaign parameters such as `utm_*` stay.

`"data": {"ga4": "channels.json"}` hands a data file to the browser as `XL.t('ga4')`. `"merge": {"channels": ["ga4", "rules"]}` joins its rows with each
language's text by `id`, so a table on the page and the tool use the same data.

## Strings

- Same keys in all six files. The build stops on a missing key, an em dash, a space before a comma, or text left in English.
- Required: `meta` {`title` (max 65), `description` (70 to 165), `name`, `alt`, `crumb`, `features` []}, `faq` [{`q`, `a`}], `js` {} (reaches the browser as `XL.t('key')`).
- The FAQ, its structured data and the meta tags all come from these strings, so they always match.
- `"_same": ["key"]` in en.json lists strings that are meant to be identical in every language.
- Portuguese is Brazilian. German uses "Sie", Spanish "tú", French "vous", Russian "вы".

## page.tpl

(Not `.html`, because GitHub Pages would serve the raw template to visitors.)

`{{key}}` inserts HTML, `{{key|attr}}` escapes for an attribute, `{{#list}}..{{/list}}` repeats (`{{.}}` or the item's keys), `{{^key}}..{{/key}}` shows if empty.
Ready-made: `{{shared_crumb}}` `{{shared_author}}` `{{shared_services}}` `{{shared_more}}` `{{shared_faq}}` `{{links.google}}` (also chatgpt, meta, tiktok, linkedin, utm, qr).

```html
<section class="tool-hero"><div class="container">{{shared_crumb}}<h1>{{h1}}</h1><p>{{intro}}</p></div></section>
<section class="tool-section" aria-label="{{meta.name|attr}}"><div class="tool-wrap">
  <div class="client-bar" hidden></div><div class="draft-bar" hidden></div>
  <div class="mode-tabs" role="tablist" aria-label="{{meta.name|attr}}">
    <button type="button" role="tab" data-v="edit" aria-selected="true">{{core.edit}}</button>
    <button type="button" role="tab" data-v="preview" aria-selected="false" tabindex="-1">{{core.preview}}</button>
  </div>
  <div class="tool-grid"><div class="pane-edit">...</div><div class="pane-preview">...</div></div>
</div></section>
<div class="page-wrap"> tips, spec table, steps, {{shared_author}} {{shared_services}} {{shared_more}} {{shared_faq}} </div>
```

Look (see `tools.css`): `.field` + label, `.hint`, `.hint-row`, `.counter`, `.err`, `.row-2`, `.switch`, `.seg` (radio group or `role=tab` list), `.dropzone`, `.filebar`,
`details.panel` > `summary` + `.panel-body`, `.btn-main` `.btn-alt` `.btn-quiet` `.btn-add` `.icon-btn`, `.actions`, `.preview-note`,
`.content-section`, `.card-grid` > `.tip-card`, `ol.steps`, `.table-scroll` > `table.spec`.
Checks panel: `<details class="panel checks"><summary>{{core.checks}} <span class="checks-sum"></span></summary><ul class="checks-list"></ul></details>`

## core.js (window.XL)

`$ $$ el fill add t debounce say toast track trackOnce` · text: `len isWide counter` · links: `url domain encode decode shared shareLink copy` ·
files: `image video blob free dropzone onPaste save csv script png` · UI: `tabs mode checks focusField draft reset clientView move sortable moveButtons cropper`

- Write user text with `textContent`, `XL.el(..., {text})` or `setAttribute`. Never build HTML from it.
- `html2canvas` ignores `object-fit`. Draw creatives as a `background-image` (cover or contain plus position) so the PNG matches the screen.
- `XL.track` never receives copy, URLs, names or file names.
