#!/usr/bin/env python3
"""Builds the static tool pages: one template per tool, one string file per language.

  python3 _src/build.py               build every tool, refresh header/footer everywhere
  python3 _src/build.py qr-code-generator   build only the named tools
  python3 _src/build.py --chrome      only refresh header/footer/buttons on the hand-written pages

Edit the files in _src, never the generated index.html files. No dependencies.
"""
import datetime, hashlib, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '_src')
SITE = 'https://xyzlab.com'
LANGS = ['en', 'de', 'es', 'fr', 'pt', 'ru']
HAND_WRITTEN = ['index.html', 'ppc-campaign-management/index.html', 'seo-aeo-management/index.html',
                'performance-marketing-training/index.html', 'terms/index.html', '404.html']
# This order is used everywhere: menu, footer, tool cards, sitemap. Sotirios set it in the TikTok brief.
SLUG = {'google': 'google-ads-preview', 'chatgpt': 'chatgpt-ads-preview', 'meta': 'meta-ads-preview',
        'tiktok': 'tiktok-ads-preview', 'linkedin': 'linkedin-ads-preview',
        'utm': 'campaign-utm-builder', 'qr': 'qr-code-generator'}
ICON = {'google': 'search', 'chatgpt': 'bot', 'meta': 'thumbs-up', 'tiktok': 'music', 'linkedin': 'briefcase-business', 'utm': 'link', 'qr': 'qr-code'}
FLAG = {'en': 'gb', 'pt': 'br'}   # the Portuguese texts are Brazilian
LANG_NAME = {'en': 'English', 'de': 'Deutsch', 'es': 'Español', 'fr': 'Français', 'pt': 'Português', 'ru': 'Русский'}
WHATSAPP, YOUTUBE, NEWSLETTER = 'https://wa.me/6594260742', 'https://www.youtube.com/@xyzl', 'https://xyzlab.beehiiv.com/'
NEW_TAB = ' target="_blank" rel="noopener"'
SITE_STR = json.load(open(os.path.join(SRC, 'strings', 'site.json'), encoding='utf-8'))

GTM_HEAD = ("<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});"
            "var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;"
            "j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})"
            "(window,document,'script','dataLayer','GTM-WXGTNNN');</script>")
GTM_BODY = ('<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WXGTNNN" height="0" width="0" '
            'style="display:none;visibility:hidden"></iframe></noscript>')


def esc(s):
    return html.escape(html.unescape(str(s)), quote=True)


def plain(s):
    """HTML string to plain text, for meta tags and structured data."""
    s = re.sub(r'<(br|/p|/li|/tr)[^>]*>', ' ', str(s))
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()


