/* Google Ads Preview Tool. Page strings: _src/tools/google-ads-preview/*.json. Shared helpers: core.js (XL). */
(function () {
  'use strict';
  var $ = XL.$, $$ = XL.$$, el = XL.el, fill = XL.fill, t = XL.t;

  /* ---------- Google's limits and facts: the only place to change them. Checked December 2026 ---------- */
  var CONFIG = {
    headline: { max: 30, min: 3, most: 15, good: 8, slots: 3 },   // support.google.com/google-ads/answer/7684791
    description: { max: 90, min: 2, most: 4, slots: 2 },          // same page
    path: { max: 15 },                                            // support.google.com/google-ads/answer/1704389
    name: { max: 25 },                                            // support.google.com/adspolicy/answer/12499303
    logo: { side: 128, mb: 5 },                                   // same page: square, 128 x 128 or more, 5120 KB
    sitelink: { max: 25, line: 35, min: 2, most: 6 },             // support.google.com/google-ads/answer/2375416, and for the 35 developers.google.com/google-ads/api/reference/rpc/latest/SitelinkAsset
    callout: { max: 25, min: 2, most: 10 },                       // support.google.com/google-ads/answer/6079510
    snippet: { max: 25, min: 3, most: 10 },                       // support.google.com/google-ads/answer/6280012
    price: { max: 25, line: 25, min: 3, most: 8 },                // support.google.com/google-ads/answer/7065415
    promo: { max: 20 },                                           // third-party sources only. Google's help page 7367521 names no limit (23 December 2026)
    image: { mb: 5, '1': [300, 300], '1.91': [600, 314] },        // support.google.com/adspolicy/answer/10347108
    rating: { min: 3.5 },                                         // support.google.com/google-ads/answer/2375474
    currencies: 'USD EUR GBP SGD AED AUD KZT INR JPY BRL CAD CHF MXN PLN'.split(' '),
    width: { desktop: [520, 700], mobile: [376, 408] }            // drawn width in px: narrowest and widest before it is scaled down
  };
  var RULE = { h: CONFIG.headline, d: CONFIG.description };
  var VIEWS = { '32': { h: 3, d: 2 }, '21': { h: 2, d: 1 }, '11': { h: 1, d: 1 } };
  var ASSETS = 'name sitelinks callouts snippets price promo call location image rating'.split(' ');
  var HEADS = 'amenities brands courses degrees destinations hotels insurance models neighborhoods services shows styles types'.split(' ');
  var OCCASIONS = ('newyear chinese valentine women easter mother father labor school halloween singles black cyber christmas boxing ' +
    'ramadan fitr adha diwali hanukkah independence national season spring summer fall winter').split(' ');
  var UNITS = 'hour day night week month year'.split(' '), QUALIFIERS = ['from', 'up', 'avg'], KINDS = ['pct', 'amt', 'pctup', 'amtup'];

  /* ---------- words inside the ad, by ad language. Snippet headers are Google's own per language (answer/6280012).
     [..] is dropped when there is no item. heads and occ follow the order of HEADS and OCCASIONS. ---------- */
  var LABELS = {
    en: { locale: 'en-US', tag: 'Sponsored result', hide: 'Hide sponsored result', h: 'Headline {n}', d: 'Your description will appear here as you type.',
      call: 'Call', off: '{v} off[ {i}]', up: 'Up to {v} off[ {i}]', pair: '{a}: {b}', code: 'Code: {v}', over: 'On orders over {v}',
      range: 'Valid {a} - {b}', until: 'Valid until {b}', since: 'Valid from {a}', q: { from: 'From {v}', up: 'Up to {v}', avg: 'Average {v}' },
      u: { hour: '/hour', day: '/day', night: '/night', week: '/week', month: '/month', year: '/year' },
      heads: 'Amenities|Brands|Courses|Degree programs|Destinations|Featured hotels|Insurance coverage|Models|Neighborhoods|Service catalog|Shows|Styles|Types',
      occ: 'New Year\'s|Chinese New Year|Valentine\'s Day|Women\'s Day|Easter|Mother\'s Day|Father\'s Day|Labor Day|Back to School|Halloween|Singles\' Day|Black Friday|Cyber Monday|Christmas|Boxing Day|Ramadan|Eid al-Fitr|Eid al-Adha|Diwali|Hanukkah|Independence Day|National Day|End of Season|Spring Sale|Summer Sale|Fall Sale|Winter Sale' },
    de: { locale: 'de-DE', tag: 'Gesponsertes Ergebnis', hide: 'Gesponsertes Ergebnis ausblenden', h: 'Anzeigentitel {n}', d: 'Ihre Textzeile erscheint hier, während Sie tippen.',
      call: 'Anrufen', off: '{v} Rabatt[ auf {i}]', up: 'Bis zu {v} Rabatt[ auf {i}]', pair: '{a}: {b}', code: 'Code: {v}', over: 'Bei Bestellungen über {v}',
      range: 'Gültig {a} - {b}', until: 'Gültig bis {b}', since: 'Gültig ab {a}', q: { from: 'Ab {v}', up: 'Bis zu {v}', avg: 'Durchschnittlich {v}' },
      u: { hour: '/Stunde', day: '/Tag', night: '/Nacht', week: '/Woche', month: '/Monat', year: '/Jahr' },
      heads: 'Ausstattung|Marken|Kurse|Studiengänge|Reiseziele|Vorgestellte Hotels|Versicherungsleistung|Modelle|Viertel|Dienstleistungskatalog|Serien|Stile|Typen',
      occ: 'Neujahr|Chinesisches Neujahr|Valentinstag|Frauentag|Ostern|Muttertag|Vatertag|Tag der Arbeit|Schulanfang|Halloween|Singles Day|Black Friday|Cyber Monday|Weihnachten|Boxing Day|Ramadan|Zuckerfest|Opferfest|Diwali|Chanukka|Unabhängigkeitstag|Nationalfeiertag|Saisonende|Frühlings-Sale|Sommer-Sale|Herbst-Sale|Winter-Sale' },
    es: { locale: 'es-ES', tag: 'Resultado patrocinado', hide: 'Ocultar resultado patrocinado', h: 'Título {n}', d: 'Tu descripción aparecerá aquí mientras escribes.',
      call: 'Llamar', off: '{v} de descuento[ en {i}]', up: 'Hasta {v} de descuento[ en {i}]', pair: '{a}: {b}', code: 'Código: {v}', over: 'En pedidos superiores a {v}',
      range: 'Válido del {a} al {b}', until: 'Válido hasta el {b}', since: 'Válido desde el {a}', q: { from: 'Desde {v}', up: 'Hasta {v}', avg: 'De media {v}' },
      u: { hour: '/hora', day: '/día', night: '/noche', week: '/semana', month: '/mes', year: '/año' },
      heads: 'Servicios|Marcas|Cursos|Carreras universitarias|Destinos|Hoteles destacados|Cobertura de seguro|Modelos|Barrios|Catálogo de servicios|Programas|Estilos|Tipos',
      occ: 'Año Nuevo|Año Nuevo chino|San Valentín|Día de la Mujer|Semana Santa|Día de la Madre|Día del Padre|Día del Trabajo|Vuelta al cole|Halloween|Día del Soltero|Black Friday|Cyber Monday|Navidad|Boxing Day|Ramadán|Eid al-Fitr|Eid al-Adha|Diwali|Janucá|Día de la Independencia|Fiesta Nacional|Fin de temporada|Rebajas de primavera|Rebajas de verano|Rebajas de otoño|Rebajas de invierno' },
    fr: { locale: 'fr-FR', tag: 'Résultat sponsorisé', hide: 'Masquer le résultat sponsorisé', h: 'Titre {n}', d: 'Votre description s\'affichera ici au fil de la saisie.',
      call: 'Appeler', off: '{v} de remise[ sur {i}]', up: 'Jusqu\'à {v} de remise[ sur {i}]', pair: '{a}\u00a0: {b}', code: 'Code\u00a0: {v}', over: 'Pour toute commande supérieure à {v}',
      range: 'Valable du {a} au {b}', until: 'Valable jusqu\'au {b}', since: 'Valable à partir du {a}', q: { from: 'À partir de {v}', up: 'Jusqu\'à {v}', avg: 'En moyenne {v}' },
      u: { hour: '/heure', day: '/jour', night: '/nuit', week: '/semaine', month: '/mois', year: '/an' },
      heads: 'Équipements|Marques|Cours|Programmes d\'études|Destinations|Sélection d\'hôtels|Couverture d\'assurance|Modèles|Quartiers|Catalogue de services|Émissions|Styles|Types',
      occ: 'Nouvel An|Nouvel An chinois|Saint-Valentin|Journée des droits des femmes|Pâques|Fête des Mères|Fête des Pères|Fête du Travail|Rentrée scolaire|Halloween|Fête des célibataires|Black Friday|Cyber Monday|Noël|Boxing Day|Ramadan|Aïd el-Fitr|Aïd el-Adha|Diwali|Hanoucca|Fête de l\'Indépendance|Fête nationale|Fin de saison|Offres de printemps|Soldes d\'été|Offres d\'automne|Soldes d\'hiver' },
    pt: { locale: 'pt-BR', tag: 'Resultado patrocinado', hide: 'Ocultar resultado patrocinado', h: 'Título {n}', d: 'Sua descrição vai aparecer aqui enquanto você digita.',
      call: 'Ligar', off: '{v} de desconto[ em {i}]', up: 'Até {v} de desconto[ em {i}]', pair: '{a}: {b}', code: 'Código: {v}', over: 'Em pedidos acima de {v}',
      range: 'Válido de {a} a {b}', until: 'Válido até {b}', since: 'Válido a partir de {a}', q: { from: 'A partir de {v}', up: 'Até {v}', avg: 'Em média {v}' },
      u: { hour: '/hora', day: '/dia', night: '/noite', week: '/semana', month: '/mês', year: '/ano' },
      heads: 'Comodidades|Marcas|Cursos|Cursos de graduação|Destinos|Hotéis em destaque|Cobertura do seguro|Modelos|Bairros|Catálogo de serviços|Programas|Estilos|Tipos',
      occ: 'Ano-Novo|Ano-Novo Chinês|Dia dos Namorados|Dia da Mulher|Páscoa|Dia das Mães|Dia dos Pais|Dia do Trabalho|Volta às aulas|Halloween|Dia dos Solteiros|Black Friday|Cyber Monday|Natal|Boxing Day|Ramadã|Eid al-Fitr|Eid al-Adha|Diwali|Hanucá|Dia da Independência|Dia Nacional|Fim de estação|Promoção de primavera|Promoção de verão|Promoção de outono|Promoção de inverno' },
    ru: { locale: 'ru-RU', tag: 'Рекламный результат', hide: 'Скрыть рекламный результат', h: 'Заголовок {n}', d: 'Здесь появится ваше описание по мере ввода.',
      call: 'Позвонить', off: 'Скидка {v}[ на {i}]', up: 'Скидка до {v}[ на {i}]', pair: '{a}: {b}', code: 'Промокод: {v}', over: 'При заказе от {v}',
      range: 'Действует с {a} по {b}', until: 'Действует до {b}', since: 'Действует с {a}', q: { from: 'От {v}', up: 'До {v}', avg: 'В среднем {v}' },
      u: { hour: '/час', day: '/день', night: '/ночь', week: '/нед.', month: '/мес.', year: '/год' },
      heads: 'Удобства|Бренды|Курсы|Программы обучения|Места|Рекомендуемые отели|Страховая защита|Модели|Районы|Услуги|Шоу|Стили|Типы',
      occ: 'Новый год|Китайский Новый год|День святого Валентина|8 Марта|Пасха|День матери|День отца|День труда|Снова в школу|Хэллоуин|День холостяков|Чёрная пятница|Киберпонедельник|Рождество|День подарков|Рамадан|Ураза-байрам|Курбан-байрам|Дивали|Ханука|День независимости|Национальный праздник|Конец сезона|Весенняя распродажа|Летняя распродажа|Осенняя распродажа|Зимняя распродажа' }
  };
  Object.keys(LABELS).forEach(function (k) { LABELS[k].heads = LABELS[k].heads.split('|'); LABELS[k].occ = LABELS[k].occ.split('|'); });
  var UI = LABELS[XL.lang] || LABELS.en;

  /* ---------- state. S is everything that travels in a link or a draft, M holds the uploads, which cannot ---------- */
  var BLANK = {
    name: { on: false, t: '' }, sitelinks: { on: false }, callouts: { on: false }, snippets: { on: false, head: 'types' }, price: { on: false, cur: 'USD', q: '' },
    promo: { on: false, occ: '', kind: 'pct', v: '', cur: 'USD', item: '', cond: '', code: '', min: '', from: '', to: '' },
    call: { on: false, t: '' }, location: { on: false, t: '' }, image: { on: false, r: '1', x: 50, y: 50 }, rating: { on: false, v: '', n: '' }
  };
  var ITEMS = { // repeated parts: an empty item, how many show first, how many are allowed
    sitelinks: { item: { t: '', a: '', b: '' }, first: 2, most: CONFIG.sitelink.most },
    callouts: { item: { t: '' }, first: 2, most: CONFIG.callout.most },
    snippets: { item: { t: '' }, first: 3, most: CONFIG.snippet.most },
    price: { item: { t: '', l: '', p: '', u: '' }, first: 3, most: CONFIG.price.most }
  };
  var S, M = {}, ids = 0, seen = [], at = 0;
  var ui = { url: false, file: {} };                         // messages that are not copy: URL error, upload errors

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function one(v, list, other) { return list.indexOf(v) >= 0 ? v : other; }
  /* the keys and types of tpl, with the values of v where they fit */
  function like(tpl, v) {
    var o = {}; v = obj(v);
    Object.keys(tpl).forEach(function (k) {
      var d = tpl[k], x = has(v, k) ? v[k] : undefined;
      o[k] = typeof d === 'boolean' ? x === true : typeof d === 'number' ? (typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(100, x)) : d)
        : typeof x === 'string' ? x.slice(0, 5000) : typeof x === 'number' ? String(x) : d;
    });
    return o;
  }
  function lines(list, rule, first) {
    var out = (Array.isArray(list) ? list : []).slice(0, rule.most).map(function (x) {
      x = Array.isArray(x) ? x : [x];
      return { id: ++ids, t: typeof x[0] === 'string' ? x[0].slice(0, 5000) : '', pin: one(x[1], [1, 2, 3].slice(0, rule.slots), 0) };
    });
    while (out.length < first) out.push({ id: ++ids, t: '', pin: 0 });
    return out;
  }
  /* Links and drafts are untrusted: only known keys, known choices and plain text get in. */
  function clean(d) {
    d = obj(d);
    var s = like({ url: '', host: '', p1: '', p2: '', kw: '', camp: '', group: '', lang: '', view: '', dev: '', dark: false }, d), a = obj(d.a);
    s.lang = one(s.lang, Object.keys(LABELS), XL.lang);
    s.view = one(s.view, Object.keys(VIEWS), '32');
    s.dev = one(s.dev, ['desktop', 'mobile'], window.matchMedia('(max-width: 860px)').matches ? 'mobile' : 'desktop');
    s.host = hostOf(s.url) || (s.url.trim() ? hostOf(s.host) : '');
    s.h = lines(d.h, RULE.h, 3); s.d = lines(d.d, RULE.d, 2);
    var pick = function (k, list) { return (Array.isArray(list) ? list : []).slice(0, 3).map(function (i) { return typeof i === 'number' && s[k][i] ? s[k][i].id : 0; }); };
    s.mix = Array.isArray(d.mix) ? { h: pick('h', d.mix[0]), d: pick('d', d.mix[1]) } : null;
    s.a = {};
    ASSETS.forEach(function (k) {
      var x = obj(a[k]), o = s.a[k] = like(BLANK[k], x), it = ITEMS[k];
      if (!it) return;
      o.items = (Array.isArray(x.items) ? x.items : []).slice(0, it.most).map(function (i) { return like(it.item, i); });
      while (o.items.length < it.first) o.items.push(like(it.item));
    });
    s.a.snippets.head = one(s.a.snippets.head, HEADS, 'types');
    s.a.price.cur = one(s.a.price.cur, CONFIG.currencies, 'USD'); s.a.price.q = one(s.a.price.q, QUALIFIERS, '');
    s.a.price.items.forEach(function (i) { i.u = one(i.u, UNITS, ''); });
    var p = s.a.promo;
    p.occ = one(p.occ, OCCASIONS, ''); p.kind = one(p.kind, KINDS, 'pct'); p.cur = one(p.cur, CONFIG.currencies, 'USD'); p.cond = one(p.cond, ['code', 'min'], '');
    s.a.image.r = one(s.a.image.r, ['1', '1.91'], '1');
    return s;
  }
  function place(k, id) { return S[k].findIndex(function (x) { return x.id === id; }); }
  function pack(mine) {                                       // mine: with the campaign names, for the draft on this device only
    var o = JSON.parse(JSON.stringify(S));
    ['h', 'd'].forEach(function (k) { o[k] = S[k].map(function (x) { return [x.t, x.pin]; }); });
    o.mix = S.mix && ['h', 'd'].map(function (k) { return S.mix[k].map(function (id) { return place(k, id); }); });
    if (!mine) { delete o.camp; delete o.group; }
    return o;
  }
  function anyText(x) { return typeof x === 'string' ? !!x.trim() : x && typeof x === 'object' ? Object.keys(x).some(function (k) { return anyText(x[k]); }) : false; }
  function hasCopy() {
    var a = S.a;
    return anyText([S.url, S.p1, S.p2, S.kw, S.h.map(function (x) { return x.t; }), S.d.map(function (x) { return x.t; }), a.name.t, a.sitelinks.items, a.callouts.items, a.snippets.items,
      a.price.items, a.promo.v, a.promo.item, a.promo.code, a.promo.min, a.call.t, a.location.t, a.rating.v, a.rating.n]);
  }
  function load(d) { S = clean(d); seen = []; at = 0; ui = { url: !!S.url.trim() && !XL.url(S.url), file: {} }; render(); }
  function snap() { return { d: pack(true), m: Object.assign({}, M) }; }
  function restore(s) { M = Object.assign({}, s.m); load(s.d); draft.save(); }
  function undoable(msg, change) {
    var before = snap(); change(); render(true);
    XL.toast(msg, t('undo'), function () { restore(before); });
  }
  var draft = XL.draft('google', function () { return hasCopy() ? pack(true) : null; }, load);

  /* ---------- text ---------- */
  function shown(s) { return String(s).replace(/\{\s*keyword\s*:([^{}]*)\}/gi, '$1').trim(); }   // {KeyWord:Default text} shows and counts its default text
  function same(s) { return shown(s).toLowerCase().replace(/\s+/g, ' '); }                      // two texts with the same value are one asset
  function size(s) { return XL.len(shown(s)); }
  function hostOf(v) { return XL.url(v) ? v.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split(/[\/?#]/)[0].split('@').pop().split(':')[0].toLowerCase() : ''; }
  function fold(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function say(s, v) { return s.replace(/\[([^\]]*)\]/g, v.i ? '$1' : '').replace(/\{(\w)\}/g, function (m, k) { return v[k]; }); }
  /* "1,234.50", "1.234,50" and "49,90" all work */
  function num(s) {
    s = String(s).replace(/[^\d.,]/g, '');
    if (!/\d/.test(s)) return null;
    var cut = Math.max(s.lastIndexOf('.'), s.lastIndexOf(',')), dec = cut >= 0 && (s.length - cut !== 4 || /\..*,|,.*\./.test(s));
    return parseFloat((dec ? s.slice(0, cut) : s).replace(/[.,]/g, '') + '.' + ((dec && s.slice(cut + 1)) || '0'));
  }
  function money(s, cur, short) {
    var n = num(s), o = { style: 'currency', currency: cur };
    if (n === null || isNaN(n)) return '';
    if (short && n % 1 === 0) o.minimumFractionDigits = o.maximumFractionDigits = 0;
    return new Intl.NumberFormat(LABELS[S.lang].locale, o).format(n);
  }
  function day(iso) {
    var d = new Date(iso + 'T00:00:00Z'), o = { day: 'numeric', month: 'short', timeZone: 'UTC' };
    if (!iso || isNaN(d)) return '';
    if (d.getUTCFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return new Intl.DateTimeFormat(LABELS[S.lang].locale, o).format(d);
  }
  function stars(s) { var n = parseFloat(String(s).replace(',', '.')); return n >= 1 && n <= 5 ? n : null; }

  /* ---------- combinations. Pinned copy stays in its position, nothing appears twice in one ad ---------- */
  function filled(k) {
    return S[k].filter(function (x) { return shown(x.t); }).map(function (x) { return { id: x.id, pin: x.pin, t: shown(x.t), key: same(x.t) }; });
  }
  function fits(all, p, used) {
    var here = all.filter(function (x) { return x.pin === p; });
    return (here.length ? here : all.filter(function (x) { return !x.pin; })).filter(function (x) { return used.indexOf(x.key) < 0; });
  }
  function build(k, choose) {
    var all = filled(k), used = [], out = [];
    for (var p = 1; p <= RULE[k].slots; p++) {
      var from = fits(all, p, used), x = from.length ? choose(from, p - 1) : null;
      if (x) used.push(x.key);
      out.push(x ? x.id : 0);
    }
    return out;
  }
  /* what is on screen: the chosen combination, repaired where copy or pins have changed since */
  function now() {
    var keep = function (k) {
      var m = S.mix ? S.mix[k] : [];
      return build(k, function (from, i) {
        return from.find(function (x) { return x.id === m[i]; }) || from.find(function (x) { return m.indexOf(x.id) < 0; }) || from[0];
      });
    };
    return { h: keep('h'), d: keep('d') };
  }
  function mark(m) { var v = VIEWS[S.view]; return m.h.slice(0, v.h) + '/' + m.d.slice(0, v.d); }
  function ways(k) {                                          // how many different sets the copy and pins allow
    var all = filled(k), n = VIEWS[S.view][k];
    return (function go(p, used) {
      var from = fits(all, p, used);
      if (p === n) return from.length || 1;
      return from.length ? from.reduce(function (sum, x) { return sum + go(p + 1, used.concat(x.key)); }, 0) : go(p + 1, used);
    })(1, []);
  }
  function shuffle() {
    var any = function (from) { return from[Math.floor(Math.random() * from.length)]; }, was = now(), old = mark(was), known = seen.map(mark), m, i = 0;
    do m = { h: build('h', any), d: build('d', any) }; while (++i < 300 && (mark(m) === old || (i < 200 && known.indexOf(mark(m)) >= 0)));
    if (mark(m) === old) return;
    if (!seen.length) seen.push(was);
    seen.push(m); at = seen.length - 1; S.mix = m;
    XL.track('shuffle'); render(true);
  }
  function step(n) { if (seen[at + n]) { at += n; S.mix = seen[at]; render(true); } }
  /* show the line being edited, if its pin and the view allow it */
  function reveal(k, id) {
    var m = now(), n = VIEWS[S.view][k], all = filled(k), x = all.find(function (y) { return y.id === id; });
    if (!x || m[k].slice(0, n).indexOf(id) >= 0) return;
    var p = x.pin;
    for (var i = n; !p && i > 0; i--) if (!all.some(function (y) { return y.pin === i; })) p = i;
    if (p && p <= n) { m[k][p - 1] = id; S.mix = m; }
  }
  /* blocked: copy that can never show because every position is pinned. empty: a position nothing can fill */
  function pinTrouble(k) {
    var all = filled(k), free = all.filter(function (x) { return !x.pin; }), open = [];
    for (var p = 1; p <= RULE[k].slots; p++) if (!all.some(function (x) { return x.pin === p; })) open.push(p);
    return { blocked: open.length ? [] : free.map(function (x) { return place(k, x.id) + 1; }), empty: all.length >= RULE[k].min ? open[free.length] || 0 : 0 };
  }

  /* ---------- form parts. A control carries its state access in _f, so render() can sync and count all of them ---------- */
  function field(o) {
    var key = o.id.slice(2), wide = o.area, hints = [];
    if (o.max) hints.push('cnt-' + key, 'err-' + key);
    if (o.hint) hints.push('hint-' + key);
    var n = el(wide ? 'textarea' : 'input', { id: o.id, type: wide ? null : o.type || 'text', rows: wide ? 2 : null, placeholder: o.ph, inputmode: o.mode, autocomplete: 'off', 'aria-describedby': hints.join(' ') || null });
    n._f = o;
    return el(o.tag || 'div', { class: 'field' + (o.cls ? ' ' + o.cls : ''), id: o.box },
      el('div', { class: 'gp-lab' },
        el('label', { class: 'lbl', for: o.id }, o.short ? [el('span', { class: 'sr-only', text: o.label }), el('span', { 'aria-hidden': 'true', text: o.short })] : o.label),
        o.max && el('span', { class: 'counter', id: 'cnt-' + key }), o.tools),
      n, o.max && el('p', { class: 'err', id: 'err-' + key }), o.hint && el('p', { class: 'hint', id: 'hint-' + key, text: o.hint }));
  }
  function choice(o) {
    var n = el('select', { id: o.id }, o.options.map(function (x) { return el('option', { value: x[0], text: x[1] }); }));
    n._f = o;
    return el('div', { class: 'field' }, el('div', { class: 'gp-lab' }, el('label', { class: 'lbl', for: o.id, text: o.label })), n);
  }
  function bound(o, k) { return { get: function () { return o[k]; }, set: function (v) { o[k] = v; } }; }
  function icon(name, px, color, width) {
    var d = {
      globe: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
      search: 'M3 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0M21 21l-4.35-4.35', dots: 'M12 5.5v.01M12 12v.01M12 18.5v.01',
      tag: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7v.01',
      phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
      pin: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0', up: 'M18 15l-6-6-6 6', right: 'M9 18l6-6-6-6',
      image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 8.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M21 15l-5-5L5 21',
      hold: 'M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
      signal: 'M4 20v-3M10 20v-7M16 20V9M22 20V4', battery: 'M3 7h15a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM23 11v2M4 10v4M8 10v4M12 10v4M16 10v4'
    }[name];
    /* the margin around the drawing keeps html2canvas from shaving a pixel off in the PNG */
    return el('svg', { width: px, height: px, viewBox: '-2 -2 28 28', fill: 'none', stroke: color || 'currentColor', 'stroke-width': width || 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' }, el('path', { d: d }));
  }
  /* rebuild a list only when its rows change, so typing never loses the cursor */
  function part(box, key, make) { if (box._key !== key) { box._key = key; fill(box, make()); } }
  function removeButton(label, fn) { return el('button', { type: 'button', class: 'icon-btn gp-x', 'aria-label': XL.pair(t('remove'), label), text: '×', onclick: fn }); }

  function rows(k) {
    return S[k].map(function (x, i) {
      var n = i + 1, label = t(k, { n: n }), list = S[k];
      var pin = el('select', { class: 'gp-pin', title: t('pinFor', { f: label }), 'aria-label': t('pinFor', { f: label }) }, [0, 1, 2, 3].slice(0, RULE[k].slots + 1).map(function (p) { return el('option', { value: p, text: p ? t('pos', { n: p }) : t('any') }); }));
      pin._f = { get: function () { return String(x.pin); }, set: function (v) { x.pin = +v; reveal(k, x.id); } };
      return field({ tag: 'li', cls: 'gp-row', box: 'fg-' + k + n, id: 'f-' + k + n, label: label, area: k === 'd', max: RULE[k].max, get: function () { return x.t; }, set: function (v) { x.t = v; reveal(k, x.id); },
        tools: el('span', { class: 'gp-tools' }, el('span', { class: 'gp-pinbox' }, icon('hold', 17), pin), XL.moveButtons(i, list.length, label, mover(k)),
          list.length > RULE[k].min && removeButton(label, function () {
            S[k].splice(i, 1); render(true);
            $('#f-' + k + Math.max(1, Math.min(n, S[k].length))).focus();
          })) });
    });
  }
  function mover(k) {
    return function (from, to) {
      if (!XL.move(S[k], from, to)) return;
      S.mix = null; render(true);
      var b = $$('#fg-' + k + (to + 1) + ' .move .icon-btn'), i = to < from ? 0 : 1;
      (b[i].disabled ? b[1 - i] : b[i]).focus();
      XL.say(t('moved', { f: t(k, { n: from + 1 }), n: to + 1 }));
    };
  }
  function addLine(k) { S[k].push({ id: ++ids, t: '', pin: 0 }); render(true); $('#f-' + k + S[k].length).focus(); }

  function itemList(k, draw) {
    var o = S.a[k], it = ITEMS[k];
    return [o.items.map(function (x, i) {
      var id = 'f-' + k + '-' + (i + 1), label = t('a.' + k + '1', { n: i + 1 });
      return draw(x, id, label, o.items.length > it.first && removeButton(label, function () { o.items.splice(i, 1); render(true); $('#f-' + k + '-' + Math.min(i + 1, o.items.length) + '-t').focus(); }), i + 1);
    }), o.items.length < it.most && el('button', { type: 'button', class: 'btn-add', id: 'add-' + k, text: '+ ' + t('a.' + k + 'Add'), onclick: function () { o.items.push(like(it.item)); render(true); $('#f-' + k + '-' + o.items.length + '-t').focus(); } })];
  }
  function mini(k, max) {
    return function () {
      return itemList(k, function (x, id, label, x2, n) { return field(Object.assign({ cls: 'gp-mini', id: id + '-t', label: label, short: n + '.', max: max, tools: x2 }, bound(x, 't'))); });
    };
  }
  function group(label, tools, kids) { return el('fieldset', { class: 'gp-group' }, el('legend', { class: 'sr-only', text: label }), el('div', { class: 'gp-lab' }, el('strong', { 'aria-hidden': 'true', text: label }), tools), kids); }
  function currencies(list) {                                 // "USD · US Dollar", in the page language
    var names; try { names = new Intl.DisplayNames([XL.lang], { type: 'currency' }); } catch (e) { /* older browser: codes only */ }
    return list.map(function (c) { return [c, names ? c + ' · ' + names.of(c) : c]; });
  }
  /* logo or image: a drop zone until there is a file, then a bar with Replace and Remove */
  function upload(kind) {
    var m = M[kind], file = el('input', { type: 'file', id: 'f-' + kind, accept: 'image/png,image/jpeg', 'aria-describedby': 'err-' + kind, 'aria-label': t('a.' + kind + 'Up') });
    var zone = m ? el('div', { class: 'filebar' }, el('span', { class: 'gp-file' }, el('span', { class: 'gp-mark' + (kind === 'logo' ? ' is-round' : ''), style: { backgroundImage: 'url("' + m.url + '")' } }), el('span', {}, el('b', { text: m.name }), ' ' + m.w + ' × ' + m.h + ' px')),
      el('label', { class: 'btn-quiet gp-swap' }, t('replace'), file), el('button', { type: 'button', class: 'btn-quiet', text: t('remove'), onclick: function () { M[kind] = null; ui.file[kind] = ''; render(true); $('#f-' + kind).focus(); } }))
      : el('label', { class: 'dropzone' }, el('strong', { text: t('a.' + kind + 'Up') }), el('span', { text: t('a.files') }), file);
    XL.dropzone(zone, file, function (f) {
      XL.image(f, { maxMB: CONFIG[kind].mb }).then(function (got) {
        M[kind] = got; ui.file[kind] = '';                     // the old file is kept, an undo may bring it back
        if (kind === 'image') S.a.image.x = S.a.image.y = 50;
        enable(kind === 'logo' ? 'name' : 'image'); render(true);
      }, function (why) { ui.file[kind] = t('e.' + why); render(); });
    });
    return [zone, el('p', { class: 'err', id: 'err-' + kind, role: 'alert' })];
  }
  /* which side a crop cuts: x, y, or nothing */
  function cut(m, r) { var k = m.w / m.h / +r; return k > 1.01 ? 'x' : k < .99 ? 'y' : ''; }

  var BODY = {
    name: function () {
      return [field(Object.assign({ id: 'f-name', label: t('a.nameField'), max: CONFIG.name.max, hint: t('a.nameHint') }, bound(S.a.name, 't'))),
        el('div', { class: 'field' }, el('span', { class: 'lbl', text: t('a.logo') }), upload('logo'), el('p', { class: 'hint', text: t('a.logoHint') }))];
    },
    sitelinks: function () {
      return [el('p', { class: 'hint', text: t('a.sitelinksHint') }), itemList('sitelinks', function (x, id, label, tools) {
        return group(label, tools, [field(Object.assign({ id: id + '-t', label: t('a.linkText'), max: CONFIG.sitelink.max }, bound(x, 't'))),
          field(Object.assign({ id: id + '-a', label: t('a.line', { n: 1 }), max: CONFIG.sitelink.line }, bound(x, 'a'))), field(Object.assign({ id: id + '-b', label: t('a.line', { n: 2 }), max: CONFIG.sitelink.line }, bound(x, 'b')))]);
      })];
    },
    callouts: mini('callouts', CONFIG.callout.max),
    snippets: function () {
      return [choice(Object.assign({ id: 'f-head', label: t('a.head'), options: HEADS.map(function (k, i) { return [k, UI.heads[i]]; }) }, bound(S.a.snippets, 'head'))), mini('snippets', CONFIG.snippet.max)()];
    },
    price: function () {
      return [el('div', { class: 'row-2 wide-1' }, choice(Object.assign({ id: 'f-cur', label: t('a.cur'), options: currencies(CONFIG.currencies) }, bound(S.a.price, 'cur'))),
        choice(Object.assign({ id: 'f-qual', label: t('a.qual'), options: [['', t('a.none')]].concat(QUALIFIERS.map(function (q) { return [q, t('a.q.' + q)]; })) }, bound(S.a.price, 'q')))),
      itemList('price', function (x, id, label, tools) {
        return group(label, tools, [field(Object.assign({ id: id + '-t', label: t('a.itemHead'), max: CONFIG.price.max }, bound(x, 't'))), field(Object.assign({ id: id + '-l', label: t('a.itemLine'), max: CONFIG.price.line }, bound(x, 'l'))),
          el('div', { class: 'row-2 wide-2' }, field(Object.assign({ id: id + '-p', label: t('a.amount'), mode: 'decimal' }, bound(x, 'p'))),
            choice(Object.assign({ id: id + '-u', label: t('a.unit'), options: [['', t('a.none')]].concat(UNITS.map(function (u) { return [u, t('a.u.' + u)]; })) }, bound(x, 'u'))))]);
      })];
    },
    promo: function () {
      var p = S.a.promo, cash = /amt/.test(p.kind);
      return [choice(Object.assign({ id: 'f-occ', label: t('a.occ'), options: [['', t('a.none')]].concat(OCCASIONS.map(function (k, i) { return [k, UI.occ[i]]; })) }, bound(p, 'occ'))),
        el('div', { class: 'row-2 wide-1' }, choice(Object.assign({ id: 'f-kind', label: t('a.kind'), options: KINDS.map(function (k) { return [k, t('a.k.' + k)]; }) }, bound(p, 'kind'))),
          field(Object.assign({ id: 'f-off', label: cash ? t('a.amount') : t('a.percent'), mode: 'decimal' }, bound(p, 'v')))),
        field(Object.assign({ id: 'f-item', label: t('a.item'), max: CONFIG.promo.max }, bound(p, 'item'))),
        el('div', { class: 'row-2 wide-1' }, choice(Object.assign({ id: 'f-cond', label: t('a.cond'), options: [['', t('a.none')], ['code', t('a.code')], ['min', t('a.min')]] }, bound(p, 'cond'))),
          p.cond && field(p.cond === 'code' ? Object.assign({ id: 'f-code', label: t('a.code') }, bound(p, 'code')) : Object.assign({ id: 'f-min', label: t('a.min'), mode: 'decimal' }, bound(p, 'min')))),
        (cash || p.cond === 'min') && choice(Object.assign({ id: 'f-pcur', label: t('a.cur'), options: currencies(CONFIG.currencies) }, bound(p, 'cur'))),
        el('div', { class: 'row-2' }, field(Object.assign({ id: 'f-from', label: t('a.from'), type: 'date' }, bound(p, 'from'))), field(Object.assign({ id: 'f-to', label: t('a.to'), type: 'date' }, bound(p, 'to'))))];
    },
    call: function () { return field(Object.assign({ id: 'f-call', label: t('a.phone'), type: 'tel', ph: t('sample.phone') }, bound(S.a.call, 't'))); },
    location: function () { return field(Object.assign({ id: 'f-location', label: t('a.address'), ph: t('sample.address'), hint: t('a.locationHint') }, bound(S.a.location, 't'))); },
    image: function () {
      var o = S.a.image, m = M.image, axis = m && cut(m, o.r);
      var shape = el('div', { class: 'seg', role: 'radiogroup', 'aria-label': t('a.shape') }, ['1', '1.91'].map(function (r) {
        var i = el('input', { type: 'radio', name: 'gp-shape', value: r, id: 'f-shape-' + (r === '1' ? 'sq' : 'wide') });
        i._f = { get: function () { return o.r === r; }, set: function () { o.r = r; } };
        return el('label', {}, i, t(r === '1' ? 'a.square' : 'a.wide'));
      }));
      var box = m && el('div', { class: 'gp-crop' + (o.r === '1' ? '' : ' is-wide'), 'data-crop': 'on', 'aria-hidden': 'true', style: { backgroundImage: 'url("' + m.url + '")' } });
      if (box) XL.cropper(box, function () { return { x: o.x, y: o.y }; }, function (p) { o.x = p.x; o.y = p.y; render(true); });
      var slide = axis && el('input', { type: 'range', id: 'f-crop', min: 0, max: 100, step: 1 });
      if (slide) slide._f = { get: function () { return String(o[axis]); }, set: function (v) { o[axis] = +v; } };
      return [upload('image'), el('p', { class: 'hint', text: t('a.imageHint') }), el('div', { class: 'field' }, el('span', { class: 'lbl', text: t('a.shape') }), shape), box,
        slide && el('div', { class: 'field' }, el('label', { for: 'f-crop', text: t('a.crop') }), slide, el('p', { class: 'hint', text: t('a.cropHint') }))];
    },
    rating: function () {
      return [el('div', { class: 'row-2' }, field(Object.assign({ id: 'f-stars', label: t('a.stars'), mode: 'decimal', ph: t('a.starsPh') }, bound(S.a.rating, 'v'))), field(Object.assign({ id: 'f-reviews', label: t('a.reviews'), mode: 'numeric' }, bound(S.a.rating, 'n')))),
        el('p', { class: 'hint', text: t('a.ratingNote') })];
    }
  };
  /* what decides which controls a panel needs */
  function bodyKey(k) {
    var a = S.a[k], m = M.image;
    return S.key + (ITEMS[k] ? a.items.length : k === 'promo' ? a.kind.slice(0, 3) + a.cond : k === 'name' ? (M.logo || {}).url : k === 'image' ? (m || {}).url + a.r : '');
  }
  function enable(k) { if (!S.a[k].on) { S.a[k].on = true; XL.track('asset_enabled', { type: k }); } }
  function panels() {
    fill($('#assets-form'), ASSETS.map(function (k) {
      var sw = el('input', { type: 'checkbox', role: 'switch', id: 'on-' + k, 'aria-label': t('show', { f: t('a.' + k) }) });
      sw._f = { get: function () { return S.a[k].on; }, set: function (on) { if (on) { enable(k); $('#as-' + k).open = true; } else S.a[k].on = false; } };
      return el('div', { class: 'gp-asset' }, el('span', { class: 'gp-switch' }, sw),
        el('details', { class: 'panel', id: 'as-' + k }, el('summary', {}, el('span', { text: t('a.' + k) }), el('span', { class: 'gp-count', id: 'sum-' + k })), el('div', { class: 'panel-body', 'data-asset': k })));
    }));
  }

  /* ---------- the ad. Built from the state only, so screen and PNG are the same thing ---------- */
  function div(cls) { return el.apply(null, ['div', { class: cls }].concat([].slice.call(arguments, 1))); }
  function txt(cls, s) { return el('span', { class: cls, text: s }); }
  function starRow(v, tone) {
    var star = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z';
    var row = function (color, share) {
      return el('svg', { width: 75 * share, height: 15, viewBox: '0 0 ' + 120 * share + ' 24', fill: color, 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(function (i) { return el('g', { transform: 'translate(' + i * 24 + ' 0)' }, el('path', { d: star })); }));
    };
    return el('span', { class: 'gp-stars', 'aria-hidden': 'true' }, row(tone.off, 1), row(tone.star, v / 5));
  }
  function promoText(L) {
    var p = S.a.promo, n = num(p.v), v = n === null ? '' : /amt/.test(p.kind) ? money(p.v, p.cur, true) : new Intl.NumberFormat(L.locale, { style: 'percent', maximumFractionDigits: 1 }).format(n / 100);
    var main = v ? say(/up$/.test(p.kind) ? L.up : L.off, { v: v, i: shown(p.item) }) : shown(p.item), name = p.occ && L.occ[OCCASIONS.indexOf(p.occ)];
    var a = day(p.from), b = day(p.to), more = [];
    if (a || b) more.push(say(a && b ? L.range : b ? L.until : L.since, { a: a, b: b }));
    if (p.cond === 'code' && p.code.trim()) more.push(say(L.code, { v: p.code.trim() }));
    if (p.cond === 'min' && num(p.min) !== null) more.push(say(L.over, { v: money(p.min, p.cur, true) }));
    if (name && main) main = main.charAt(0).toLowerCase() + main.slice(1);
    return { name: name, main: main, more: more.join(' · ') };
  }
  function pairOf(L, a) { return say(L.pair, { a: a, b: '' }).trim(); }
  function priceText(L, x) {
    var o = S.a.price, v = money(x.p, o.cur);
    return v ? (o.q ? say(L.q[o.q], { v: v }) : v) + (x.u ? L.u[x.u] : '') : '';
  }
  function texts(list) { return list.map(function (x) { return shown(x.t); }).filter(Boolean); }

  function drawAd(dev, live) {
    var L = LABELS[S.lang], m = now(), v = VIEWS[S.view], phone = dev === 'mobile', a = S.a;
    var tone = S.dark ? { ink: '#e8e8e8', mute: '#9e9e9e', link: '#99c3ff', star: '#fbbc04', off: '#4a4d51' } : { ink: '#1f1f1f', mute: '#5e5e5e', link: '#1a0dab', star: '#f9ab00', off: '#dadce0' };
    var id = function (x) { return live ? x : null; }, text = function (k, x) { var i = place(k, x); return i < 0 ? '' : shown(S[k][i].t); };
    var pic = function (cls, media, name) {
      return el('div', { class: cls, style: media ? { backgroundImage: 'url("' + media.url + '")' } : null }, !media && icon(name, name === 'globe' ? 20 : 30, tone.mute, 1.6));
    };
    var host = S.host || 'www.example.com', p1 = shown(S.p1).replace(/^\/+|\/+$/g, ''), p2 = shown(S.p2).replace(/^\/+|\/+$/g, '');

    /* headlines and descriptions: a grey placeholder stands in only while Google's minimum is not reached */
    var title = el('div', { class: 'gp-title', id: id('prev-headlines') }), few = filled('h').length < RULE.h.min;
    m.h.slice(0, v.h).forEach(function (x, i) {
      var s = text('h', x); if (!s && !few) return;
      if (title.firstChild) title.appendChild(txt(s ? 'gp-sep' : 'gp-ph', ' | '));
      title.appendChild(el('span', { class: s ? null : 'gp-ph', 'data-line': s ? 'h' + (place('h', x) + 1) : null, text: s || say(L.h, { n: i + 1 }) }));
    });
    var desc = el('span', { id: id('prev-desc') });
    m.d.slice(0, v.d).forEach(function (x) { var s = text('d', x); if (s) { if (desc.firstChild) desc.appendChild(document.createTextNode(' ')); desc.appendChild(el('span', { 'data-line': 'd' + (place('d', x) + 1), text: s })); } });
    if (!desc.firstChild) desc.appendChild(txt('gp-ph', L.d));

    var callouts = a.callouts.on ? texts(a.callouts.items).join(' · ') : '', values = a.snippets.on ? texts(a.snippets.items).join(', ') : '', rate = a.rating.on && stars(a.rating.v);
    var main = div('gp-main', div('gp-desc', desc, phone && callouts && [' ', txt('gp-callouts', callouts)]),
      rate && div('gp-line gp-rating', txt('gp-rate', new Intl.NumberFormat(L.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rate)), starRow(rate, tone), num(a.rating.n) !== null && txt('gp-votes', '(' + new Intl.NumberFormat(L.locale).format(Math.round(num(a.rating.n))) + ')')),
      !phone && callouts && div('gp-line gp-callouts', callouts),
      values && div('gp-line gp-snippets', pairOf(L, L.heads[HEADS.indexOf(a.snippets.head)]) + ' ' + values));

    var wide = a.image.r !== '1', thumb = a.image.on && pic('gp-thumb' + (wide ? ' is-wide' : ''), M.image, 'image');
    if (thumb && M.image) thumb.style.backgroundPosition = a.image.x + '% ' + a.image.y + '%';

    var links = a.sitelinks.on ? a.sitelinks.items.filter(function (x) { return shown(x.t); }) : [], rich = links.some(function (x) { return shown(x.a) || shown(x.b); });
    var prices = a.price.on ? a.price.items.filter(function (x) { return shown(x.t) || num(x.p) !== null; }) : [], promo = a.promo.on ? promoText(L) : {};
    var card = el('div', { class: 'gp-view gp-' + dev + (S.dark ? ' is-dark' : ''), lang: S.lang },
      phone && div('gp-status', txt('', '9:41'), el('span', {}, icon('signal', 16, tone.ink, 3), icon('battery', 21, tone.ink))),
      S.kw.trim() && div('gp-search', txt('', S.kw.trim()), icon('search', 24, tone.mute)),
      div('gp-tag', L.tag),
      div('gp-head', pic('gp-logo', a.name.on && M.logo, 'globe'),
        div('gp-who', div('gp-name', (a.name.on && shown(a.name.t)) || host.replace(/^www\./, '')), el('div', { class: 'gp-url' }, el('span', { id: id('prev-url'), text: host + (p1 ? '/' + p1 + (p2 ? '/' + p2 : '') : '') }), !phone && icon('dots', 16, tone.mute, 3.2))),
        phone && icon('dots', 22, tone.mute, 3)),
      title,
      div('gp-body', main, thumb && !(phone && wide) && thumb), thumb && phone && wide && thumb,
      links.length > 0 && div('gp-links' + (rich ? ' is-rich' : ''), links.map(function (x) {
        return div('gp-link', div('gp-link-in', div('gp-link-t', shown(x.t)), shown(x.a) && div('gp-link-d', shown(x.a)), shown(x.b) && div('gp-link-d', shown(x.b))), phone && rich && icon('right', 21, tone.mute));
      })),
      prices.length > 0 && div('gp-prices n' + prices.length, prices.map(function (x) { var s = priceText(L, x); return div('gp-price', div('gp-price-t', shown(x.t)), s && div('gp-price-v', s), shown(x.l) && div('gp-price-d', shown(x.l))); })),
      (promo.main || promo.name) && div('gp-line gp-row-i gp-promo', icon('tag', 20, tone.mute), el('div', {}, el('div', {}, promo.name && el('b', { text: promo.main ? pairOf(L, promo.name) + ' ' : promo.name }), promo.main), promo.more && div('gp-small', promo.more))),
      a.call.on && a.call.t.trim() && div('gp-line gp-row-i gp-call', icon('phone', 20, phone ? tone.link : tone.mute), el('div', { class: 'gp-blue' }, phone && L.call + ' ', a.call.t.trim())),
      a.location.on && a.location.t.trim() && div('gp-line gp-row-i gp-place', icon('pin', 20, phone ? tone.link : tone.mute), div('gp-blue', a.location.t.trim())),
      div('gp-hide', txt('', L.hide), icon('up', 19, tone.ink)));
    return phone ? div('gp-phone', card) : card;
  }
  /* The ad keeps a realistic width and is scaled down where the column is narrower. */
  function widthFor(dev, room) { var w = CONFIG.width[dev]; return Math.round(Math.max(w[0], Math.min(w[1], room))); }
  function fit() {
    var box = $('#stage'), n = box.firstElementChild, room = box.clientWidth;
    if (!n || !room) return;
    var w = widthFor(S.dev, room), k = Math.min(1, room / w);
    n.style.width = w + 'px'; n.style.transform = k < 1 ? 'scale(' + k + ')' : '';
    box.style.height = k < 1 ? Math.ceil(n.offsetHeight * k) + 'px' : '';
  }

  /* ---------- copy checks ---------- */
  /* letters to change, add or drop to turn a into b */
  function apart(a, b) {
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++, prev = cur) {
      cur = [i];
      for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return prev[b.length];
  }
  function words(s) { return s.match(/[\p{L}\p{N}]+/gu) || []; }
  function almost(a, b) {
    var x = words(a).sort().join(' ');
    return (x && x === words(b).sort().join(' ')) || (Math.max(a.length, b.length) > 5 && apart(a, b) / Math.max(a.length, b.length) <= .2);
  }
  /* a word with four or more capitals, or two short ones in a row. SEO or CRM alone is fine */
  function shouts(s) {
    return words(s).some(function (w) { var c = w.replace(/\p{N}/gu, ''); return c.length > 3 && c === c.toUpperCase() && c !== c.toLowerCase(); }) || /(^|\s)\p{Lu}{2,}\s+\p{Lu}{2,}(?![\p{L}])/u.test(s);
  }
  function check(list) {
    var a = S.a, add = function (level, key, v, id) { list.push({ level: level, msg: t('c.' + key, v), field: id }); };
    var free = function (k) { var i = S[k].findIndex(function (x) { return !shown(x.t); }); return 'f-' + k + (i < 0 ? S[k].length : i + 1); };
    if (ui.url) add('error', 'url', null, 'f-url');
    ['h', 'd'].forEach(function (k) {
      var all = filled(k), r = RULE[k], idOf = function (x) { return 'f-' + k + (place(k, x.id) + 1); }, name = function (x) { return t(k, { n: place(k, x.id) + 1 }); }, near = 0;
      if (all.length < r.min) add('error', 'need_' + k, { n: all.length }, free(k));
      else if (r.good && all.length < r.good) add('tip', 'more', { n: all.length }, free(k));
      all.forEach(function (x, i) {
        var before = all.slice(0, i), twin = before.find(function (y) { return y.key === x.key; }), kin = !twin && k === 'h' && near < 5 && before.find(function (y) { return almost(y.key, x.key); });
        if (twin) add('error', 'same', { a: name(twin), b: name(x) }, idOf(x));
        if (kin) { near++; add('tip', 'close', { a: name(kin), b: name(x) }, idOf(x)); }
        if (shouts(x.t)) add('warn', 'caps', { f: name(x) }, idOf(x));
        if (/([!?,;:*#$%&~@=！？])\1|[!?！？]{2}/.test(x.t)) add('warn', 'punct', { f: name(x) }, idOf(x));
        if (k === 'h' && /[!！]/.test(x.t)) add('warn', 'excl', { f: name(x) }, idOf(x));
      });
      var bad = pinTrouble(k);
      if (bad.blocked.length) add('warn', 'blocked_' + k, { list: bad.blocked.join(', ') }, 'f-' + k + bad.blocked[0]);
      if (bad.empty) add('error', 'empty_' + k, { n: bad.empty }, free(k));
      var note = $('#note-' + k);
      note.textContent = bad.blocked.length ? t('c.blocked_' + k, { list: bad.blocked.join(', ') }) : bad.empty ? t('c.empty_' + k, { n: bad.empty }) : '';
      note.hidden = !note.textContent;
    });
    var hs = filled('h'), kw = fold(S.kw).split(/\s+/).filter(Boolean), sizes = hs.map(function (x) { return XL.len(x.t); });
    if (kw.length && hs.length && !hs.some(function (x) { var s = fold(x.t); return kw.every(function (w) { return s.indexOf(w) >= 0; }); })) add('tip', 'kw', null, 'f-h1');
    if (hs.length >= 3 && Math.max.apply(null, sizes) - Math.min.apply(null, sizes) <= 5) add('tip', 'len', null, 'f-h1');
    if (!S.url.trim() && hasCopy()) add('tip', 'nourl', null, 'f-url');

    if (a.name.on && M.logo) {
      if (cut(M.logo, 1)) add('error', 'logo', null, 'f-logo');
      if (Math.min(M.logo.w, M.logo.h) < CONFIG.logo.side) add('error', 'logosmall', { n: CONFIG.logo.side }, 'f-logo');
    }
    var count = function (k, rule, level) { var n = texts(a[k].items).length; if (a[k].on && n < rule.min) add(level, 'few_' + k, { n: rule.min }, 'f-' + k + '-' + (n + 1) + '-t'); };
    count('sitelinks', CONFIG.sitelink, 'warn'); count('callouts', CONFIG.callout, 'warn'); count('snippets', CONFIG.snippet, 'error'); count('price', CONFIG.price, 'error');
    if (a.sitelinks.on) a.sitelinks.items.forEach(function (x, i, all) {
      var id = 'f-sitelinks-' + (i + 1), key = same(x.t), twin = key ? all.findIndex(function (y) { return same(y.t) === key; }) : i, name = t('a.sitelinks1', { n: i + 1 });
      if (!shown(x.a) !== !shown(x.b)) add('error', 'both', { f: name }, id + (shown(x.a) ? '-b' : '-a'));
      if (twin < i) add('error', 'same', { a: t('a.sitelinks1', { n: twin + 1 }), b: name }, id + '-t');
    });
    if (a.price.on) a.price.items.forEach(function (x, i) { if (shown(x.t) && num(x.p) === null) add('error', 'price', { f: t('a.price1', { n: i + 1 }) }, 'f-price-' + (i + 1) + '-p'); });
    if (a.promo.on) {
      if (num(a.promo.v) === null || !shown(a.promo.item)) add('error', 'promo', null, num(a.promo.v) === null ? 'f-off' : 'f-item');
      if (a.promo.from && a.promo.to && a.promo.to < a.promo.from) add('error', 'dates', null, 'f-to');
    }
    if (a.call.on && a.call.t.replace(/\D/g, '').length < 5) add('error', 'phone', null, 'f-call');
    if (a.image.on && M.image) {
      var need = CONFIG.image[a.image.r], w = Math.min(M.image.w, M.image.h * a.image.r);
      if (w < need[0] - 1) add('error', 'image', { w: need[0], h: need[1], r: t(a.image.r === '1' ? 'a.square' : 'a.wide') }, 'f-image');
    }
    if (a.rating.on && a.rating.v.trim()) {
      if (stars(a.rating.v) === null) add('error', 'stars', null, 'f-stars');
      else if (stars(a.rating.v) < CONFIG.rating.min) add('tip', 'low', { n: new Intl.NumberFormat(UI.locale).format(CONFIG.rating.min) }, 'f-stars');
    }
    XL.checks($('#checks-panel'), list);
    fill($('#checks-jump'), el('span', { class: 'sr-only', text: t('jump') + '. ' }), $$('.checks-sum .chip').map(function (n) { return n.cloneNode(true); }));   // the same summary on top, where it is always in view
  }

  /* ---------- one render for typing, links, example, draft, undo and reset ---------- */
  function sync(over) {
    $$('input,textarea,select', $('.tool-grid')).forEach(function (n) {
      var f = n._f; if (!f) return;
      var v = f.get();
      if (typeof v === 'boolean') { if (n.checked !== v) n.checked = v; } else if (n.value !== v) n.value = v;
      if (!f.max) return;
      var len = size(v), key = n.id.slice(2), max = f.max, too = len > max, c = $('#cnt-' + key), was = c.className;
      XL.counter(c, len, { max: max, input: n });
      $('#err-' + key).textContent = too ? t('overBy', { n: len - max }) : '';
      if (n === document.activeElement && !was.match(/warn/) && /warn/.test(c.className)) XL.say(labelOf(n) + ': ' + len + ' / ' + max);
      var box = n.closest('[data-asset]');
      if (too && !n.disabled && (!box || S.a[box.getAttribute('data-asset')].on)) over.push({ level: 'error', msg: t('c.over', { f: labelOf(n), n: len, max: max }), field: n.id });
    });
  }
  function labelOf(n) {
    var g = n.closest('.gp-group'), f = n._f;
    return (g ? $('legend', g).textContent + ', ' : '') + f.label;
  }
  function render(mine) {
    var over = [], m;
    if (!S.key) Object.defineProperty(S, 'key', { value: 'k' + (++ids) });
    ['h', 'd'].forEach(function (k) {
      part($('#' + k + '-list'), S[k].map(function (x) { return x.id; }).join(), function () { return rows(k); });
      $(k === 'h' ? '#btn-add-hl' : '#btn-add-d').hidden = S[k].length >= RULE[k].most;
    });
    ASSETS.forEach(function (k) {
      part($('[data-asset="' + k + '"]'), bodyKey(k), BODY[k]);
      var it = ITEMS[k], n = it ? texts(S.a[k].items).length : 0;
      $('#sum-' + k).textContent = n ? n + ' / ' + it.most : '';
    });
    $('#f-path2').disabled = !S.p1.trim();
    sync(over);
    $('#hint-path2').hidden = !!S.p1.trim();
    $('#err-url').textContent = ui.url ? t('c.url') : '';
    if (ui.url) $('#f-url').setAttribute('aria-invalid', 'true'); else $('#f-url').removeAttribute('aria-invalid');
    ['logo', 'image'].forEach(function (k) { var e = $('#err-' + k), s = ui.file[k] || ''; if (e.textContent !== s) e.textContent = s; });
    $$('.gp-crop').forEach(function (n) { n.style.backgroundPosition = S.a.image.x + '% ' + S.a.image.y + '%'; });

    fill($('#stage'), drawAd(S.dev, true)); fit();
    devTabs.set(S.dev, true); $('#stage').setAttribute('aria-labelledby', 'tab-' + S.dev);
    check(over);

    m = now();
    var all = ways('h') * ways('d'), v = VIEWS[S.view], nums = function (k) { return m[k].slice(0, v[k]).filter(Boolean).map(function (id) { return place(k, id) + 1; }).join(', '); };
    $('#mix-prev').setAttribute('aria-disabled', !seen[at - 1]); $('#mix-next').setAttribute('aria-disabled', !seen[at + 1]);
    $('#mix-shuffle').setAttribute('aria-disabled', all < 2);
    $('#mix-note').textContent = !nums('h') && !nums('d') ? t('mixStart') : [t('mix', { n: seen.length ? at + 1 : 1, of: Math.max(1, seen.length) }), nums('h') && t('hs') + ' ' + nums('h'), nums('d') && t('ds') + ' ' + nums('d'),
      all < 2 ? t('mixOne') : t('mixAll', { n: new Intl.NumberFormat(UI.locale).format(all) })].filter(Boolean).join(' · ');
    ['h', 'd'].forEach(function (k) {                         // client view: every line, because Google can show any of them
      fill($('#all-' + k), filled(k).map(function (x) { return el('li', {}, x.t, x.pin > 0 && [' ', txt('chip chip-tip', t('pos', { n: x.pin }))]); }));
    });
    if (mine && !document.body.classList.contains('client-view')) draft.save();
  }

  /* ---------- lists pasted from a sheet ---------- */
  function split(s) { return String(s).split(/[\r\n\t]+/).map(function (x) { return x.trim().replace(/^"([\s\S]*)"$/, '$1').replace(/""/g, '"').trim(); }).filter(Boolean); }
  function pasteLines(k, list, from) {                        // from: first row to fill, or -1 to replace the whole list
    var most = RULE[k].most, start = Math.max(0, from), use = list.slice(0, most - start);
    undoable(t('filled', { n: use.length }) + (list.length > use.length ? ' ' + t('noRoom', { n: list.length - use.length, max: most }) : ''), function () {
      if (from < 0) { S[k] = lines(use, RULE[k], RULE[k].min); S.mix = null; return; }
      use.forEach(function (s, i) { if (S[k][start + i]) S[k][start + i].t = s; else S[k].push({ id: ++ids, t: s, pin: 0 }); });
    });
  }

  /* ---------- exports ---------- */
  function finalUrl() { var u = S.url.trim(); return u && !/^[a-z][a-z0-9+.-]*:/i.test(u) ? 'https://' + u : u; }
  function asText() {
    var out = [], a = S.a, L = LABELS[S.lang], add = function (label, v) { if (v) out.push(XL.pair(label, v)); }, name = function (k) { return t('a.' + k); };
    var head = function (s) { out.push('', s); };
    add($('label[for="f-url"]').textContent.trim(), finalUrl());
    if (S.p1.trim()) { add(t('path', { n: 1 }), S.p1.trim()); add(t('path', { n: 2 }), S.p2.trim()); }
    ['h', 'd'].forEach(function (k) { head(t(k + 's')); S[k].forEach(function (x, i) { add(t(k, { n: i + 1 }) + (x.pin ? ' (' + t('pos', { n: x.pin }) + ')' : ''), x.t.trim()); }); });
    if (ASSETS.some(function (k) { return a[k].on; })) head(t('assets'));
    if (a.name.on) add(name('name'), a.name.t.trim());
    if (a.sitelinks.on) a.sitelinks.items.forEach(function (x, i) { if (shown(x.t)) add(t('a.sitelinks1', { n: i + 1 }), [x.t, x.a, x.b].map(shown).filter(Boolean).join(' | ')); });
    if (a.callouts.on) add(name('callouts'), texts(a.callouts.items).join(', '));
    if (a.snippets.on) add(name('snippets'), pairOf(L, L.heads[HEADS.indexOf(a.snippets.head)]) + ' ' + texts(a.snippets.items).join(', '));
    if (a.price.on) a.price.items.forEach(function (x, i) { if (shown(x.t)) add(t('a.price1', { n: i + 1 }), [shown(x.t), priceText(L, x), shown(x.l)].filter(Boolean).join(' | ')); });
    if (a.promo.on) { var p = promoText(L); add(name('promo'), [p.name, p.main, p.more].filter(Boolean).join(' | ')); }
    if (a.call.on) add(name('call'), a.call.t.trim());
    if (a.location.on) add(name('location'), a.location.t.trim());
    if (a.rating.on && stars(a.rating.v)) add(name('rating'), a.rating.v.trim() + (a.rating.n.trim() ? ' (' + a.rating.n.trim() + ')' : ''));
    return out.join('\n').trim();
  }
  /* Column names of a Google Ads Editor export: support.google.com/google-ads/editor/answer/57747 */
  function asCsv() {
    var head = ['Campaign', 'Ad Group', 'Ad type'], row = [S.camp.trim(), S.group.trim(), 'Responsive search ad'];
    [['h', 'Headline '], ['d', 'Description ']].forEach(function (x) {
      var list = S[x[0]].filter(function (y) { return y.t.trim(); });
      for (var i = 0; i < RULE[x[0]].most; i++) { head.push(x[1] + (i + 1), x[1] + (i + 1) + ' position'); row.push(list[i] ? list[i].t.trim() : '', (list[i] && list[i].pin) || ''); }
    });
    head.push('Path 1', 'Path 2', 'Final URL'); row.push(S.p1.trim(), S.p1.trim() ? S.p2.trim() : '', finalUrl());
    return [head, row];
  }
  function png() {
    var which = $('#png-view').value, room = $('#stage').clientWidth || 9999, box = el('div', { class: 'gp-out', 'aria-hidden': 'true' });
    (which === 'both' ? ['desktop', 'mobile'] : [which]).forEach(function (dev) { var n = drawAd(dev); n.style.width = widthFor(dev, room) + 'px'; box.appendChild(n); });
    document.body.appendChild(box);
    XL.png([].slice.call(box.children), 'google-ads-preview-' + which + '.png', { dark: S.dark, page: S.dark ? '#121316' : '#ffffff' }).then(function () { box.remove(); });
  }

  /* ---------- example, with a drawn picture and logo so nothing is loaded from elsewhere ---------- */
  function picture(name, draw) {
    return new Promise(function (ok) {
      var c = el('canvas'); c.width = c.height = 1200; draw(c.getContext('2d'));
      XL.blob(c).then(function (b) { ok({ url: URL.createObjectURL(b), w: 1200, h: 1200, name: name, type: 'image/png' }); });
    });
  }
  function shoe(x) {
    var paint = function (color, d) { x.fillStyle = color; x.fill(new Path2D(d)); }, line = function (color, w, d) { x.strokeStyle = color; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); };
    var bg = x.createLinearGradient(0, 0, 1200, 1200); bg.addColorStop(0, '#fff1d9'); bg.addColorStop(1, '#ffc978'); x.fillStyle = bg; x.fillRect(0, 0, 1200, 1200);
    x.fillStyle = 'rgba(120,70,0,.16)'; x.beginPath(); x.ellipse(610, 905, 470, 38, 0, 0, 7); x.fill();
    paint('#0d8f83', 'M196 742C176 640 186 520 214 420C226 384 268 380 288 408C330 462 420 470 486 410C520 380 556 378 584 412C660 506 760 580 880 610C990 636 1056 676 1062 752Z');
    paint('#0b7a70', 'M196 742C176 640 186 520 214 420C226 384 268 380 288 408C312 440 350 456 390 452C340 540 330 650 352 748Z');
    paint('#0b7a70', 'M880 610C990 636 1056 676 1062 752L820 752C812 700 834 640 880 610Z');
    paint('#ffffff', 'M440 748C478 664 560 604 676 566L742 594C640 630 566 680 538 748Z');
    line('#ffffff', 17, 'M520 470L604 436M566 520L652 484M618 566L704 530');
    paint('#ffffff', 'M182 738L1070 738C1096 742 1104 768 1096 800C1086 850 1050 876 996 878L280 878C214 878 178 846 176 790Z');
    paint('#fe8f3c', 'M178 812C300 832 860 834 1092 812C1080 852 1046 876 996 878L280 878C220 878 186 854 178 812Z');
  }
  function badge(x) { x.fillStyle = '#0d1b2a'; x.fillRect(0, 0, 1200, 1200); x.strokeStyle = '#ffb648'; x.lineWidth = 120; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D('M330 800L600 380L870 800')); x.strokeStyle = '#2ed3c0'; x.stroke(new Path2D('M480 820L600 640L720 820')); }
  function example() {
    var x = t('sample'), before = snap(), iso = function (d) { return new Date(Date.now() + d * 864e5).toISOString().slice(0, 10); }, list = function (rows, keys) { return rows.map(function (r) { var o = {}; keys.forEach(function (k, i) { o[k] = r[i]; }); return o; }); };
    load({ url: x.url, p1: x.p1, p2: x.p2, kw: x.kw, lang: XL.lang, dev: S.dev, dark: S.dark, camp: S.camp, group: S.group, h: x.h.map(function (s, i) { return [s, i ? 0 : 1]; }), d: x.d, a: {
      name: { on: true, t: x.name }, sitelinks: { on: true, items: list(x.links, ['t', 'a', 'b']) }, callouts: { on: true, items: list(x.callouts.map(function (s) { return [s]; }), ['t']) },
      snippets: { on: true, head: 'types', items: list(x.types.map(function (s) { return [s]; }), ['t']) }, price: { cur: x.cur, q: 'from', items: list(x.prices, ['t', 'l', 'p']) },
      promo: { on: true, occ: 'season', kind: 'pct', v: '20', cur: x.cur, item: x.item, cond: 'code', code: 'RUN20', from: iso(0), to: iso(14) },
      call: { t: x.phone }, location: { t: x.address }, image: { on: true }, rating: { v: x.stars, n: '1250' } } });
    var mine = S; M = {};
    Promise.all([picture(t('a.sampleFile'), badge), picture(t('a.sampleFile'), shoe)]).then(function (p) { if (S === mine) { M = { logo: p[0], image: p[1] }; render(true); } });
    render(true); XL.track('example_loaded');
    XL.toast(t('exampleDone'), t('undo'), function () { restore(before); });
  }

  /* ---------- wiring ---------- */
  function click(id, fn) { $(id).addEventListener('click', function (e) { if (e.currentTarget.getAttribute('aria-disabled') !== 'true') fn(e); }); }
  var late = XL.debounce(function () { var bad = !!S.url.trim() && !XL.url(S.url); if (bad !== ui.url) { ui.url = bad; render(); } }, 700);
  $('#f-url')._f = { get: function () { return S.url; }, set: function (v) {
    var ok = XL.url(v); S.url = v;
    if (ok || !v.trim()) S.host = hostOf(v);                  // otherwise the last valid address stays in the preview
    ui.url = !ok && /[\s<>"]/.test(v.trim()); late();
  } };
  $('#f-url').addEventListener('change', function () { ui.url = !!S.url.trim() && !XL.url(S.url); render(); });
  [1, 2].forEach(function (n) { $('#f-path' + n)._f = Object.assign({ max: CONFIG.path.max, label: t('path', { n: n }) }, bound2('p' + n)); });
  $('#f-kw')._f = bound2('kw'); $('#f-adlang')._f = bound2('lang'); $('#f-camp')._f = bound2('camp'); $('#f-group')._f = bound2('group'); $('#f-dark')._f = bound2('dark');
  $$('[name=gp-mix]').forEach(function (n) { n._f = { get: function () { return S.view === n.value; }, set: function () { S.view = n.value; } }; });
  function bound2(k) { return { get: function () { return S[k]; }, set: function (v) { S[k] = v; } }; }

  $('.tool-grid').addEventListener('input', function (e) {
    var n = e.target, f = n._f, box = n.closest('[data-asset]'); if (!f) return;
    f.set(n.type === 'checkbox' ? n.checked : n.value);
    if (box && anyText(n.value)) enable(box.getAttribute('data-asset'));
    render(true);
  });
  $('#edit-panel').addEventListener('paste', function (e) {
    var m = /^f-([hd])(\d+)$/.exec(e.target.id || ''), list = m ? split((e.clipboardData || window.clipboardData).getData('text')) : [];
    if (list.length > 1) { e.preventDefault(); pasteLines(m[1], list, m[2] - 1); }
  });
  ['h', 'd'].forEach(function (k) { XL.sortable($('#' + k + '-list'), '.gp-row', mover(k)); });
  var devTabs = XL.tabs($('#dev-tabs'), function (v) { S.dev = v; $('#png-view').value = v; render(true); });

  /* phone tabs: the preview opens at its top, and Edit returns to the field you left */
  var grid = $('.tool-grid'), tabs = $('.mode-tabs'), was, spot = 0;
  ['click', 'keydown'].forEach(function (type) {
    tabs.addEventListener(type, function () { was = grid.getAttribute('data-mode'); if (was === 'edit') spot = window.scrollY; }, true);
    tabs.addEventListener(type, function () {
      var mode = grid.getAttribute('data-mode'), top = grid.getBoundingClientRect().top + window.scrollY - tabs.offsetHeight;
      if (mode !== was) window.scrollTo({ top: mode === 'edit' ? spot : Math.min(window.scrollY, top), behavior: 'instant' });
      was = mode;
    });
  });

  click('#btn-add-hl', function () { addLine('h'); }); click('#btn-add-d', function () { addLine('d'); });
  click('#btn-example', example);
  click('#btn-reset', function () { XL.reset(snap, restore, { d: { dev: S.dev, dark: S.dark }, m: {} }); });
  click('#mix-shuffle', shuffle); click('#mix-prev', function () { step(-1); }); click('#mix-next', function () { step(1); });
  click('#btn-paste', function () { var box = $('#paste-box'); box.hidden = !box.hidden; $('#btn-paste').setAttribute('aria-expanded', !box.hidden); if (!box.hidden) $('#f-paste').focus(); });
  ['h', 'd'].forEach(function (k) {
    click('#paste-' + k, function () {
      var list = split($('#f-paste').value);
      if (!list.length) { $('#f-paste').focus(); return; }
      pasteLines(k, list, -1);
    });
  });
  click('#checks-jump', function () { var box = $('#checks-panel'); box.open = true; $('summary', box).focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' }); });
  click('#btn-share', function () { XL.shareLink(pack(), M.logo || M.image ? t('noFiles') : ''); });
  click('#btn-png-dl', png);
  click('#btn-copy', function () { var s = asText(); XL.copy(s).then(function () { XL.toast(t('copiedAll')); }, function () { XL.save('google-ads-copy.txt', s); }); });
  click('#btn-csv', function () {
    var rows = asCsv(), risky = rows[1].some(function (c) { return /^[=+\-@]/.test(c); });
    XL.save('google-ads-editor-rsa.csv', XL.csv(rows), 'text/csv;charset=utf-8'); XL.track('csv_export');
    XL.toast(t('csvDone') + (risky ? ' ' + t('csvQuote') : ''), null, null, risky ? 9000 : 3000);
  });

  /* ---------- start: a shared link wins, otherwise offer the draft ---------- */
  function fromOld(o) {                                       // "#v2:" links and ?h1=..&d1=.. links
    var trim = function (list) { list = list.map(function (x) { return typeof x === 'string' ? x : ''; }); while (list.length && !list[list.length - 1]) list.pop(); return list; }, get = function (k, n) { var a = []; for (var i = 1; i <= n; i++) a.push(o[k + i]); return a; };
    return { url: o.url, p1: o.p1, p2: o.p2, lang: o.lang, h: trim(Array.isArray(o.hl) ? o.hl : get('h', 15)), d: trim(Array.isArray(o.d) ? o.d : get('d', 4)) };
  }
  function openShared(d) {
    load(d);
    ASSETS.forEach(function (k) { $('#as-' + k).open = S.a[k].on; });
    XL.clientView(function () { render(); });
  }
  S = clean({}); panels();
  $('#png-view').value = S.dev;
  if (window.__shared) document.body.classList.add('client-view');
  render();
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('#stage')); else window.addEventListener('resize', fit);
  XL.shared().then(function (r) {
    var d = r.data && !r.data._old ? r.data : r.data || r.legacy ? fromOld(r.data || r.legacy) : null;
    if (d && (r.data || anyText([d.url, d.p1, d.h, d.d]))) return openShared(d);
    document.body.classList.remove('client-view');
    if (d) load(d);
    if (r.broken) XL.toast(t('broken'), null, null, 6000);
    draft.offer(); fit();
  });
})();
