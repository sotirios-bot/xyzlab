/* LinkedIn Ads Preview Tool.
   One state object (S) and one render() for typing, shared links, drafts, the example, undo and reset.
   What a visitor types only reaches the page through textContent, XL.el text or setAttribute.
   Files stay in the browser: they are read through object URLs and never sent anywhere. */
(function () {
  'use strict';
  var $ = XL.$, $$ = XL.$$, el = XL.el, t = XL.t;

  /* ---------- LinkedIn's rules and labels: the only place to change them ----------
     Checked 22 December 2026 against search extracts of LinkedIn's Help Center (not a live Campaign Manager):
       SI linkedin.com/help/lms/answer/a426534 (single image)   VI .../a424737 (video)
       CA linkedin.com/help/lms/answer/a427022 (carousel)       DO .../a493903 (document)
     rec = recommended, amber. max = LinkedIn does not accept more, red. */
  var CONFIG = {
    limits: {
      intro: {
        single_image: { rec: 150, max: 3000 },              // SI
        video: { rec: 150, max: 3000 },                     // VI. LinkedIn's own video page says 600: confirm in Campaign Manager
        document: { rec: 150, max: 3000, doubt: 600 },      // 3,000 is a third-party value. DO says 600, so the tool warns from there
        carousel: { rec: 150, max: 255 }                    // CA
      },
      headline: { rec: 70, max: 200 },                      // SI, VI, DO
      desc: { rec: 70, max: 300 },                          // LinkedIn Audience Network only. 300 is not confirmed
      card: { rec: 45, max: 45 },                           // CA
      post: { max: 3000 },                                  // a normal LinkedIn post, not confirmed
      url: { max: 2000 }                                    // SI
    },
    emoji: 10,                                              // not confirmed
    fold: { chars: 150, lines: 3, headline: 2 },            // LinkedIn advises 150 characters; its feed folds text after 3 lines
    shapes: {                                               // SI. min = smallest accepted pixels, desktop = also shown on desktop
      '1.91:1': { w: 1200, h: 628, min: [640, 360], desktop: true },
      '1:1': { w: 1200, h: 1200, min: [360, 360], desktop: true },
      '4:5': { w: 720, h: 900, min: [360, 640] },
      '2:3': { w: 600, h: 900, min: [360, 640] },
      '1:1.91': { w: 628, h: 1200, min: [360, 640] }
    },
    tolerance: 0.02,                                        // our own: 1200 x 627 still counts as 1.91:1
    image: { types: ['image/jpeg', 'image/png', 'image/gif'], maxMB: 5 },               // SI
    cards: { min: 2, max: 10, px: 1080, types: ['image/jpeg', 'image/png', 'image/gif'], maxMB: 10 },   // CA
    video: { types: ['video/mp4', 'video/quicktime', 'video/webm'], accepted: 'video/mp4', minKB: 75, maxMB: 500, min: 3, max: 1800, shapes: { '16:9': 16 / 9, '1:1': 1, '4:5': 0.8, '9:16': 9 / 16 } },   // VI
    doc: { maxMB: 100, pages: 300, rec: 10 },               // DO
    versions: 5,
    width: { desktop: 555, mobile: 375, compare: 360 },     // card widths in the mock-up
    slide: { desktop: 300, mobile: 270, gap: 8, pad: 16 },
    cta: ['Apply', 'Download', 'View Quote', 'Learn More', 'Sign Up', 'Subscribe', 'Register', 'Join', 'Attend', 'Request Demo'],
    ctaOld: { 'get quote': 'View Quote', 'apply now': 'Apply', 'try for free': 'Sign Up', 'contact us': 'Learn More', 'watch now': 'Learn More', 'visit website': 'Learn More' },
    /* Words inside the ad, per "Ad language". The Promoted label follows the live feed as listed by EasyList (Dec 2026). cta: same order as above. */
    ad: {
      en: { promoted: 'Promoted', by: 'Promoted by {c}', more: '…see more', less: 'see less', acts: ['Like', 'Comment', 'Repost', 'Send'], counts: '14 comments · 6 reposts', sample: 'Sample numbers',
        cta: ['Apply', 'Download', 'View Quote', 'Learn More', 'Sign Up', 'Subscribe', 'Register', 'Join', 'Attend', 'Request Demo'] },
      de: { promoted: 'Anzeige', by: 'Anzeige von {c}', more: '…mehr anzeigen', less: 'weniger anzeigen', acts: ['Gefällt mir', 'Kommentieren', 'Reposten', 'Senden'], counts: '14 Kommentare · 6 Reposts', sample: 'Beispielzahlen',
        cta: ['Bewerben', 'Herunterladen', 'Angebot ansehen', 'Mehr erfahren', 'Anmelden', 'Abonnieren', 'Registrieren', 'Beitreten', 'Teilnehmen', 'Demo anfordern'] },
      es: { promoted: 'Promocionado', by: 'Promocionado por {c}', more: '…ver más', less: 'ver menos', acts: ['Recomendar', 'Comentar', 'Compartir', 'Enviar'], counts: '14 comentarios · 6 veces compartido', sample: 'Cifras de ejemplo',
        cta: ['Solicitar', 'Descargar', 'Ver presupuesto', 'Más información', 'Registrarse', 'Suscribirse', 'Inscribirse', 'Unirse', 'Asistir', 'Solicitar demo'] },
      fr: { promoted: 'Post sponsorisé', by: 'Post sponsorisé par {c}', more: '…voir plus', less: 'voir moins', acts: ['J’aime', 'Commenter', 'Republier', 'Envoyer'], counts: '14 commentaires · 6 republications', sample: 'Chiffres d’exemple',
        cta: ['Postuler', 'Télécharger', 'Voir le devis', 'En savoir plus', 'S’inscrire', 'S’abonner', 'S’enregistrer', 'Rejoindre', 'Participer', 'Demander une démo'] },
      pt: { promoted: 'Patrocinado', by: 'Patrocinado por {c}', more: '…ver mais', less: 'ver menos', acts: ['Gostei', 'Comentar', 'Compartilhar', 'Enviar'], counts: '14 comentários · 6 compartilhamentos', sample: 'Números de exemplo',
        cta: ['Candidatar-se', 'Baixar', 'Ver orçamento', 'Saiba mais', 'Cadastre-se', 'Assinar', 'Inscreva-se', 'Participar', 'Comparecer', 'Solicitar demonstração'] },
      ru: { promoted: 'Продвигается', by: 'Продвигает {c}', more: '…ещё', less: 'свернуть', acts: ['Нравится', 'Комментировать', 'Поделиться', 'Отправить'], counts: '14 комментариев · 6 репостов', sample: 'Цифры для примера',
        cta: ['Подать заявку', 'Скачать', 'Узнать цену', 'Подробнее', 'Создать аккаунт', 'Подписаться', 'Зарегистрироваться', 'Присоединиться', 'Участвовать', 'Запросить демо'] }
    }
  };
  var FORMATS = ['single_image', 'carousel', 'document', 'video', 'thought_leader'], SHAPES = Object.keys(CONFIG.shapes), LANGS = Object.keys(CONFIG.ad), NUMBERS = '12345';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var nf = new Intl.NumberFormat(XL.lang === 'pt' ? 'pt-BR' : XL.lang, { useGrouping: 'always' });
  function num(n) { return nf.format(n); }
  function count(s) { return XL.chars(s).length; }
  function size(m) { return m.w + ' × ' + m.h; }
  function dec(ratio) { return XL.lang === 'en' ? ratio : ratio.replace('.', ','); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function shapeWord(k) { return t('shape.' + k.replace(/\W/g, '_')); }

  /* ---------- state ---------- */
  var ids = 0;
  function id() { return ++ids; }
  function newCard() { return { id: id(), headline: '', url: '', image: null, had: false }; }
  function newAd() {
    return { id: id(), format: 'single_image', intro: '', headline: '', desc: '', cta: 'Learn More', url: '',
      image: null, shape: '1.91:1', fit: 'fit', pos: 50,
      cards: [newCard(), newCard()], card: 0,
      doc: null, page: 1, video: null,
      name: '', title: '', post: '', photo: null, picture: null,
      had: {},          // what the sender had uploaded: files are not part of a link
      open: false };    // "see more" is open
  }
  function newState() { return { company: '', logo: null, hadLogo: false, lang: LANGS.indexOf(XL.lang) < 0 ? 'en' : XL.lang, device: window.innerWidth <= 480 ? 'mobile' : 'desktop', theme: 'light', samples: false, cur: 0, list: [newAd()] }; }
  var S = newState(), linked = false;   // linked: opened from a shared link
  function ad() { return S.list[S.cur]; }
  function copyAd(v) { return Object.assign({}, v, { id: id(), had: Object.assign({}, v.had), cards: v.cards.map(function (c) { return Object.assign({}, c, { id: id() }); }) }); }
  function filled(v) { return !!(v.intro || v.headline || v.desc || v.url || v.image || v.doc || v.video || v.name || v.title || v.post || v.photo || v.picture || v.cards.some(function (c) { return c.headline || c.url || c.image; })); }
  function isEmpty() { return !S.company && !S.logo && S.list.length === 1 && !filled(S.list[0]); }
  function change(fn) { fn(ad()); render(); draft.save(); }

  /* ---------- share links and drafts: text and settings, never files ---------- */
  function slim(o) { Object.keys(o).forEach(function (k) { if (o[k] === '' || o[k] === null || o[k] === undefined || o[k] === 0 || o[k] === false) delete o[k]; }); return o; }
  function pack() {
    return slim({ v: 3, co: S.company, logo: S.logo || S.hadLogo ? 1 : 0, lang: S.lang, dev: S.device, th: S.theme, sm: S.samples ? 1 : 0, cur: S.cur, ads: S.list.map(function (v) {
      var im = v.image, vid = v.video || v.had.video, doc = v.doc || v.had.doc, pic = v.picture || v.had.picture;
      return slim({ f: v.format, i: v.intro, h: v.headline, d: v.desc, c: v.cta, u: v.url, s: v.shape, ft: v.fit, p: v.pos,
        im: im || v.had.image ? 1 : 0, vid: vid && [vid.w, vid.h], doc: doc && [doc.w, doc.h, doc.pages], pg: v.page, pic: pic && [pic.w, pic.h], ph: v.photo || v.had.photo ? 1 : 0,
        cards: v.cards.map(function (c) { return [c.headline, c.url, c.image || c.had ? 1 : 0]; }), cd: v.card, n: v.name, t: v.title, po: v.post });
    }) });
  }
  /* a link can hold anything, so every value is checked on the way in */
  function str(x) { return typeof x === 'string' ? x : ''; }
  function pick(x, list, def) { return list.indexOf(x) < 0 ? def : x; }
  function whole(x, min, max, def) { return typeof x === 'number' && x >= min && x <= max ? Math.round(x) : def; }
  function box(x) { return Array.isArray(x) && x[0] > 0 && x[1] > 0 && x[0] / x[1] > 0.2 && x[0] / x[1] < 5 ? { w: +x[0], h: +x[1], pages: whole(x[2], 1, 9999, 1) } : null; }
  function button(x) {
    var s = str(x).trim().toLowerCase(), hit = CONFIG.cta.filter(function (c) { return c.toLowerCase() === s; })[0];
    return hit || (Object.prototype.hasOwnProperty.call(CONFIG.ctaOld, s) ? CONFIG.ctaOld[s] : 'Learn More');
  }
  function cardsFrom(list, read) {
    var c = (Array.isArray(list) ? list : []).slice(0, CONFIG.cards.max).map(function (x) { return Object.assign(newCard(), x && typeof x === 'object' ? read(x) : {}); });
    while (c.length < CONFIG.cards.min) c.push(newCard());
    return c;
  }
  function unpack(d) {
    var s = newState(), ads = Array.isArray(d.ads) ? d.ads.filter(function (a) { return a && typeof a === 'object'; }).slice(0, CONFIG.versions) : [];
    s.company = str(d.co); s.hadLogo = !!d.logo; s.lang = pick(d.lang, LANGS, s.lang); s.device = pick(d.dev, ['desktop', 'mobile'], 'desktop'); s.theme = pick(d.th, ['light', 'dark'], 'light'); s.samples = !!d.sm;
    if (ads.length) s.list = ads.map(function (a) {
      var v = newAd(), doc = box(a.doc);
      v.format = pick(a.f, FORMATS, v.format); v.intro = str(a.i); v.headline = str(a.h); v.desc = str(a.d); v.cta = button(a.c); v.url = str(a.u);
      v.shape = pick(a.s, SHAPES, v.shape); v.fit = pick(a.ft, ['fit', 'crop'], 'fit'); v.pos = whole(a.p, 0, 100, 'p' in a ? 50 : 0);
      v.cards = cardsFrom(a.cards, function (c) { return { headline: str(c[0]), url: str(c[1]), had: !!c[2] }; }); v.card = whole(a.cd, 0, v.cards.length - 1, 0);
      v.page = doc ? whole(a.pg, 1, doc.pages, 1) : 1; v.name = str(a.n); v.title = str(a.t); v.post = str(a.po);
      v.had = { image: !!a.im, video: box(a.vid), doc: doc, picture: box(a.pic), photo: !!a.ph };
      return v;
    });
    s.cur = whole(d.cur, 0, s.list.length - 1, 0);
    return s;
  }
  /* ?co=&intro=&hl=&desc=&cta=&shape=&lang= and the "#v2:" links of December 2026 use the same names */
  function fromOld(o) {
    var s = newState(), v = s.list[0], tl = o.tl && typeof o.tl === 'object' ? o.tl : {};
    s.company = str(o.co); s.lang = pick(o.lang, LANGS, s.lang); s.device = pick(o.dev, ['desktop', 'mobile'], 'desktop');
    v.intro = str(o.intro); v.headline = str(o.hl); v.desc = str(o.desc); v.cta = button(o.cta); v.shape = pick(o.shape, SHAPES, v.shape); v.fit = o.fit === 'cover' ? 'crop' : 'fit';
    v.format = pick(o.fmt, FORMATS, v.format); v.cards = cardsFrom(o.cards, function (c) { return { headline: str(c.hl), url: str(c.url) }; });
    v.name = str(tl.name); v.title = str(tl.title); v.post = str(tl.post);
    return s;
  }
  var draft = XL.draft('linkedin', function () { return isEmpty() ? null : pack(); }, function (d) { S = unpack(d); render(); });

  /* ---------- shapes ---------- */
  function shapeOf(m) { return SHAPES.filter(function (k) { var s = CONFIG.shapes[k]; return Math.abs(m.w / m.h / (s.w / s.h) - 1) <= CONFIG.tolerance; })[0] || ''; }
  function nearest(m) { return SHAPES.slice().sort(function (a, b) { return far(a) - far(b); })[0]; function far(k) { return Math.abs(Math.log(m.w / m.h / (CONFIG.shapes[k].w / CONFIG.shapes[k].h))); } }
  function ratioName(m) {
    var r = m.w / m.h, hit = [[16, 9], [9, 16], [4, 3], [3, 4], [3, 2], [2, 3], [2, 1], [1, 2], [3, 1], [1, 1], [4, 5], [5, 4]].filter(function (p) { return Math.abs(r / (p[0] / p[1]) - 1) < 0.01; })[0];
    return hit ? hit.join(':') : dec(shapeOf(m) || (r >= 1 ? r.toFixed(2) + ':1' : '1:' + (1 / r).toFixed(2)));
  }
  /* the frame of a single image ad: the picture's own shape, or the shape chosen for a picture LinkedIn does not support */
  function frameOf(v) { var s = CONFIG.shapes[v.shape]; return v.image && shapeOf(v.image) ? v.image : s; }
  function mobileOnly(v) { return v.format === 'single_image' && !CONFIG.shapes[v.shape].desktop; }

  /* ---------- icons ---------- */
  var ICONS = {
    like: 'M7 22V11l4-9a3 3 0 0 1 3 3v4h5.7a2 2 0 0 1 2 2.3l-1.4 9a2 2 0 0 1-2 1.7zM7 11H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3',
    comment: 'M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 8h8M8 12h5',
    repost: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
    send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
    image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
    doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
    video: 'M23 7l-7 5 7 5zM3 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
    company: 'M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M15 9h3a2 2 0 0 1 2 2v10M2 21h20M8 7h3M8 11h3M8 15h3',
    person: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    prev: 'M15 18l-6-6 6-6', next: 'M9 18l6-6-6-6', upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
    muted: 'M11 5L6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6', sound: 'M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13'
  };
  /* colours are attributes, not CSS: the PNG export draws every icon as a picture of its own */
  function icon(name, px, colour, width) { return el('svg', { viewBox: '0 0 24 24', width: px, height: px, fill: 'none', stroke: colour || 'currentColor', 'stroke-width': width || 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' }, el('path', { d: ICONS[name] })); }
  function solid(d, px, colour) { return el('svg', { viewBox: '0 0 24 24', width: px, height: px, fill: colour || 'currentColor', 'aria-hidden': 'true', focusable: 'false' }, el('path', { d: d })); }
  var PLAY = 'M7 4.5v15l12-7.5z', PAUSE = 'M6 4.5h4v15H6zM14 4.5h4v15h-4z', DOTS = 'M4 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z';
  function badge(bg, d) { return el('svg', { viewBox: '0 0 24 24', width: 16, height: 16, 'aria-hidden': 'true', focusable: 'false' }, el('circle', { cx: 12, cy: 12, r: 12, fill: bg }), el('path', { d: d, fill: '#ffffff' })); }
  function grey() { return S.theme === 'dark' ? '#a4a5a7' : '#666666'; }

  /* ---------- text: where LinkedIn folds it ---------- */
  var ruler = el('div', { class: 'li-ruler', 'aria-hidden': 'true' });
  document.body.appendChild(ruler);
  function lines(text, px, bold) { ruler.className = 'li-ruler' + (bold ? ' li-ruler-b' : ''); ruler.style.width = px + 'px'; ruler.textContent = text; return Math.round(ruler.offsetHeight / 20); }
  /* longest start of the text that still fits together with the tail, cut between two words where possible */
  function start(chars, n, fits) {
    var lo = 0, hi = n;
    while (lo < hi) { var mid = Math.ceil((lo + hi) / 2); if (fits(chars.slice(0, mid).join(''))) lo = mid; else hi = mid - 1; }
    var s = chars.slice(0, lo).join(''), word = lo < chars.length && /\S/.test(chars[lo]) ? s.replace(/\S{1,20}$/, '') : s;
    return (word.trim() ? word : s).replace(/\s+$/, '');
  }
  var folds = new Map();                                  // the same text is measured for the card, the checks and the side-by-side view
  function foldText(text, px) {
    var key = px + S.lang + text, f = CONFIG.fold, c, tail = ' ' + CONFIG.ad[S.lang].more;
    if (folds.has(key)) return folds.get(key);
    if (folds.size > 60) folds.clear();
    c = XL.chars(text);
    var cut = c.length <= f.chars && lines(text, px) <= f.lines ? null : start(c, Math.min(c.length, f.chars), function (s) { return lines(s + tail, px) <= f.lines; });
    folds.set(key, cut);
    return cut;
  }
  function foldHeadline(text, px) {
    var c = XL.chars(text), rec = CONFIG.limits.headline.rec;
    if (c.length <= rec || lines(text, px, true) <= CONFIG.fold.headline) return text;
    return start(c, c.length, function (s) { return count(s) <= rec || lines(s + '…', px, true) <= CONFIG.fold.headline; }) + '…';
  }
  /* hashtags and links are blue on LinkedIn */
  function rich(text) {
    var out = [], last = 0;
    text.replace(/#[\p{L}\p{N}_]+|https?:\/\/[^\s]+/gu, function (m, at) { if (at > last) out.push(text.slice(last, at)); out.push(el('span', { class: 'li-link', text: m })); last = at + m.length; return m; });
    if (last < text.length) out.push(text.slice(last));
    return out;
  }

  /* ---------- the ad card ----------
     paint() fills the parts of a card. The media part is only rebuilt when its key changes, so a video keeps playing while you type.
     o: {device, width, live: with buttons, bare: without placeholders (for the PNG)} */
  function makeCard(live) {
    var c = { head: el('div', { class: 'li-head' }), text: el('div', { class: 'li-text' }), media: el('div', { class: 'li-slot' }), foot: el('div', { class: 'li-foot' }) };
    c.node = el('article', { class: 'li-card', 'aria-label': t('a11y.ad') }, c.head, c.text, c.media, c.foot);
    if (live) { c.node.id = 'li-preview'; c.text.id = 'prev-intro'; }
    return c;
  }
  function empty(text) { return el('span', { class: 'li-empty', text: text }); }
  function bg(m) { return 'url("' + m.url + '")'; }
  function keepFocus(host, fn) {
    var a = document.activeElement, k = a && host.contains(a) && a.getAttribute('data-k');
    fn();
    if (k && !host.contains(document.activeElement)) { var n = $('[data-k="' + k + '"]', host); if (n && !n.hidden) n.focus({ preventScroll: true }); }
  }
  function paint(c, v, o) {
    var L = CONFIG.ad[S.lang], person = v.format === 'thought_leader', inner = o.width - 32;
    c.node.className = 'li-card li-' + o.device;
    c.node.style.width = o.width + 'px';
    c.node.lang = S.lang;

    /* who */
    var pic = person ? v.photo : S.logo, name = person ? v.name : S.company;
    XL.fill(c.head,
      el('div', { class: 'li-logo' + (person ? ' li-round' : '') + (pic ? ' li-has' : ''), role: 'img', 'aria-label': t(person ? 'a11y.photo' : 'a11y.logo'), style: pic ? { backgroundImage: bg(pic) } : {} }, pic ? null : icon(person ? 'person' : 'company', 24, grey(), 1.5)),
      el('div', { class: 'li-who' },
        el('div', { class: 'li-name', id: o.live ? 'prev-company' : null }, name || (o.bare ? '' : empty(t(person ? 'ph.name' : 'ph.company')))),
        person && (v.title || !o.bare) ? el('div', { class: 'li-sub' }, v.title || empty(t('ph.title'))) : null,
        el('div', { class: 'li-sub', id: o.live ? 'prev-promoted' : null, text: person && S.company ? L.by.replace('{c}', function () { return S.company; }) : L.promoted })),
      solid(DOTS, 20, grey()));

    /* intro or post, folded like in the feed */
    var text = person ? v.post : v.intro, cut = text && foldText(text, inner);
    keepFocus(c.text, function () {
      c.text.hidden = !text && !!o.bare;
      c.head.classList.toggle('li-alone', c.text.hidden);
      if (!text) XL.fill(c.text, o.bare ? null : empty(t(person ? 'ph.post' : 'ph.intro')));
      else if (cut === null || (v.open && !o.live)) XL.fill(c.text, rich(text));
      else {
        var label = v.open ? L.less : L.more;
        XL.fill(c.text, rich(v.open ? text : cut), ' ', o.live ? el('button', { type: 'button', class: 'li-more', 'data-k': 'more', 'aria-expanded': String(v.open), text: label, onclick: function () { v.open = !v.open; render(); } }) : el('span', { class: 'li-more', text: label }));
      }
    });

    /* creative */
    var M = MEDIA[v.format], key = M.key(v, o);
    if (c.media._key !== key) { c.media._key = key; stopVideo(c.media); XL.fill(c.media, M.build(v, o)); }
    if (M.update && c.media.firstChild) M.update(c.media.firstChild, v, o);

    /* headline, web address, button, reactions, actions */
    var hasBar = !person && v.format !== 'carousel', btn = L.cta[CONFIG.cta.indexOf(v.cta)], site = XL.domain(v.url), room = inner - ctaWidth(btn) - 12;
    XL.fill(c.foot,
      hasBar && el('div', { class: 'li-bar' },
        el('div', { class: 'li-bar-text' },
          el('div', { class: 'li-hl', id: o.live ? 'prev-headline' : null, title: v.headline || null }, v.headline ? foldHeadline(v.headline, room) : o.bare ? '' : empty(t('ph.headline'))),
          site || !o.bare ? el('div', { class: 'li-site' }, site || empty(t('ph.site'))) : null),
        el('span', { class: 'li-cta', id: o.live ? 'prev-cta' : null, text: btn })),
      S.samples && el('div', { class: 'li-counts' },
        el('span', { class: 'li-faces' }, badge('#378fe9', 'M8.2 17V11l2.3-5a1.7 1.7 0 0 1 1.7 1.7V10h3.4a1.2 1.2 0 0 1 1.2 1.4l-.8 4.6a1.2 1.2 0 0 1-1.2 1zM6 11h1.4v6H6z'), badge('#df704d', 'M12 17.5l-.9-.8C8 13.900 6.200 12.300 6.200 10.200A2.900 2.900 0 0 1 9.100 7.300c1.100 0 2.200.6 2.900 1.500.7-.9 1.800-1.500 2.900-1.500a2.900 2.900 0 0 1 2.900 2.900c0 2.100-1.800 3.700-4.900 6.500z'), el('span', { text: '128' })),
        el('span', { class: 'li-sample' }, el('span', { text: L.sample })),
        el('span', { class: 'li-said', text: L.counts })),
      el('div', { class: 'li-acts' }, ['like', 'comment', 'repost', 'send'].map(function (k, i) { return el('span', { class: 'li-act' }, icon(k, o.device === 'mobile' ? 20 : 18, grey()), el('span', { text: L.acts[i] })); })));
  }
  var ctaW = {};
  function ctaWidth(label) {
    if (!ctaW[label]) { var n = el('span', { class: 'li-cta', text: label }); ruler.className = 'li-ruler'; ruler.style.width = '400px'; XL.fill(ruler, n); ctaW[label] = n.offsetWidth || 110; }
    return ctaW[label];
  }
  /* empty creative: an icon and one line that says what goes here. Never part of the PNG. */
  function hole(name, text, o, note) { return o.bare ? null : el('div', { class: 'li-hole' }, icon(name, 34, grey(), 1.4), el('span', { text: text }), note ? el('span', { text: note }) : null); }
  function missing(had, key) { return had ? t(linked ? 'gone.' + key : 'again') : t('ph.' + key); }

  var MEDIA = {
    single_image: {
      key: function (v, o) { return ['img', v.id, v.image ? v.image.url : v.shape, v.had.image, S.theme, o.bare].join(); },
      build: function (v, o) {
        var s = CONFIG.shapes[v.shape];
        var n = el('div', { class: 'li-media li-pic', id: o.live ? 'li-img-container' : null, role: v.image ? 'img' : null, 'aria-label': v.image ? t('a11y.image') : null }, v.image ? null : hole('image', missing(v.had.image, 'image'), o, v.had.image ? '' : s.w + ' × ' + s.h + ' px'));
        if (o.live) XL.cropper(n, function () { return { x: ad().pos, y: ad().pos }; }, function (p) { change(function (a) { a.pos = wide(a) ? p.x : p.y; }); });
        return n;
      },
      update: function (n, v, o) {
        var f = frameOf(v), own = v.image && shapeOf(v.image), crop = v.image && !own && v.fit === 'crop';
        n.style.aspectRatio = f.w + ' / ' + f.h;
        n.style.backgroundImage = v.image ? bg(v.image) : '';
        n.style.backgroundSize = own ? '100% 100%' : crop ? 'cover' : 'contain';
        n.style.backgroundPosition = crop ? (wide(v) ? v.pos + '% 50%' : '50% ' + v.pos + '%') : '50% 50%';
        if (o.live) { if (crop) { n.setAttribute('data-crop', 'on'); n.style.touchAction = wide(v) ? 'pan-y' : 'pan-x'; } else { n.removeAttribute('data-crop'); n.style.touchAction = ''; } }
      }
    },
    carousel: {
      key: function (v, o) { return ['car', v.id, o.device, o.width, S.theme, o.bare, v.cards.map(function (c) { return c.id + (c.image ? c.image.url : c.had); }).join('+')].join(); },
      build: function (v, o) {
        var W = CONFIG.slide, w = Math.min(W[o.device], o.width - 60);
        var track = el('div', { class: 'li-track', tabindex: o.live ? '0' : null, role: o.live ? 'group' : null, 'aria-label': o.live ? t('a11y.cards') : null }, v.cards.map(function (c, i) {
          return el('div', { class: 'li-slide', style: { width: w + 'px' } },
            el('div', { class: 'li-slide-pic', role: c.image ? 'img' : null, 'aria-label': c.image ? t('a11y.card', { n: i + 1 }) : null, style: c.image ? { backgroundImage: bg(c.image) } : {} }, c.image ? null : hole('image', missing(c.had, 'image'), o, c.had ? '' : CONFIG.cards.px + ' × ' + CONFIG.cards.px + ' px')),
            el('div', { class: 'li-slide-hl' }));
        }));
        var n = el('div', { class: 'li-media li-car', id: o.live ? 'li-carousel-wrap' : null }, track), step = w + W.gap;
        if (!o.live) {   // a still card: move the strip instead of scrolling it
          track.classList.add('li-still');
          track.firstChild.style.marginLeft = -Math.max(0, Math.min(v.card * step, 2 * W.pad + v.cards.length * step - W.gap - o.width)) + 'px';
          return n;
        }
        var go = function (d) { track.scrollBy({ left: d * step, behavior: calm.matches ? 'auto' : 'smooth' }); };
        var prev = arrow('prev', t('a11y.prevCard'), function () { go(-1); }), next = arrow('next', t('a11y.nextCard'), function () { go(1); });
        var sync = function () { var end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2; prev.hidden = track.scrollLeft < 3; next.hidden = end; v.card = end && track.scrollLeft > 2 ? v.cards.length - 1 : Math.round(track.scrollLeft / step); };
        track.addEventListener('scroll', function () { if (track.clientWidth) sync(); });
        track.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
        n.show = function (i) { track.scrollLeft = i * step; if (track.clientWidth) sync(); };
        return XL.add(n, [prev, next]);
      },
      update: function (n, v, o) {
        $$('.li-slide-hl', n).forEach(function (h, i) {
          var c = v.cards[i];
          h.title = c.headline;
          XL.fill(h, c.headline ? foldHeadline(c.headline, CONFIG.slide[o.device] - 24) : o.bare ? '' : empty(t('ph.card', { n: i + 1 })));
        });
        if (n.show) n.show(v.card);
      }
    },
    document: {
      key: function (v, o) { return ['doc', v.id, v.doc ? v.doc.id : 0, S.theme, o.bare, !!v.had.doc].join(); },
      build: function (v, o) {
        var d = v.doc || v.had.doc;
        var n = el('div', { class: 'li-media li-doc', id: o.live ? 'li-doc-view' : null }, v.doc ? el('div', { class: 'li-doc-page', role: 'img' }) : hole('doc', missing(v.had.doc, 'doc'), o));
        n.style.aspectRatio = d ? Math.max(0.7, d.w / d.h) + ' / 1' : '1.3 / 1';
        if (v.doc) {
          if (o.live) XL.add(n, [arrow('prev', t('a11y.prevPage'), function () { turn(-1); }), arrow('next', t('a11y.nextPage'), function () { turn(1); })]);
          n.appendChild(el('div', { class: 'li-doc-count' }));
        }
        return n;
      },
      update: function (n, v) {
        if (!v.doc) return;
        var page = $('.li-doc-page', n), of = { n: v.page, all: v.doc.pages };
        page.setAttribute('aria-label', t('a11y.page', of));
        $('.li-doc-count', n).textContent = v.page + ' / ' + v.doc.pages;
        var b = $$('.li-arrow', n);
        if (b.length) { b[0].hidden = v.page === 1; b[1].hidden = v.page === v.doc.pages; }
        if (n._page === v.page) return;
        n._page = v.page;
        var show = function (url) { if (n._page === of.n) page.style.backgroundImage = 'url("' + url + '")'; };
        if (v.doc.ready[v.page]) show(v.doc.ready[v.page]);
        else pageImage(v.doc, v.page).then(show, function () { /* one damaged page: the rest still works */ });
        if (v.page < v.doc.pages) pageImage(v.doc, v.page + 1).catch(function () { });
      }
    },
    video: {
      key: function (v, o) { return ['vid', v.id, v.video ? v.video.url : '', o.live ? '' : v.video && v.video.poster, o.device, S.theme, o.bare, !!v.had.video].join(); },
      build: function (v, o) {
        var m = v.video, d = m || v.had.video || { w: 16, h: 9 };
        var n = el('div', { class: 'li-media li-vid' + (m ? ' li-has' : ''), id: o.live ? 'li-video-view' : null }, m ? null : hole('video', missing(v.had.video, 'video'), o));
        n.style.aspectRatio = (o.device === 'desktop' ? Math.max(0.8, d.w / d.h) : d.w / d.h) + ' / 1';
        if (!m) return n;
        if (!o.live) {
          n.style.backgroundImage = 'url("' + (stills[v.id] || m.poster || '') + '")';
          return XL.add(n, el('span', { class: 'li-play' }, solid(PLAY, 26, '#ffffff')));
        }
        var vid = el('video', { src: m.url, loop: true, playsinline: true, preload: 'auto', 'aria-label': t('a11y.video') });
        vid.muted = true;
        var big = el('button', { type: 'button', class: 'li-play', 'data-k': 'play', onclick: toggle }), small = el('button', { type: 'button', class: 'li-vbtn', 'data-k': 'play2', onclick: toggle });
        var mute = el('button', { type: 'button', class: 'li-vbtn', 'data-k': 'mute', onclick: function () { vid.muted = !vid.muted; } });
        function toggle() { if (vid.paused) vid.play().catch(function () { }); else vid.pause(); if (this === big) small.focus({ preventScroll: true }); }
        function sync() {
          var p = vid.paused;
          big.hidden = !p; XL.fill(big, solid(PLAY, 26, '#ffffff')); big.setAttribute('aria-label', t('a11y.play'));
          XL.fill(small, solid(p ? PLAY : PAUSE, 18, '#ffffff')); small.setAttribute('aria-label', t(p ? 'a11y.play' : 'a11y.pause'));
          XL.fill(mute, icon(vid.muted ? 'muted' : 'sound', 18, '#ffffff', 2)); mute.setAttribute('aria-label', t(vid.muted ? 'a11y.unmute' : 'a11y.mute'));
        }
        ['play', 'pause', 'volumechange'].forEach(function (e) { vid.addEventListener(e, sync); });
        sync();
        if (!calm.matches) vid.play().catch(function () { });
        return XL.add(n, [vid, big, el('div', { class: 'li-vbar' }, small, mute)]);
      }
    },
    thought_leader: {
      key: function (v, o) { return ['tl', v.id, v.picture ? v.picture.url : '', !!v.had.picture, S.theme, o.bare].join(); },
      build: function (v, o) {
        var p = v.picture, h = !p && v.had.picture;
        if (!p && !h) return null;
        return el('div', { class: 'li-media li-pic', role: p ? 'img' : null, 'aria-label': p ? t('a11y.picture') : null, style: { aspectRatio: (p || h).w + ' / ' + (p || h).h, backgroundImage: p ? bg(p) : '', backgroundSize: '100% 100%' } }, p ? null : hole('image', missing(h, 'image'), o));
      }
    }
  };
  function wide(v) { return v.image.w / v.image.h > CONFIG.shapes[v.shape].w / CONFIG.shapes[v.shape].h; }
  function arrow(name, label, fn) { return el('button', { type: 'button', class: 'li-arrow li-' + name, 'data-k': name, 'aria-label': label, onclick: fn }, icon(name, 20, '#ffffff', 2.4)); }
  function turn(d) {
    var a = ad(), k = d > 0 ? 'next' : 'prev';
    a.page = Math.max(1, Math.min(a.doc.pages, a.page + d));
    render();
    var b = $('#li-doc-view .li-' + k); if (b && b.hidden) $('#li-doc-view .li-' + (d > 0 ? 'prev' : 'next')).focus({ preventScroll: true });
    XL.say(t('a11y.page', { n: a.page, all: a.doc.pages }));
  }
  function stopVideo(host) { $$('video', host).forEach(function (x) { x.pause(); }); }

  /* ---------- PDF: the library is only loaded once someone chooses a PDF ---------- */
  var pdfLib = null;
  function loadPdfLib() {
    var p = $('#fmt-document-panel');
    if (!pdfLib) {
      pdfLib = import(p.getAttribute('data-pdfjs')).then(function (lib) { lib.GlobalWorkerOptions.workerSrc = p.getAttribute('data-pdfjs-worker'); return lib; });
      pdfLib.catch(function () { pdfLib = null; });
    }
    return pdfLib;
  }
  function openPdf(file) {
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) return Promise.reject('type');
    if (file.size > CONFIG.doc.maxMB * 1048576) return Promise.reject('size');
    return Promise.all([loadPdfLib(), file.arrayBuffer()]).then(function (r) { return r[0].getDocument({ data: r[1], isEvalSupported: false }).promise; }).then(function (pdf) {
      return pdf.getPage(1).then(function (p) {
        var s = p.getViewport({ scale: 1 });
        return makeDoc(file.name, file.size / 1048576, pdf.numPages, s.width, s.height, function (n) {
          return pdf.getPage(n).then(function (page) {
            var one = page.getViewport({ scale: 1 }), view = page.getViewport({ scale: 1110 / one.width }), c = el('canvas');
            c.width = Math.round(view.width); c.height = Math.round(view.height);
            return page.render({ canvasContext: c.getContext('2d'), viewport: view }).promise.then(function () { page.cleanup(); return c; });
          });
        });
      });
    }).catch(function () { throw 'read'; });
  }
  function makeDoc(name, mb, pages, w, h, draw) { return { id: id(), name: name, mb: mb, pages: pages, w: w, h: h, draw: draw, jobs: {}, ready: {}, order: [] }; }
  function blobUrl(canvas) { return XL.blob(canvas).then(function (b) { return URL.createObjectURL(b); }); }
  function pageImage(doc, n) {
    if (!doc.jobs[n]) doc.jobs[n] = doc.draw(n).then(blobUrl).then(function (url) {
      doc.ready[n] = url; doc.order.push(n);
      if (doc.order.length > 40) { var old = doc.order.shift(); URL.revokeObjectURL(doc.ready[old]); delete doc.ready[old]; delete doc.jobs[old]; }
      return url;
    });
    return doc.jobs[n];
  }

  /* ---------- video stills: for the PNG and the side-by-side view ---------- */
  var stills = {};
  function still(video) {
    var k = Math.min(1, 1200 / video.videoWidth), c = el('canvas');
    c.width = Math.round(video.videoWidth * k); c.height = Math.round(video.videoHeight * k);
    c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    return c;
  }
  function poster(m) {
    return new Promise(function (ok) {
      var v = el('video', { preload: 'auto', playsinline: true });
      v.muted = true;
      v.onloadeddata = function () { v.currentTime = Math.min(0.1, (m.dur || 1) / 2); };
      v.onseeked = function () { blobUrl(still(v)).then(function (u) { m.poster = u; }).catch(function () { }).then(ok); };
      v.onerror = ok;
      setTimeout(ok, 4000);
      v.src = m.url;
    });
  }

  /* ---------- upload fields ---------- */
  var errors = {};                                        // refused files: "<ad or card id>.<field>" -> message
  var FILES = {
    image: { id: 'li-img-upload', accept: 'image/png,image/jpeg,image/gif', icon: 'image', track: 'image', open: function (f) { return XL.image(f, CONFIG.image); },
      set: function (v, m) { v.image = m; v.had.image = false; if (m) { v.shape = shapeOf(m) || nearest(m); v.fit = 'fit'; v.pos = 50; } },
      info: function (m) { return shapeOf(m) ? dec(shapeOf(m)) + ' ' + shapeWord(shapeOf(m)) : ratioName(m); } },
    logo: { id: 'li-logo-upload', accept: 'image/png,image/jpeg,image/gif', icon: 'image', track: 'logo', shared: true, open: function (f) { return XL.image(f, CONFIG.image); } },
    photo: { id: 'li-tl-photo', accept: 'image/png,image/jpeg,image/gif', icon: 'person', track: 'photo', open: function (f) { return XL.image(f, CONFIG.image); } },
    picture: { id: 'li-tl-image', accept: 'image/png,image/jpeg,image/gif', icon: 'image', track: 'image', optional: true, open: function (f) { return XL.image(f, CONFIG.image); } },
    doc: { id: 'li-doc-upload', accept: 'application/pdf,.pdf', icon: 'doc', track: 'pdf', slow: true, open: openPdf, set: function (v, m) { v.doc = m; v.had.doc = null; v.page = 1; }, info: function (m) { return t('pages', { n: num(m.pages) }); } },
    video: { id: 'li-video-upload', accept: 'video/mp4,video/quicktime,video/webm', icon: 'video', track: 'video', open: function (f) { return XL.video(f, CONFIG.video).then(function (m) { return poster(m).then(function () { return m; }); }); },
      set: function (v, m) { v.video = m; v.had.video = null; }, info: function (m) { return ratioName(m) + ' · ' + clock(m.dur); } }
  };
  function clock(s) { s = Math.round(isFinite(s) ? s : 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function mb(n) { return new Intl.NumberFormat(XL.lang, { maximumFractionDigits: n < 1 ? 2 : 1 }).format(Math.max(n, 0.01)) + ' ' + t('mb'); }
  function refusal(why, kind) { return t('no.' + (why === 'size' ? 'size' : why === 'type' ? { doc: 'pdf', video: 'video' }[kind] || 'image' : 'read'), { n: { doc: CONFIG.doc.maxMB, video: CONFIG.video.maxMB, card: CONFIG.cards.maxMB }[kind] || CONFIG.image.maxMB }); }
  function owner(kind) { return FILES[kind].shared ? S : ad(); }
  function errKey(kind) { return (FILES[kind].shared ? 'all' : ad().id) + '.' + kind; }

  function fileField(host, kind) {
    var F = FILES[kind], T = function (k) { return t('file.' + kind + '.' + k); }, hint = T('hint'), n = {};
    n.input = el('input', { type: 'file', id: F.id, accept: F.accept, 'aria-labelledby': F.id + '-l ' + F.id + '-p', 'aria-describedby': F.id + '-h ' + F.id + '-e' });
    n.zone = el('div', { class: 'dropzone' }, icon('upload', 20, '#067d73'), el('strong', { id: F.id + '-p', text: T('pick') }), el('span', { text: t(kind === 'image' || kind === 'picture' ? 'dropPaste' : 'drop') }), n.input);
    n.thumb = el('span', { class: 'li-thumb' }); n.name = el('b'); n.line = el('span', { class: 'li-file-line' });
    n.again = el('button', { type: 'button', class: 'btn-quiet', id: F.id + '-again', text: t('replace'), onclick: function () { n.input.click(); } });
    n.bar = el('div', { class: 'filebar', hidden: true }, n.thumb, el('span', { class: 'li-file-text' }, n.name, n.line), n.again,
      el('button', { type: 'button', class: 'btn-quiet', text: t('remove'), onclick: function () { delete errors[errKey(kind)]; change(function () { store(null); }); n.input.focus(); } }));
    n.err = el('p', { class: 'err', id: F.id + '-e' });
    XL.fill(host, el('label', { for: F.id, id: F.id + '-l' }, T('label'), F.optional || kind === 'logo' || kind === 'photo' ? el('span', { class: 'opt', text: ' (' + t('optional') + ')' }) : null), n.zone, n.bar, n.err, el('p', { class: 'hint', id: F.id + '-h', text: hint }));
    function store(m, v) { v = v || owner(kind); if (F.set) F.set(v, m); else { v[kind] = m; if (F.shared) S.hadLogo = false; else v.had[kind] = null; } }
    n.take = function (file) {
      var v = owner(kind), key = errKey(kind);
      delete errors[key];
      if (F.slow) { n.err.textContent = ''; n.zone.classList.add('li-busy'); $('strong', n.zone).textContent = t('opening'); XL.say(t('opening')); }
      return F.open(file).then(function (m) { store(m, v); XL.track('creative_added', { type: F.track, format: ad().format }); }, function (why) { errors[key] = refusal(why, kind); })
        .then(function () { n.zone.classList.remove('li-busy'); $('strong', n.zone).textContent = T('pick'); var had = document.activeElement === n.input; change(function () { }); if (had && !n.bar.hidden) n.again.focus({ preventScroll: true }); });
    };
    XL.dropzone(host, n.input, n.take);
    n.update = function () {
      var m = owner(kind)[kind], e = errors[errKey(kind)] || '';
      n.zone.hidden = !!m; n.bar.hidden = !m; n.err.textContent = e;
      if (!m) return;
      n.name.textContent = m.name;
      n.line.textContent = [kind === 'doc' ? '' : size(m) + ' px', F.info ? F.info(m) : '', mb(m.mb)].filter(Boolean).join(' · ');
      n.thumb.style.backgroundImage = kind === 'doc' ? '' : bg({ url: kind === 'video' ? m.poster || '' : m.url });
      XL.fill(n.thumb, kind === 'doc' ? icon('doc', 22, '#4a5568') : null);
    };
    return n;
  }
  var fields = {};
  $$('[data-file]').forEach(function (h) { var k = h.getAttribute('data-file'); fields[k] = fileField(h, k); });

  /* ---------- carousel editor ---------- */
  var rows = {}, cardList = $('#li-cards');
  function moving(file) {   // a GIF with more than one picture
    if (file.type !== 'image/gif') return Promise.resolve(false);
    return file.arrayBuffer().then(function (b) { for (var a = new Uint8Array(b), i = 0, n = 0; i < a.length - 8; i++) if (a[i] === 0x21 && a[i + 1] === 0xF9 && a[i + 2] === 4 && a[i + 7] === 0) n++; return n > 1; });
  }
  function takeCard(card, file) {
    delete errors[card.id + '.card'];
    return Promise.all([XL.image(file, CONFIG.cards), moving(file)]).then(function (r) { card.image = Object.assign(r[0], { moving: r[1] }); card.had = false; XL.track('creative_added', { type: 'image', format: 'carousel' }); }, function (why) { errors[card.id + '.card'] = refusal(why, 'card'); });
  }
  /* several files at once: empty cards first, then new ones */
  function takeCards(first, files) {
    var a = ad(), list = Array.prototype.slice.call(files), free = a.cards.filter(function (c) { return c !== first && !c.image; }), queue = [first];
    list.slice(1).forEach(function () { if (free.length) queue.push(free.shift()); else if (a.cards.length < CONFIG.cards.max) { var c = newCard(); a.cards.push(c); queue.push(c); } });
    Promise.all(queue.map(function (c, i) { return takeCard(c, list[i]); })).then(function () { change(function (v) { v.card = Math.max(0, v.cards.indexOf(first)); }); });
  }
  function cardRow(c) {
    var k = 'li-card-' + c.id, r = {};
    r.input = el('input', { type: 'file', id: k + '-f', accept: FILES.image.accept, multiple: true });
    r.pic = el('div', { class: 'dropzone li-card-pic' }, el('span', { class: 'li-card-add' }), r.input);
    r.title = el('b'); r.info = el('span', { class: 'hint' });
    r.moves = el('span', { class: 'li-card-moves' });
    r.del = el('button', { type: 'button', class: 'icon-btn', text: '×', onclick: function () { var i = ad().cards.indexOf(c), before = snap(); change(function (v) { v.cards.splice(i, 1); v.card = Math.min(v.card, v.cards.length - 1); }); XL.toast(t('cardGone', { n: i + 1 }), t('undo'), function () { S = before; render(); }); var next = rows[ad().cards[Math.min(i, ad().cards.length - 1)].id].del; (next.disabled ? $('#btn-card-add') : next).focus({ preventScroll: true }); } });
    r.clear = el('button', { type: 'button', class: 'li-text-btn', text: t('removeImage'), onclick: function () { change(function () { c.image = null; }); r.input.focus(); } });
    r.hl = el('input', { type: 'text', id: k + '-h', autocomplete: 'off', 'aria-describedby': k + '-c', placeholder: t('ph.cardInput'), oninput: function () { change(function (v) { c.headline = r.hl.value; v.card = v.cards.indexOf(c); }); }, onfocus: function () { showCard(c); } });
    r.count = el('span', { class: 'counter', id: k + '-c' });
    r.url = el('input', { type: 'url', id: k + '-u', inputmode: 'url', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'https://www.example.com', 'aria-describedby': k + '-e', oninput: function () { change(function (v) { c.url = r.url.value; v.card = v.cards.indexOf(c); }); }, onfocus: function () { showCard(c); } });
    r.err = el('p', { class: 'err', id: k + '-e' }); r.fileErr = el('p', { class: 'err' });
    r.node = el('li', { class: 'li-cardrow' },
      el('div', { class: 'li-card-top' }, r.moves, r.title, r.info, r.del),
      el('div', { class: 'li-card-body' }, el('div', { class: 'li-card-side' }, r.pic, r.clear), el('div', { class: 'li-card-fields' },
        el('div', { class: 'field' }, el('div', { class: 'hint-row' }, el('label', { for: k + '-h', class: 'lbl', text: t('cardHeadline') }), r.count), r.hl),
        el('div', { class: 'field' }, el('label', { for: k + '-u', text: t('cardUrl') }), r.url, r.err))),
      r.fileErr);
    XL.dropzone(r.pic, r.input, function (f, all) { if (all.length > 1) takeCards(c, all); else takeCard(c, f).then(function () { change(function (v) { v.card = v.cards.indexOf(c); }); }); });
    return r;
  }
  function showCard(c) { var a = ad(), i = a.cards.indexOf(c), n = $('#li-carousel-wrap'); a.card = i; if (n && n.show) n.show(i); }
  function moveCard(from, to) {
    if (to < 0 || to >= ad().cards.length || from === to) return;
    var c = ad().cards[from], dir = to > from ? 1 : 0;
    change(function (v) { XL.move(v.cards, from, to); v.card = to; });
    var b = $$('.move .icon-btn', rows[c.id].node); (b[dir].disabled ? b[1 - dir] : b[dir]).focus();
  }
  function drawCards(v) {
    var n = v.cards.length, now = v.cards.map(function (c) { return c.id; }).join();
    if (cardList._now !== now) {
      cardList._now = now;
      Object.keys(rows).forEach(function (k) { if (!v.cards.some(function (c) { return String(c.id) === k; })) { rows[k].node.remove(); delete rows[k]; } });
      v.cards.forEach(function (c, i) {
        var r = rows[c.id] || (rows[c.id] = cardRow(c)), label = t('card', { n: i + 1 });
        if (cardList.children[i] !== r.node) cardList.insertBefore(r.node, cardList.children[i] || null);
        r.title.textContent = label;
        r.input.setAttribute('aria-label', XL.pair(label, t('file.image.pick')));
        r.del.setAttribute('aria-label', t('cardRemove', { n: i + 1 })); r.del.disabled = n <= CONFIG.cards.min;
        XL.fill(r.moves, XL.moveButtons(i, n, label, moveCard));
      });
    }
    v.cards.forEach(function (c) {
      var r = rows[c.id], m = c.image, bad = c.url ? urlProblem(c.url) : '';
      put(r.hl, c.headline); put(r.url, c.url);
      XL.counter(r.count, count(c.headline), Object.assign({ input: r.hl }, CONFIG.limits.card));
      r.err.textContent = cap(bad); mark(r.url, bad);
      r.fileErr.textContent = errors[c.id + '.card'] || '';
      r.pic.classList.toggle('li-has', !!m); r.pic.style.backgroundImage = m ? bg(m) : '';
      XL.fill($('.li-card-add', r.pic), m ? null : icon('upload', 20, '#067d73'));
      r.info.textContent = m ? size(m) + ' px' : ''; r.clear.hidden = !m;
    });
    var add = $('#btn-card-add'); add.disabled = n >= CONFIG.cards.max;
  }
  $('#btn-card-add').addEventListener('click', function () { change(function (v) { v.cards.push(newCard()); v.card = v.cards.length - 1; }); XL.focusField('li-card-' + ad().cards[ad().cards.length - 1].id + '-f'); });   // not a text field: that would open the keyboard on phones
  XL.sortable(cardList, '.li-cardrow', moveCard);

  /* ---------- creative checks ---------- */
  var EMOJI = /(?:\p{RI}\p{RI}|[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?)*)/gu;
  function emojis(s) { return (s.match(EMOJI) || []).filter(function (e) { return /\p{Emoji_Presentation}|\uFE0F|\u20E3/u.test(e); }).length; }
  function urlProblem(u) {
    u = u.trim();
    if (!u) return t('chk.urlEmpty');
    if (!/^https?:\/\//i.test(u)) return t('chk.urlScheme');
    if (/\s/.test(u) || !XL.url(u)) return t('chk.urlBad');   // Chrome's URL parser lets a space in the host name pass
    return count(u) > CONFIG.limits.url.max ? t('chk.max', { n: num(CONFIG.limits.url.max) }) : '';
  }
  function checks(v, quick) {   // quick: errors only, for the tabs of the other versions
    var out = [], f = v.format, person = f === 'thought_leader';
    function add(level, field, label, msg) { out.push({ level: level, field: field, msg: label ? label + t('colon') + msg : msg }); }
    function length(field, label, text, lim) {
      var n = count(text);
      if (n > lim.max) add('error', field, label, t('chk.max', { n: num(lim.max) }));
      else {
        if (lim.doubt && n > lim.doubt) add('warn', field, label, t('chk.doubt', { n: num(lim.doubt) }));
        if (lim.rec && n > lim.rec) add('tip', field, label, t('chk.rec', { n: num(lim.rec) }));
      }
    }
    function refused(key, field, label) { if (errors[key]) add('error', field, label, errors[key]); }
    function at(kind) { return FILES[kind].id + (owner(kind)[kind] ? '-again' : ''); }
    function nothing(field, label) { add('tip', field, label, t('chk.nothing')); }
    var IMG = t('file.image.label'), VID = t('file.video.label'), DOC = t('file.doc.label'), INTRO = t('intro'), HL = t('headline'), URL_ = t('url');

    if (f === 'single_image') {
      refused(v.id + '.image', 'li-img-upload', IMG);
      if (v.image) {
        var own = shapeOf(v.image), min = CONFIG.shapes[own || nearest(v.image)].min;
        if (!own) add('warn', 'li-fit-shape', IMG, t('chk.shape', { r: ratioName(v.image), list: SHAPES.map(dec).join(', ') }));
        if (v.image.w < min[0] || v.image.h < min[1]) add('warn', at('image'), IMG, t('chk.small', { s: size(v.image), min: min[0] + ' × ' + min[1] }));
      } else if (!errors[v.id + '.image']) nothing('li-img-upload', IMG);
      if (mobileOnly(v)) add('tip', at('image'), IMG, t('chk.vertical', { s: dec(v.shape) }));
    }
    if (f === 'carousel') v.cards.forEach(function (c, i) {
      var label = t('card', { n: i + 1 }), k = 'li-card-' + c.id, bad = urlProblem(c.url);
      refused(c.id + '.card', k + '-f', label);
      if (!c.image) { if (!errors[c.id + '.card']) nothing(k + '-f', label + ', ' + t('imageWord')); }
      else {
        if (c.image.moving) add('error', k + '-f', label, t('chk.moving'));
        if (Math.abs(c.image.w / c.image.h - 1) > CONFIG.tolerance) add('warn', k + '-f', label, t('chk.square', { r: ratioName(c.image) }));
      }
      if (!c.headline.trim()) nothing(k + '-h', label + ', ' + t('headlineWord')); else length(k + '-h', label + ', ' + t('headlineWord'), c.headline, CONFIG.limits.card);
      if (bad) add('error', k + '-u', label, bad);
    });
    if (f === 'document') {
      refused(v.id + '.doc', 'li-doc-upload', DOC);
      if (v.doc && v.doc.pages > CONFIG.doc.pages) add('error', at('doc'), DOC, t('chk.pagesMax', { n: num(CONFIG.doc.pages) }));
      else if (v.doc && v.doc.pages >= CONFIG.doc.rec) add('tip', at('doc'), DOC, t('chk.pagesRec', { n: CONFIG.doc.rec }));
      if (!v.doc && !errors[v.id + '.doc']) nothing('li-doc-upload', DOC);
    }
    if (f === 'video') {
      refused(v.id + '.video', 'li-video-upload', VID);
      if (v.video) {
        var m = v.video, V = CONFIG.video;
        if (m.type !== V.accepted) add('error', at('video'), VID, t('chk.mp4'));
        if (m.mb * 1024 < V.minKB) add('error', at('video'), VID, t('chk.tiny', { n: V.minKB }));
        if (isFinite(m.dur) && (m.dur < V.min || m.dur > V.max)) add('error', at('video'), VID, t('chk.time'));
        if (!Object.keys(V.shapes).some(function (k) { return Math.abs(m.w / m.h / V.shapes[k] - 1) <= CONFIG.tolerance; })) add('warn', at('video'), VID, t('chk.shape', { r: ratioName(m), list: Object.keys(V.shapes).join(', ') }));
      } else if (!errors[v.id + '.video']) nothing('li-video-upload', VID);
    }
    if (person) {
      refused(v.id + '.photo', 'li-tl-photo', t('file.photo.label')); refused(v.id + '.picture', 'li-tl-image', t('file.picture.label'));
      if (!v.name.trim()) nothing('li-tl-name', t('name'));
      if (!v.post.trim()) nothing('li-tl-post', t('post')); else length('li-tl-post', t('post'), v.post, CONFIG.limits.post);
    } else {
      length('li-intro', INTRO, v.intro, CONFIG.limits.intro[f]);
      if (emojis(v.intro) > CONFIG.emoji) add('error', 'li-intro', INTRO, t('chk.emoji', { n: CONFIG.emoji }));
      if (f !== 'carousel') {
        if (!v.headline.trim()) add('tip', 'li-headline', '', t('chk.noHeadline')); else length('li-headline', HL, v.headline, CONFIG.limits.headline);
        var bad = urlProblem(v.url); if (bad) add('error', 'li-url', URL_, bad);
        if (f === 'single_image') length('li-desc', t('desc'), v.desc, CONFIG.limits.desc);
      }
      refused('all.logo', 'li-logo-upload', t('file.logo.label'));
      if (!S.logo) add('tip', 'li-logo-upload', '', t('chk.noLogo'));
    }
    var text = quick ? '' : person ? v.post : v.intro, cut = text ? foldText(text, width() - 32) : null;
    if (cut) add('tip', person ? 'li-tl-post' : 'li-intro', '', t('chk.fold', { s: cut.length > 160 ? cut.slice(0, 160) + '…' : cut }));
    return out;
  }

  /* ---------- render ---------- */
  function put(input, value) { if (input.value !== value) input.value = value; }
  function mark(input, bad) { if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
  var stage = $('#li-stage'), main = makeCard(true), host = $('#li-row'), minis = {};
  stage.appendChild(main.node);
  function width() { var room = stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft); return room > 100 ? Math.min(CONFIG.width[S.device], room) : CONFIG.width[S.device]; }

  function limited(name, text, lim) {
    var input = $('#li-' + name), n = count(text), msg = $('#li-' + name + '-msg'), over = n > lim.max, warn = !over && lim.rec && n > lim.rec;
    XL.counter($('#li-' + name + '-count'), n, Object.assign({ input: input }, lim));
    msg.className = over ? 'err' : 'hint' + (warn ? ' li-warn' : '');
    msg.textContent = over ? t('msg.max', { n: num(lim.max) }) : warn ? t('msg.rec', { n: num(lim.rec) }) : lim.rec && lim.rec < lim.max ? t('msg.both', { n: num(lim.rec), max: num(lim.max) }) : t('msg.upTo', { n: num(lim.max) });
  }
  function drawForm(v) {
    var f = v.format, lim = CONFIG.limits;
    $$('[data-for]').forEach(function (n) { n.hidden = n.getAttribute('data-for').split(' ').indexOf(f) < 0; });
    radio('fmt', f); radio('device', S.device); radio('theme', S.theme); radio('fit', v.fit);
    put($('#li-intro'), v.intro); put($('#li-headline'), v.headline); put($('#li-desc'), v.desc); put($('#li-url'), v.url);
    put($('#li-tl-name'), v.name); put($('#li-tl-title'), v.title); put($('#li-tl-post'), v.post);
    put($('#li-company'), S.company); $('#li-ad-lang').value = S.lang; $('#li-samples').checked = S.samples;
    drawCta(v);
    Object.keys(fields).forEach(function (k) { fields[k].update(); });
    limited('intro', v.intro, lim.intro[f] || lim.intro.single_image); limited('headline', v.headline, lim.headline); limited('desc', v.desc, lim.desc); limited('tl-post', v.post, lim.post);
    var bad = v.url ? urlProblem(v.url) : '';
    $('#li-url-err').textContent = cap(bad); mark($('#li-url'), bad);
    var odd = f === 'single_image' && v.image && !shapeOf(v.image);
    $('#li-fit').hidden = !odd;
    if (odd) { $('#li-fit-msg').textContent = t('fitMsg', { r: ratioName(v.image) }); $('#li-fit-shape').value = v.shape; $('#li-pos').hidden = v.fit !== 'crop'; put($('#li-pos-range'), String(v.pos)); }
    if (f === 'carousel') drawCards(v);
  }
  function radio(name, value) { $$('input[name=' + name + ']').forEach(function (r) { r.checked = r.value === value; }); }
  /* the list shows the page language, plus the word in the ad when the ad language differs */
  function drawCta(v) {
    var s = $('#li-cta');
    if (s._lang !== S.lang) {
      s._lang = S.lang;
      var page = CONFIG.ad[XL.lang] || CONFIG.ad.en;
      XL.fill(s, CONFIG.cta.map(function (c, i) { return el('option', { value: c, text: page.cta[i] + (page === CONFIG.ad[S.lang] ? '' : ' · ' + CONFIG.ad[S.lang].cta[i]) }); }));
    }
    s.value = v.cta;
  }
  function drawTabs() {
    var list = $('#ver-tabs'), n = S.list.length;
    if (list.children.length !== n) XL.fill(list, S.list.map(function (v, i) { return el('button', { type: 'button', role: 'tab', 'data-v': String(i), 'aria-controls': 'li-pane' }); }));
    S.list.forEach(function (v, i) {
      var b = list.children[i], on = i === S.cur, bad = i !== S.cur && checks(v, true).some(function (c) { return c.level === 'error'; });
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      XL.fill(b, t('version', { n: NUMBERS[i] }), bad ? el('span', { class: 'li-dot edit-only', title: t('verErr') }, el('span', { class: 'sr-only', text: t('verErr') })) : null);
    });
    $('#btn-dup').disabled = n >= CONFIG.versions; $('#btn-del').hidden = n < 2;
    document.body.classList.toggle('li-one', n < 2);
    var all = $('#li-png-what option[value=all]'); all.hidden = all.disabled = n < 2;
    if (n < 2 && $('#li-png-what').value === 'all') $('#li-png-what').value = S.device;
  }
  function drawNote(v) {
    var show = mobileOnly(v) && S.device === 'desktop';
    $('#li-note').hidden = !show;
    if (show) $('#li-note-text').textContent = t('note', { s: dec(v.shape) });
  }
  function drawCompare() {
    var many = S.list.length > 1;
    $('#li-compare').hidden = !many;
    if (!many) { XL.fill(host); minis = {}; return; }
    var keep = {};
    S.list.forEach(function (v, i) {
      var m = minis[v.id];
      if (!m) { m = { card: makeCard(false), title: el('b'), edit: el('button', { type: 'button', class: 'btn-quiet edit-only', text: t('edit') }) }; m.node = el('div', { class: 'li-mini' }, el('div', { class: 'li-mini-top' }, m.title, m.edit), m.card.node); }
      keep[v.id] = m;
      m.title.textContent = t('version', { n: NUMBERS[i] }); m.edit.setAttribute('aria-label', t('verEdit', { n: NUMBERS[i] })); m.edit.onclick = function () { go(i); XL.focusField(v.format === 'thought_leader' ? 'li-tl-post' : 'li-intro'); };
      m.node.classList.toggle('li-on', i === S.cur);
      if (host.children[i] !== m.node) host.insertBefore(m.node, host.children[i] || null);
      paint(m.card, v, { device: 'mobile', width: CONFIG.width.compare });
    });
    while (host.children.length > S.list.length) host.lastChild.remove();
    minis = keep;
  }
  function drawMain() { paint(main, ad(), { device: S.device, width: width(), live: true }); }
  function render() {
    var v = ad();
    stage.className = 'li-stage li-theme-' + S.theme + ' li-on-' + S.device;
    host.className = 'li-row li-theme-' + S.theme;
    drawForm(v); drawMain(); drawNote(v); drawCompare(); drawTabs();
    XL.checks($('#checks-panel'), checks(v));
  }

  /* ---------- events ---------- */
  function bind(sel, fn) { $(sel).addEventListener('input', function () { var x = this; change(function (v) { fn(v, x.type === 'checkbox' ? x.checked : x.value); }); }); }
  bind('#li-intro', function (v, x) { v.intro = x; }); bind('#li-headline', function (v, x) { v.headline = x; }); bind('#li-desc', function (v, x) { v.desc = x; }); bind('#li-url', function (v, x) { v.url = x; });
  bind('#li-cta', function (v, x) { v.cta = x; }); bind('#li-tl-name', function (v, x) { v.name = x; }); bind('#li-tl-title', function (v, x) { v.title = x; }); bind('#li-tl-post', function (v, x) { v.post = x; });
  bind('#li-company', function (v, x) { S.company = x; }); bind('#li-ad-lang', function (v, x) { S.lang = x; }); bind('#li-samples', function (v, x) { S.samples = x; });
  bind('#li-fit-shape', function (v, x) { v.shape = x; }); bind('#li-pos-range', function (v, x) { v.pos = +x; });
  function choose(name, fn) { $$('input[name=' + name + ']').forEach(function (r) { r.addEventListener('change', function () { if (r.checked) change(function (v) { fn(v, r.value); }); }); }); }
  choose('fmt', function (v, x) { v.format = x; v.open = false; XL.track('format_view', { format: x }); });
  choose('fit', function (v, x) { v.fit = x; });
  choose('theme', function (v, x) { S.theme = x; });
  choose('device', function (v, x) { setDevice(x); });
  function setDevice(x) { S.device = x; var w = $('#li-png-what'); if (w.value === 'desktop' || w.value === 'mobile') w.value = x; }
  $('#li-note-btn').addEventListener('click', function () { change(function () { setDevice('mobile'); }); $('#device-mobile').focus({ preventScroll: true }); });
  XL.fill($('#li-fit-shape'), SHAPES.map(function (s) { return el('option', { value: s, text: dec(s) + ' ' + shapeWord(s) }); }));

  /* versions */
  function snap() { return Object.assign({}, S, { list: S.list.map(function (v) { return Object.assign({}, v, { cards: v.cards.slice() }); }) }); }
  function go(i) { S.cur = Math.max(0, Math.min(S.list.length - 1, i)); render(); }
  XL.tabs($('#ver-tabs'), function (i) { go(+i); });
  $('#btn-dup').addEventListener('click', function () {
    if (S.list.length >= CONFIG.versions) return;
    S.list.splice(S.cur + 1, 0, copyAd(ad())); S.cur++;
    render(); draft.save();
    XL.track('version_added', { count: S.list.length }); XL.toast(t('verAdded', { n: NUMBERS[S.cur] }));
  });
  $('#btn-del').addEventListener('click', function () {
    var before = snap(), n = NUMBERS[S.cur];
    S.list.splice(S.cur, 1); go(Math.min(S.cur, S.list.length - 1)); draft.save();
    XL.toast(t('verGone', { n: n }), t('undo'), function () { S = before; render(); draft.save(); });
    $('#btn-dup').focus();
  });

  /* paste a picture anywhere on the page; pasted text is left alone, even when the clipboard also holds a picture of it */
  document.addEventListener('paste', function (e) { var c = e.clipboardData; if (c && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && Array.prototype.indexOf.call(c.types, 'text/plain') > -1) e.stopImmediatePropagation(); }, true);
  function creative(file) {
    var v = ad(), kind = { single_image: 'image', document: 'doc', video: 'video', thought_leader: 'picture' }[v.format];
    if (document.body.classList.contains('client-view')) return;
    if (kind) return fields[kind].take(file);
    var c = v.cards.filter(function (x) { return !x.image; })[0] || v.cards[v.card];
    takeCard(c, file).then(function () { change(function (a) { a.card = Math.max(0, a.cards.indexOf(c)); }); });
  }
  XL.onPaste(function (file) { if (ad().format !== 'document' && ad().format !== 'video') creative(file); });
  /* a file dropped on the preview is used too; anywhere else it must not replace the page */
  ['dragover', 'drop'].forEach(function (e) { window.addEventListener(e, function (ev) {
    if (ev.defaultPrevented || !ev.dataTransfer || Array.prototype.indexOf.call(ev.dataTransfer.types, 'Files') < 0) return;
    ev.preventDefault();
    if (e === 'drop' && ev.dataTransfer.files.length && stage.contains(ev.target)) creative(ev.dataTransfer.files[0]);
  }); });

  /* reset and example keep the view (device, theme, ad language), reset also keeps the format. Both can be undone. */
  function fresh() { return Object.assign(newState(), { lang: S.lang, device: S.device, theme: S.theme }); }
  function load(s) { S = s; errors = {}; render(); draft.save(); }
  $('#btn-reset').addEventListener('click', function () { var s = fresh(); s.list[0].format = ad().format; XL.reset(snap, load, s); });
  $('#btn-example').addEventListener('click', function () {
    var f = ad().format, before = isEmpty() ? null : snap();
    example(f).then(function (s) { load(s); XL.track('example_loaded', { format: f }); if (before) XL.toast(t('exampleDone'), t('undo'), function () { load(before); }); });
  });

  /* ---------- share, PNG, copy ---------- */
  $('#btn-share').addEventListener('click', function () { XL.shareLink(pack(), t('share_note')); });

  /* html2canvas draws background pictures at half the resolution of the PNG. In the export they become <img> elements in exactly the same place. */
  function sharpen(card) {
    return Promise.all($$('*', card).filter(function (n) { return /^url\("(blob|data):/.test(n.style.backgroundImage); }).map(function (n) {
      var im = new Image(), cs = getComputedStyle(n), W = n.clientWidth, H = n.clientHeight, how = cs.backgroundSize, at = cs.backgroundPosition.split(' ').map(parseFloat);
      im.src = n.style.backgroundImage.slice(5, -2);
      return im.decode().then(function () {
        var kx = W / im.naturalWidth, ky = H / im.naturalHeight, k = how === 'cover' ? Math.max(kx, ky) : Math.min(kx, ky), fill = how === '100% 100%';
        var w = fill ? W : im.naturalWidth * k, h = fill ? H : im.naturalHeight * k;
        Object.assign(im.style, { position: 'absolute', maxWidth: 'none', left: (W - w) * at[0] / 100 + 'px', top: (H - h) * at[1] / 100 + 'px', width: w + 'px', height: h + 'px' });
        if (cs.position === 'static') n.style.position = 'relative';
        n.style.overflow = 'hidden'; n.style.backgroundImage = 'none';
        n.insertBefore(im, n.firstChild);
      }).catch(function () { /* the background stays */ });
    }));
  }
  /* Every PNG is drawn from fresh cards at real size, off screen, without placeholders. */
  var busy = false;
  function exportPng(what) {
    var jobs = what === 'both' ? [[ad(), 'desktop'], [ad(), 'mobile']] : what === 'all' ? S.list.map(function (v) { return [v, S.device]; }) : [[ad(), what]];
    var box = el('div', { class: 'li-export li-theme-' + S.theme, 'aria-hidden': 'true' }), dark = S.theme === 'dark', live = $('#li-video-view video');
    if (busy) return Promise.resolve();
    busy = true;
    if (live && live.readyState > 1) try { stills[ad().id] = still(live).toDataURL('image/jpeg', 0.92); } catch (e) { /* the poster is used */ }
    document.body.appendChild(box);
    return Promise.all(jobs.map(function (j) { var v = j[0]; return v.format === 'document' && v.doc ? pageImage(v.doc, v.page).catch(function () { }) : null; })).then(function () {
      var nodes = jobs.map(function (j) {
        var c = makeCard(false);
        box.appendChild(c.node);
        paint(c, j[0], { device: j[1], width: CONFIG.width[j[1]], bare: true });
        return c.node;
      });
      return Promise.all(nodes.map(sharpen)).then(function () { return XL.png(nodes, 'linkedin-ad-' + what + '.png', { page: dark ? '#000000' : '#f4f2ee', dark: dark }); });
    }).then(function (b) { box.remove(); stills = {}; busy = false; return b; });
  }
  $('#btn-png-dl').addEventListener('click', function () { exportPng($('#li-png-what').value); });

  function copyRows() {
    var out = [];
    S.list.forEach(function (v, i) {
      var f = v.format, a = function (label, text) { out.push([t('version', { n: NUMBERS[i] }), t('fmt.' + f), label, text, count(text)]); };
      a(t('company'), S.company);
      if (f === 'thought_leader') { a(t('name'), v.name); a(t('title'), v.title); a(t('post'), v.post); return; }
      a(t('intro'), v.intro);
      if (f === 'carousel') { v.cards.forEach(function (c, n) { var l = t('card', { n: n + 1 }) + ', '; a(l + t('headlineWord'), c.headline); a(l + 'URL', c.url); }); return; }
      a(t('headline'), v.headline); a(t('ctaWord'), CONFIG.ad[S.lang].cta[CONFIG.cta.indexOf(v.cta)]); a(t('url'), v.url);
      if (f === 'single_image' && v.desc) a(t('desc'), v.desc);
    });
    return out;
  }
  $('#btn-csv').addEventListener('click', function () { XL.save('linkedin-ad-copy.csv', XL.csv([t('csv')].concat(copyRows())), 'text/csv;charset=utf-8'); });
  $('#btn-txt').addEventListener('click', function () {
    var last = '', text = copyRows().map(function (r) { var head = r[0] + ' (' + r[1] + ')', line = r[2] + t('colon') + r[3]; if (head === last) return line; line = (last ? '\n' : '') + head + '\n' + line; last = head; return line; }).join('\n');
    XL.save('linkedin-ad-copy.txt', '\uFEFF' + text + '\n');
  });

  /* ---------- example: a made-up company, pictures drawn here ---------- */
  function draw(w, h, name, fn) { var c = el('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
  function media(c, name) { return XL.blob(c).then(function (b) { return { url: URL.createObjectURL(b), w: c.width, h: c.height, type: 'image/png', mb: b.size / 1048576, name: name }; }); }
  function wrap(x, text, left, top, max, line) { var row = '', y = top; text.split(' ').forEach(function (w) { var next = row ? row + ' ' + w : w; if (row && x.measureText(next).width > max) { x.fillText(row, left, y); y += line; row = w; } else row = next; }); x.fillText(row, left, y); return y + line; }
  function back(x, w, h) { var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0d1b2a'); g.addColorStop(0.55, '#0b4f5c'); g.addColorStop(1, '#08a596'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.arc(w * 0.92, h * 0.08, h * 0.42, 0, 7); x.fill(); x.beginPath(); x.arc(w * 0.05, h * 1.02, h * 0.3, 0, 7); x.fill(); }
  function sheet(x, left, top, w, h, rows, done) {   // a paper list with ticks
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = w * 0.08; x.shadowOffsetY = w * 0.03; x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(left, top, w, h, w * 0.05); x.fill(); x.restore();
    x.fillStyle = '#0d1b2a'; x.beginPath(); x.roundRect(left + w * 0.1, top + h * 0.09, w * 0.5, h * 0.045, h * 0.02); x.fill();
    for (var i = 0; i < rows; i++) {
      var y = top + h * (0.24 + i * 0.68 / rows), r = w * 0.042;
      x.fillStyle = i < done ? '#08a596' : '#dfe6ec'; x.beginPath(); x.arc(left + w * 0.14, y, r, 0, 7); x.fill();
      if (i < done) { x.strokeStyle = '#ffffff'; x.lineWidth = r * 0.35; x.beginPath(); x.moveTo(left + w * 0.14 - r * 0.42, y); x.lineTo(left + w * 0.14 - r * 0.08, y + r * 0.36); x.lineTo(left + w * 0.14 + r * 0.46, y - r * 0.36); x.stroke(); }
      x.fillStyle = '#c3ced8'; x.beginPath(); x.roundRect(left + w * 0.24, y - h * 0.014, w * (i % 3 === 1 ? 0.46 : i % 3 ? 0.55 : 0.62), h * 0.028, h * 0.014); x.fill();
    }
  }
  var FONT = 'px Inter, "Segoe UI", Arial, sans-serif';
  function example(f) {
    var E = function (k) { return t('ex.' + k); }, s = fresh(), v = s.list[0], jobs = [];
    var keep = function (p, fn) { jobs.push(p.then(fn)); };
    v.format = f; s.company = E('company'); v.intro = E('intro'); v.headline = E('headline'); v.cta = 'Download'; v.url = 'https://www.example.com/checklist';
    keep(media(draw(256, 256, '', function (x) { x.fillStyle = '#0d1b2a'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#08bfad'; x.lineWidth = 30; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(62, 134); x.lineTo(108, 180); x.lineTo(196, 80); x.stroke(); }), 'logo.png'), function (m) { s.logo = m; });
    if (f === 'single_image') keep(media(draw(1200, 628, '', function (x, w, h) { back(x, w, h); x.fillStyle = '#ffffff'; x.font = '800 74' + FONT; var y = wrap(x, E('art'), 70, 235, 560, 84); x.font = '500 34' + FONT; x.fillStyle = 'rgba(255,255,255,.85)'; wrap(x, E('art2'), 72, y - 10, 540, 44); sheet(x, 740, 74, 380, 480, 6, 4); }), 'example.png'), function (m) { FILES.image.set(v, m); });
    if (f === 'carousel') {
      v.cards = [1, 2, 3].map(function (n) { var c = newCard(); c.headline = E('c' + n); c.url = 'https://www.example.com/checklist/' + n; return c; });
      v.cards.forEach(function (c, i) { keep(media(draw(1080, 1080, '', function (x, w, h) { back(x, w, h); x.fillStyle = '#ffffff'; x.font = '800 400' + FONT; x.fillText(String(i + 1), 80, 470); x.font = '700 76' + FONT; wrap(x, c.headline, 90, 640, 480, 90); sheet(x, 600, 190, 400, 700, 6, 2 * (i + 1)); }), 'card-' + (i + 1) + '.png'), function (m) { c.image = m; }); });
    }
    if (f === 'document') v.doc = makeDoc(E('file'), 0.4, 4, 1080, 1350, function (n) {
      return Promise.resolve(draw(1080, 1350, '', function (x, w, h) {
        if (n === 1) { back(x, w, h); x.fillStyle = '#ffffff'; x.font = '800 100' + FONT; wrap(x, E('art'), 90, 330, 800, 114); sheet(x, 90, 720, 480, 540, 5, 5); return; }
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#08a596'; x.fillRect(0, 0, w, 26); x.font = '800 220' + FONT; x.fillText(String(n - 1), 84, 300);
        x.fillStyle = '#0d1b2a'; x.font = '800 76' + FONT; var y = wrap(x, E('c' + (n - 1)), 90, 430, 900, 90); sheet(x, 90, y, 900, h - y - 90, 6, 6);
      }));
    });
    if (f === 'thought_leader') {
      v.name = E('person'); v.title = E('job'); v.post = E('post');
      keep(media(draw(256, 256, '', function (x) { var g = x.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, '#fec55c'); g.addColorStop(1, '#e58a4e'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.fillStyle = '#0d1b2a'; x.beginPath(); x.arc(128, 104, 46, 0, 7); x.fill(); x.beginPath(); x.ellipse(128, 236, 86, 70, 0, 0, 7); x.fill(); }), 'photo.png'), function (m) { v.photo = m; });
    }
    return Promise.all(jobs).then(function () { return s; });
  }

  /* ---------- start ---------- */
  $('#li-png-what').value = S.device;
  var seen = 0;
  if (window.ResizeObserver) new ResizeObserver(function () { var w = stage.clientWidth; if (w !== seen) { seen = w; if (w) drawMain(); } }).observe(stage);   // also when the Preview tab opens
  render();
  XL.shared().then(function (s) {
    if (s.broken) XL.toast(t('broken'), null, null, 7000);
    if (!s.data && !s.legacy) return draft.offer();
    linked = true;
    S = s.data ? (s.data._old ? fromOld(s.data) : unpack(s.data)) : fromOld(s.legacy);
    $('#li-png-what').value = S.device;
    XL.clientView();
    render();
  });
})();