def version(path):
    with open(os.path.join(ROOT, path), 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def asset(path):
    return '/%s?v=%s' % (path, version(path))


def url(lang, slug):
    return '/%s/' % slug if lang == 'en' else '/%s/%s/' % (lang, slug)


# ---------- shared page parts ----------

def build_icons():
    """One sprite from the files in _src/icons (Lucide, plus the WhatsApp and YouTube marks)."""
    out, base = [], os.path.join(SRC, 'icons')
    for f in sorted(x for x in os.listdir(base) if x.endswith('.svg')):
        raw = re.sub(r'<!--.*?-->|<title>.*?</title>', '', open(os.path.join(base, f), encoding='utf-8').read(), flags=re.S)
        body = re.sub(r'\s+', ' ', re.search(r'<svg[^>]*>(.*)</svg>', raw, re.S).group(1)).replace(' />', '/>').strip()
        if 'stroke-width' not in raw:  # a filled brand mark
            body = '<g fill="currentColor" stroke="none">%s</g>' % body
        out.append('<symbol id="%s" viewBox="0 0 24 24">%s</symbol>' % (f[:-4], body.replace('> <', '><')))
    with open(os.path.join(ROOT, 'assets', 'icons.svg'), 'w', encoding='utf-8') as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg">\n<!-- Generated from _src/icons. Lucide, ISC licence. -->\n%s\n</svg>\n' % '\n'.join(out))


def icon(name):
    if not os.path.exists(os.path.join(SRC, 'icons', name + '.svg')):
        sys.exit('no such icon: %s (add the Lucide file to _src/icons)' % name)
    return '<svg class="icon" aria-hidden="true"><use href="%s#%s"/></svg>' % (asset('assets/icons.svg'), name)


def services(lang):
    s = SITE_STR[lang]
    return [('/performance-marketing-training/', s['training'], 'graduation-cap', s['svc_training']),
            ('/ppc-campaign-management/', s['ppc'], 'mouse-pointer-click', s['svc_ppc']),
            ('/seo-aeo-management/', s['seo'], 'trending-up', s['svc_seo'])]


def header(lang, slug=None):
    """slug: a page that exists in all languages gets the language selector."""
    s = SITE_STR[lang]
    li = lambda u, t, i: '<li><a href="%s">%s%s</a></li>' % (u, icon(i), esc(t))
    tool = lambda k: li(url(lang, SLUG[k]), s[k], ICON[k])
    link = lambda u, t: '        <li><a class="nav-link" href="%s">%s</a></li>' % (u, esc(t))
    group = lambda i, t, keys: '<div><p class="nav-group" id="%s">%s</p><ul aria-labelledby="%s">%s</ul></div>' % (i, esc(t), i, ''.join(tool(k) for k in keys))
    flag = lambda l: '<img class="flag" src="/img/flags/%s.svg" alt="" width="24" height="18" />' % FLAG.get(l, l)
    drop = lambda i, label, body, cls='': ('        <li class="nav-has-menu%s"><button type="button" class="nav-link" aria-expanded="false" aria-controls="%s">%s%s</button>%s</li>'
                                           % (cls, i, label, icon('chevron-down'), body))
    out = ['<header class="nav-wrapper">',
           '    <a class="skip" href="#main">%s</a>' % esc(s['skip']),
           '    <nav class="nav container" aria-label="%s">' % esc(s['menu']),
           '      <a href="/" class="logo"><img src="/assets/img/logo-112.png" alt="XYZ Lab" class="logo-img" width="46" height="46" /></a>',
           '      <a class="nav-wa" href="%s"%s aria-label="%s">%s</a>' % (WHATSAPP, NEW_TAB, esc(s['whatsapp']), icon('whatsapp')),
           '      <button type="button" class="nav-toggle" aria-label="%s" aria-expanded="false" aria-controls="nav-links">%s%s</button>' % (esc(s['menu']), icon('menu'), icon('x')),
           '      <ul class="nav-links" id="nav-links">',
           drop('menu-services', esc(s['services']), '<ul class="nav-menu" id="menu-services">%s</ul>' % ''.join(li(u, t, i) for u, t, i, _ in services(lang))),
           drop('menu-tools', esc(s['free_tools']), '<div class="nav-menu nav-menu--groups" id="menu-tools">%s%s</div>'
                % (group('menu-ads', s['group_ads'], [k for k in SLUG if k not in ('utm', 'qr')]), group('menu-links', s['group_links'], ('utm', 'qr')))),
           link('/#about', s['about_me']), link('/#reviews', s['reviews']), link('/#contact', s['contact'])]
    if slug:
        out.append(drop('menu-lang', '%s<span class="sr-only">%s: </span>%s' % (flag(lang), esc(s['language']), lang.upper()),
                        '<ul class="nav-menu" id="menu-lang">%s</ul>' % ''.join('<li><a href="%s" hreflang="%s" lang="%s"%s>%s%s</a></li>'
                        % (url(l, slug), l, l, ' aria-current="page"' if l == lang else '', flag(l), LANG_NAME[l]) for l in LANGS), ' nav-lang'))
    return '\n'.join(out + ['        <li><a class="btn btn-primary btn-sm" href="/#contact">%s</a></li>' % esc(s['talk']), '      </ul>', '    </nav>', '  </header>'])


def footer(lang):
    s = SITE_STR[lang]
    li = lambda u, t, x='': '<li><a href="%s"%s>%s</a></li>' % (u, x, esc(t))
    about = esc(s['about']).replace('{yt}', '<a href="%s"%s>' % (YOUTUBE, NEW_TAB)).replace('{/yt}', '</a>')
    col = lambda h, items: '      <div class="footer-col"><h2 class="footer-h">%s</h2><ul>%s</ul></div>' % (esc(h), ''.join(items))
    return '\n'.join([
        '<footer class="footer">',
        '    <div class="container footer-inner">',
        '      <div class="footer-brand"><p>%s</p></div>' % about,
        col(s['services'], [li(u, t) for u, t, _, _ in services(lang)]),
        col(s['free_tools'], [li(url(lang, SLUG[k]), s[k]) for k in SLUG]),
        col(s['company'], [li('/#about', s['about_me']), li('/#reviews', s['reviews']), li('/#contact', s['contact']), li('mailto:hello@xyzlab.com', 'hello@xyzlab.com'), li('/terms/', s['terms']), li('/sitemap.xml', s['sitemap'])]),
        col(s['follow'], [li(YOUTUBE, 'YouTube', NEW_TAB), li(NEWSLETTER, s['newsletter'], NEW_TAB)]),
        '    </div>',
        '    <div class="footer-bottom">',
        '      <div class="container">',
        '        <p>&copy; <span id="year">2027</span> XYZ Lab Pte. Ltd. %s %s</p>' % (esc(s['rights']), esc(s['made'])),
        '        <p>XYZ Lab Pte. Ltd. &nbsp;&middot;&nbsp; 160 Robinson Road, #14-04, Singapore Business Federation Center, Singapore 068914 &nbsp;&middot;&nbsp; <a href="mailto:hello@xyzlab.com">hello@xyzlab.com</a></p>',
        '      </div>',
        '    </div>',
        '    ' + whatsapp(lang),
        '  </footer>'])


def whatsapp(lang):
    return '<a class="wa-float" href="%s"%s aria-label="%s">%s<span>WhatsApp</span></a>' % (WHATSAPP, NEW_TAB, esc(SITE_STR[lang]['whatsapp']), icon('whatsapp'))


def author_block(lang):
    s = SITE_STR[lang]
    li = 'https://www.linkedin.com/in/seridis/'
    return ('<section class="content-section" aria-labelledby="author-h"><h2 id="author-h">%s</h2>'
            '<div class="author-section"><a href="%s" target="_blank" rel="noopener"><img src="/assets/img/sotirios-336.webp" alt="Sotirios Seridis" class="author-avatar" width="112" height="112" loading="lazy" /></a>'
            '<div class="author-info"><h3><a href="%s" target="_blank" rel="noopener">Sotirios Seridis</a></h3><div class="author-title">%s, XYZ Lab</div>'
            '<ul class="author-bullets"><li>%s</li><li>%s</li><li>%s</li></ul></div></div></section>'
            % (esc(s['author_h']), li, li, esc(s['author_role']), esc(s['author_1']), esc(s['author_2']), esc(s['author_3'])))


def link_cards(cards):
    return '<div class="card-grid">%s</div>' % ''.join('<a href="%s" class="link-card"><span class="icon-tile">%s</span><span><strong>%s</strong><span>%s</span></span></a>' % (u, icon(i), esc(t), esc(d)) for u, t, i, d in cards)


def services_block(lang):
    return '<section class="content-section" aria-labelledby="svc-h"><h2 id="svc-h">%s</h2>%s</section>' % (esc(SITE_STR[lang]['svc_h']), link_cards(services(lang)))


def more_tools_block(lang, slug):
    s = SITE_STR[lang]
    cards = [(url(lang, SLUG[k]), s[k], ICON[k], s['d_' + k]) for k in SLUG if SLUG[k] != slug]
    return '<section class="content-section" aria-labelledby="more-h"><h2 id="more-h">%s</h2>%s</section>' % (esc(s['more_h']), link_cards(cards))


def faq_block(lang, faq):
    items = ''.join('<details class="faq-item"%s><summary>%s</summary><div class="faq-a">%s</div></details>' % (' open' if i == 0 else '', x['q'], x['a']) for i, x in enumerate(faq))
    return '<section class="content-section" aria-labelledby="faq-h"><h2 id="faq-h">%s</h2><div class="faq-list">%s</div></section>' % (esc(SITE_STR[lang]['faq_h']), items)


# ---------- templates ----------

def render(tpl, ctx):
    """{{key}} inserts HTML, {{key|attr}} escapes, {{#list}}..{{/list}} repeats, {{.}} is the item, {{^key}}..{{/key}} if empty.
    Inserted text is never read as a template, so copy may contain {{ad.name}}."""
    return fill(tpl, ctx, ()).replace('\x01', '{{').replace('\x02', '}}')


def fill(tpl, ctx, stack):
    safe = lambda v: str(v).replace('{{', '\x01').replace('}}', '\x02')

    def look(k):
        if k == '.':
            return stack[-1]
        for c in list(reversed(stack)) + [ctx]:
            cur, ok = c, isinstance(c, dict)
            for part in k.split('.'):
                if isinstance(cur, dict) and part in cur:
                    cur = cur[part]
                else:
                    ok = False
                    break
            if ok:
                return cur
        raise KeyError('template key not found: ' + k)

    def section(m):
        neg, key, body = m.group(1) == '^', m.group(2), m.group(3)
        v = look(key)
        if neg:
            return '' if v else fill(body, ctx, stack)
        if isinstance(v, list):
            return ''.join(fill(body, ctx, stack + (x,)) for x in v)
        return fill(body, ctx, stack + ((v,) if isinstance(v, dict) else ())) if v else ''

    tpl = re.sub(r'\{\{([#^])([\w.]+)\}\}(.*?)\{\{/\2\}\}', section, tpl, flags=re.S)
    return re.sub(r'\{\{([\w.-]+)(\|attr)?\}\}', lambda m: safe(esc(look(m.group(1))) if m.group(2) else look(m.group(1))), tpl)


# ---------- checks: a page with a missing or English string is never written ----------

def walk(x, path=''):
    if isinstance(x, dict):
        for k, v in x.items():
            yield from walk(v, path + '.' + k if path else k)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from walk(v, '%s[%d]' % (path, i))
    else:
        yield path, x


ENGLISH = set("the and your you with for this that from what how can does are not our will is of to on or use before after free add choose".split())


def check(slug, strings):
    errs = []
    en = dict(walk(strings['en']))
    same_ok = set(strings['en'].get('_same', []))
    for lang in LANGS:
        cur = dict(walk(strings[lang]))
        for k in sorted(set(en) - set(cur)):
            if not k.startswith('_same'):
                errs.append('%s: missing %s' % (lang, k))
        for k in sorted(set(cur) - set(en)):
            errs.append('%s: extra %s' % (lang, k))
        for k, v in cur.items():
            if not isinstance(v, str) or k.startswith('_same'):
                continue
            if '—' in v or '&mdash;' in v:
                errs.append('%s: em dash in %s' % (lang, k))
            if re.search(r'\w ,(\s|$)', plain(v)):
                errs.append('%s: stray comma in %s' % (lang, k))
            if lang != 'en' and k in en and re.sub(r'\[\d+\]', '', k) not in same_ok and k not in same_ok:
                w = re.findall(r"[a-z']+", plain(re.sub(r'<code>.*?</code>', '', v)).lower())
                if v == en[k] and len(w) >= 3 or len(w) >= 5 and sum(x in ENGLISH for x in w) / len(w) >= .3:
                    errs.append('%s: still English: %s = %s' % (lang, k, v[:70]))
        m = strings[lang]['meta']
        if len(plain(m['title'])) > 65:
            errs.append('%s: title is %d characters' % (lang, len(plain(m['title']))))
        if not 70 <= len(plain(m['description'])) <= 165:
            errs.append('%s: description is %d characters' % (lang, len(plain(m['description']))))
    if errs:
        sys.exit('\n'.join(['%s: %d problem(s)' % (slug, len(errs))] + ['  ' + e for e in errs[:60]]))


# ---------- pages ----------

def schema(lang, slug, s, cfg):
    page, m = SITE + url(lang, slug), s['meta']
    out = [{'@context': 'https://schema.org', '@type': 'WebApplication', 'name': m['name'], 'alternateName': m['alt'], 'url': page,
            'description': plain(m['description']), 'applicationCategory': cfg['category'], 'operatingSystem': 'Any', 'browserRequirements': 'JavaScript',
            'inLanguage': lang, 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
            'featureList': [plain(x) for x in m['features']], 'publisher': {'@type': 'Organization', 'name': 'XYZ Lab', 'url': SITE}},
           {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
               {'@type': 'ListItem', 'position': 1, 'name': SITE_STR[lang]['home'], 'item': SITE + '/'},
               {'@type': 'ListItem', 'position': 2, 'name': plain(m['crumb']), 'item': page}]},
           {'@context': 'https://schema.org', '@type': 'Person', 'name': 'Sotirios Seridis', 'jobTitle': 'Founder & Head of Product Marketing',
            'worksFor': {'@type': 'Organization', 'name': 'XYZ Lab', 'url': SITE}, 'url': SITE, 'sameAs': ['https://www.linkedin.com/in/seridis/']},
           {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
               {'@type': 'Question', 'name': plain(x['q']), 'acceptedAnswer': {'@type': 'Answer', 'text': plain(x['a'])}} for x in s['faq']]}]
    return '\n'.join('  <script type="application/ld+json">%s</script>' % json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') for x in out)


def guard(params):
    """Runs before any tag: takes shared content out of the address bar and keeps campaign parameters."""
    return ('<script>(function(k){var p=new URLSearchParams(location.search),q={},n=0,h=location.hash,c=/^#v=?2/.test(h);'
            'k.forEach(function(x){if(p.has(x)){q[x]=p.get(x);p.delete(x);n++}});'
            "if(n||c){window.__shared={q:n?q:null,h:c?h:''};history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:'')+(c?'':h))}})(%s)</script>"
            % json.dumps(params, separators=(',', ':')))


def build_tool(slug):
    base = os.path.join(SRC, 'tools', slug)
    cfg = json.load(open(os.path.join(base, 'config.json'), encoding='utf-8'))
    strings = {l: json.load(open(os.path.join(base, l + '.json'), encoding='utf-8')) for l in LANGS}
    check(slug, strings)
    body = open(os.path.join(base, 'page.tpl'), encoding='utf-8').read()
    core_str = json.load(open(os.path.join(SRC, 'strings', 'core.json'), encoding='utf-8'))
    data = {k: json.load(open(os.path.join(base, f), encoding='utf-8')) for k, f in cfg.get('data', {}).items()}
    for key, (src, field) in cfg.get('merge', {}).items():
        for lang in LANGS:  # one row per data entry, with that language's text
            gone = {r['id'] for r in data[src][field]} ^ set(strings[lang][key])
            if gone:
                sys.exit('%s/%s: %s does not match %s: %s' % (slug, lang, key, src, sorted(gone)))
            strings[lang][key] = [dict(r, **strings[lang][key][r['id']]) for r in data[src][field]]
    for lang in LANGS:
        s, m = strings[lang], strings[lang]['meta']
        page = SITE + url(lang, slug)
        crumb = '<nav class="breadcrumb" aria-label="%s"><a href="/">%s</a><span aria-hidden="true">›</span>%s</nav>' % (esc(SITE_STR[lang]['crumbs']), esc(SITE_STR[lang]['home']), esc(plain(m['crumb'])))
        ctx = dict(s, shared_crumb=crumb, lang=lang, slug=slug, core=core_str[lang], site=SITE_STR[lang], cfg=cfg, shared_author=author_block(lang), shared_services=services_block(lang),
                   shared_more=more_tools_block(lang, slug), shared_faq=faq_block(lang, s['faq']), links={k: url(lang, v) for k, v in SLUG.items()})
        og = cfg.get('og_image', '/og-image.jpg').replace('{lang}', lang)
        alts = ['  <link rel="alternate" hreflang="x-default" href="%s" />' % (SITE + url('en', slug))] + \
               ['  <link rel="alternate" hreflang="%s" href="%s" />' % (l, SITE + url(l, slug)) for l in LANGS]
        js = dict(core_str[lang], **dict(s.get('js', {}), **data))
        out = '\n'.join(filter(None, [
            '<!DOCTYPE html>', '<!-- Generated by _src/build.py. Edit _src/tools/%s instead. -->' % slug,
            '<html lang="%s">' % lang, '<head>', '  <meta charset="UTF-8" />',
            '  ' + guard(cfg['params']) if cfg.get('params') else '', '  ' + GTM_HEAD,
            '  <link rel="icon" type="image/png" href="/favicon.png" />',
            '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
            '  <title>%s</title>' % esc(plain(m['title'])), '  <meta name="description" content="%s" />' % esc(plain(m['description'])),
            '  <link rel="canonical" href="%s" />' % page] + alts + [
            '  <meta property="og:type" content="website" />', '  <meta property="og:site_name" content="XYZ Lab" />',
            '  <meta property="og:url" content="%s" />' % page, '  <meta property="og:title" content="%s" />' % esc(plain(m['title'])),
            '  <meta property="og:description" content="%s" />' % esc(plain(m['description'])), '  <meta property="og:image" content="%s" />' % (SITE + og),
            '  <meta name="twitter:card" content="summary_large_image" />', '  <meta name="twitter:title" content="%s" />' % esc(plain(m['title'])),
            '  <meta name="twitter:description" content="%s" />' % esc(plain(m['description'])), '  <meta name="twitter:image" content="%s" />' % (SITE + og),
            '  <link rel="preconnect" href="https://fonts.googleapis.com" />', '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
            '  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&amp;display=swap" rel="stylesheet" />',
            '  <link rel="stylesheet" href="%s" />' % asset('style.css'), '  <link rel="stylesheet" href="%s" />' % asset('assets/tools/tools.css'),
            '  <link rel="stylesheet" href="%s" />' % asset('assets/tools/%s.css' % slug) if os.path.exists(os.path.join(ROOT, 'assets/tools/%s.css' % slug)) else '',
            schema(lang, slug, s, cfg), '</head>', '<body class="tool-page">', '  ' + GTM_BODY, '  ' + header(lang, slug),
            '  <main id="main">', render(body, ctx).strip(), '  </main>', '  ' + footer(lang),
            '  <script>window.XT=%s</script>' % json.dumps(js, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'),
            '  <script src="%s"></script>' % asset('main.js'), '  <script src="%s"></script>' % asset('assets/tools/core.js'),
            '\n'.join('  <script src="%s"></script>' % asset(x) for x in cfg.get('scripts', [])),
            '  <script src="%s"></script>' % asset('assets/tools/%s.js' % slug), '</body>', '</html>', '']))
        if '—' in re.sub(r'<script[\s\S]*?</script>|<!--[\s\S]*?-->', '', out):
            sys.exit('%s/%s: em dash in the page' % (lang, slug))
        dest = os.path.join(ROOT, url(lang, slug).strip('/'), 'index.html')
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, 'w', encoding='utf-8') as f:
            f.write(out)
    print('built %s (%d languages)' % (slug, len(LANGS)))


def refresh_chrome(files, lang_of):
    """Swap in the shared header, footer, WhatsApp button and asset versions on pages that are still written by hand."""
    n = 0
    for rel in files:
        p = os.path.join(ROOT, rel)
        s = o = open(p, encoding='utf-8').read()
        lang = lang_of(rel)
        s = re.sub(r'<header class="nav-wrapper">[\s\S]*?</header>', lambda m: header(lang), s, count=1)
        s = re.sub(r'<footer class="footer"[\s\S]*?</footer>', lambda m: footer(lang), s, count=1)
        s = re.sub(r'<svg class="icon"[^>]*><use href="/assets/icons\.svg(?:\?v=\w+)?#([\w-]+)"\s*/></svg>', lambda m: icon(m.group(1)), s)
        s = re.sub(r'/?main\.js(\?v=\w+)?"', lambda m: asset('main.js') + '"', s)
        s = re.sub(r'/?style\.css(\?v=\w+)?"', lambda m: asset('style.css') + '"', s)
        s = re.sub(r'<script type="application/ld\+json">[^<]*"SiteNavigationElement"[^<]*</script>', lambda m: site_navigation(lang), s)
        if s != o:
            open(p, 'w', encoding='utf-8').write(s)
            n += 1
    print('header/footer refreshed on %d page(s)' % n)


def site_navigation(lang):
    """Structured data of the home page: the same names, order and links as the menu."""
    s = SITE_STR[lang]
    pages = [(t, u) for u, t, _, _ in services(lang)] + [(s[k], url(lang, SLUG[k])) for k in SLUG]
    data = {'@context': 'https://schema.org', '@type': 'SiteNavigationElement', 'name': 'Main Navigation',
            'hasPart': [{'@type': 'SiteNavigationElement', 'name': t, 'url': SITE + u} for t, u in pages]}
    return '<script type="application/ld+json">%s</script>' % json.dumps(data, ensure_ascii=False)


def sitemap():
    """All public pages in menu order. The date of a page changes only when its words change (_src/lastmod.json remembers them)."""
    store = os.path.join(SRC, 'lastmod.json')
    known = json.load(open(store, encoding='utf-8')) if os.path.exists(store) else {}
    pages = ['/'] + [u for u, _, _, _ in services('en')] + [url(l, t) for l in LANGS for t in SLUG.values()]
    dates = {}
    for u in pages:
        s = open(os.path.join(ROOT, u.strip('/'), 'index.html'), encoding='utf-8').read()
        words = ' '.join(re.findall(r'<title>.*?</title>|<meta name="description"[^>]*>', s)) + s[s.index('<main'):s.index('</main>')]
        mark = hashlib.sha1(plain(re.sub(r'<(script|style)[\s\S]*?</\1>', '', words)).encode()).hexdigest()[:12]
        old = known.get(u, [None, None])
        dates[u] = old if old[0] == mark else [mark, datetime.date.today().isoformat()]
    if dates != known:
        with open(store, 'w', encoding='utf-8') as f:
            f.write('{\n' + ',\n'.join('%s: %s' % (json.dumps(u), json.dumps(d)) for u, d in dates.items()) + '\n}\n')
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                + ''.join('  <url><loc>%s%s</loc><lastmod>%s</lastmod></url>\n' % (SITE, u, d[1]) for u, d in dates.items()) + '</urlset>\n')
    print('sitemap.xml: %d pages' % len(pages))


def main():
    args = sys.argv[1:]
    build_icons()
    ready = sorted(d for d in os.listdir(os.path.join(SRC, 'tools')) if os.path.exists(os.path.join(SRC, 'tools', d, 'config.json')))
    if '--chrome' not in args:
        for slug in [a for a in args if not a.startswith('-')] or ready:
            build_tool(slug)
    if not args or '--chrome' in args:
        rest = [os.path.join('' if l == 'en' else l, t, 'index.html') for t in SLUG.values() if t not in ready for l in LANGS]
        refresh_chrome(HAND_WRITTEN + rest, lambda r: r.split('/')[0] if r.split('/')[0] in LANGS else 'en')
    sitemap()


if __name__ == '__main__':
    main()
