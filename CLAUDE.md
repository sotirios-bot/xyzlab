# XYZ Lab, project notes

## Standing rules (from Sotirios)

- No em dashes anywhere on the site. Use a comma.
- Page titles use `|` as separator, never a dash, and no dates or years.
- No date on any page: no "Last updated", "checked on" or "compared on", and no date in an example. Only the year in the footer stays, and the example dates inside the supplied pictures of the apps.
- The language switcher lives in the header only, with flag images. Never put one inside a page.
- On a translated page every link goes to the same language where that page exists, and no English text is left.
- Services menu order: Training & Consulting first.
- His title is "Founder & Head of Product Marketing".
- No pop-ups or banners on the site unless he asks for one.
- No "in Singapore" in titles, descriptions or other meta data (decided on 6 December 2026).

## One way to write it (checked on all pages, December 2026)

- Tools in this order everywhere (menu, footer, cards, sitemap, `llms.txt`): Google Ads Downloader, Landing Page Teardown, On-Page SEO Grabber, Promo Email Grabber, UTM Builder, QR Code Generator (`SLUG` in `_src/build.py`). Ad channels in texts about his services: Google, ChatGPT, Meta, LinkedIn, TikTok.
- Main headings (H1) stay as they are unless he says so.
- Employers: WPP, HAVAS (capitals), Omnicom, Facebook (Meta), in this order.
- XYZ Lab Pte. Ltd., 160 Robinson Road, #14-04, Singapore Business Federation Center, Singapore 068914.
- Prices always with USD. A new price goes into the home page cards, the service page and `llms.txt`.
- Headings, labels and lists in sentence case, only product and course names keep capitals. "eCommerce", "mockup", sizes as "1200 × 1200 px".
- Home and service pages: every section heading has one yellow highlight. Tool pages: only the main heading.
- Terms page: section 4 covers the free tools, section 5 the three paid services, section 6 the four paid tools.
- Training: 3 hours for 1 topic ($400 USD), 6 hours for up to 3 topics ($800 USD).
- The number "100+ companies" always goes with the word "trained".
- The Portuguese texts are Brazilian, with the flag of Brazil.
- Every FAQ is one block in the structured data (JSON-LD, no microdata), word for word like the page.
- The year in the footer is set in `_src/build.py`; `main.js` only ever raises it.
- This repository is public. Keep private decisions out of this file, and out of commit messages.

## Design system (redesign, December 2026)

- All colours, shapes and spacing are variables at the top of `style.css`. Use them, never new values.
- Navy only in the header, the footer and the package summary. Other sections alternate white and cream (`.section`, `.section--warm`).
- Never white text on `#08bfad` (2.3:1). That teal is for navy backgrounds only.
- One primary button per section. Text for visitors says "I", not "we".
- Icons come from `assets/icons.svg` (Lucide). No emoji as icons. One exception, his own words: "Spend Smarter. Grow Faster 🚀" on the home page. To add one, put the Lucide file into `_src/icons` and build.
- `Contact` and `Newsletter` must stay in the text of their links and buttons, and WhatsApp, YouTube and Beehiiv must stay plain links: Tag Manager counts those clicks.

## Tool pages are generated

Header, footer and the tool pages come from `_src/` (see `_src/README.md`). Edit there and run `python3 _src/build.py`.
Never edit a generated `index.html`. After a change, check all six languages.

## Paid tools (since December 2026)

- Google Ads Downloader, Landing Page Teardown, On-Page SEO Grabber and Promo Email Grabber are sold. Never call them free. UTM Builder and QR Code Generator stay free.
- All four are desktop apps for Windows and Mac (version 0.4), not Chrome extensions. Make the point how easy they are: "Simply run it and start right away", no installation, no browser extension, no account. "Extension" may only appear to say that it is not one or needs none.
- One payment, no subscription. In his words: "Download once, own forever, free updates".
- Price and shop link of a tool: `shop` in `_src/tools/<slug>/config.json`, and the price also in its line in `llms.txt`. The build stops without them, and without the pictures. The shop is PayPro Global: use its links exactly as it gives them, the number at the end is the product. `--draft` is only for a new tool that is not ready yet: its button leads nowhere, and a missing picture shows as a dashed box. Never publish either.
- The files that are sold never go into this repository or on the website: both are open to everyone. The shop delivers them, as one zip for each app with the three files inside, about 127 MB. The pages say so under the three cards (`one_zip` in `_src/strings/product.json`).
- Pictures of the apps and their reports are real and come with the app package: never redraw or replace them, and keep "Example data" under each one. They go into `assets/img` exactly as supplied, their names and sizes into `config.json`. Example reports for download only if he says yes: into `assets/examples`, and as the fourth part of the picture in `config.json`. The share images (`og-...png`) are text cards and do not show the app.
- These pages exist in English only: do not translate them unless he asks. In the other languages the menu, footer and cards link to the English page. A new language needs its `<lang>.json` for each tool and its part in `_src/strings/product.json`.
- Every app opens with the results from last time, and **Clear results** starts fresh without deleting anything.
- Promo Email Grabber (version 0.4.1) reads Gmail's list only and never an opened email. Promise nothing from inside an email: no call to action, no link, no sender's email address. Its Excel file has three sheets: Emails, Calendar and Senders.
- Cards on these pages: the last row never holds a single card.
- Use only facts about the tools that are confirmed. "Beta" stays on everything that is built but not tested.
- The checkout and thank-you pages of the shop load `/assets/img/logo-112.png` and `/favicon.png`: keep both names. Never write an @ into those two templates, it breaks them.

## Hosting: Vercel (since 29 December 2026)

- A push to `claude/build-marketing-homepage-BWVwx` publishes the site, usually within a minute. GitHub Pages and the branch `gh-pages` are no longer used.
- `vercel.json`: every address ends with a slash, and how long browsers keep files. A changed picture gets a new file name, otherwise visitors see the old one for up to an hour.
- `.vercelignore`: files that stay off the site. Add every new internal file or folder there.
- `www.xyzlab.com` forwards to `xyzlab.com`, set in Vercel under Domains. Keep forwards between own domains there, not in `vercel.json`: two opposite ones send visitors in circles. Only the technical address `xyzlab.vercel.app` is forwarded in `vercel.json`.

## Forwarding

The old address of the Promo Email Grabber forwards to the new one (`vercel.json`). Keep it.

`/utm-builder` (folder and `.html`) forwards to `/campaign-utm-builder/`. Check on 10 January 2027 in Search Console whether anyone still uses it, then remove it.
