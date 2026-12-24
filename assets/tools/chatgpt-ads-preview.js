/* ChatGPT Ads Preview. Page texts come from XL.t(), labels inside the ad from CONFIG.labels ("Ad language").
   Text that people type or that arrives in a link only ever becomes a text node or an input value.
   Formats, currencies, stock, languages, device and theme are picked from the fixed lists in CONFIG. */
(function () {
  'use strict';
  var $ = XL.$, $$ = XL.$$, el = XL.el, t = XL.t;

  /* Platform facts, all in one place. This platform changes often: check the sources, then update "checked".
     The page shows that date. The spec table and FAQ repeat these numbers in _src/tools/chatgpt-ads-preview/*.json. */
  var CONFIG = {
    checked: '2026-12-22',
    sources: {
      overview: 'https://help.openai.com/en/articles/20001207-chatgpt-ads-overview-for-advertisers',
      bulk: 'https://help.openai.com/en/articles/20001209-launch-campaigns',
      api: 'https://developers.openai.com/ads/campaign-management',
      logo: 'https://developers.openai.com/ads/api-reference/files',
      countries: 'https://help.openai.com/en/articles/20001245-ads-manager-availability',
      label: 'https://www.seroundtable.com/chatgpt-ads-drops-sponsored-label-41584.html' // third party: "Ad" replaced "Sponsored" in June 2026
    },
    headline: { min: 3, max: 50, rec: [16, 24] },  // overview, minimum: api
    description: { max: 100, rec: [32, 48] },      // overview
    url: { max: 2048 },                            // api
    question: { max: 200 },                        // our own limit
    answer: { max: 500 },                          // our own limit
    image: { min: 640, max: 1200, types: ['image/png', 'image/jpeg', 'image/webp'] }, // smallest size and WebP: api. Largest size, PNG and JPG only: bulk
    logo: { min: 128 },                            // logo
    formats: {                                     // overview, api, bulk (largest size)
      compact: { ratio: 1, size: [1200, 1200] },
      carousel: { ratio: 1, size: [1200, 1200], min: 4, max: 6 },
      hero: { ratio: 16 / 9, size: [1200, 675] },
      product: { ratio: 1, size: [1200, 1200] }
    },
    versions: 5,
    stock: ['in', 'out', 'pre'],
    currencies: ['USD', 'EUR', 'GBP', 'AED', 'AUD', 'BRL', 'CAD', 'CHF', 'CZK', 'DKK', 'HKD', 'INR', 'JPY', 'KRW', 'MXN', 'NOK', 'NZD', 'PLN', 'SEK', 'SGD', 'TRY', 'ZAR'],
    labels: {
      en: { name: 'English', locale: 'en-US', currency: 'USD', ad: 'Ad', more: 'Learn more', ask: 'Ask anything', warn: 'ChatGPT can make mistakes. Check important info.',
        stock: { in: 'In stock', out: 'Out of stock', pre: 'Preorder' }, image: 'Image', brand: 'Your brand', headline: 'Your headline', description: 'Your description', product: 'Your product',
        question: 'Which water bottle keeps drinks cold on a long hike?',
        answer: 'A steel bottle with double-wall insulation works best. It keeps water cold for most of the day, even in the sun. For a long hike, 750 ml to 1 litre is a good size that still fits a backpack pocket.',
        lead: 'One option that fits this:', ex: ['Cold water all day', 'Insulated steel bottle, 750 ml. Free returns.', 'Trail Bottle 750 ml', '29.00'] },
      de: { name: 'Deutsch', locale: 'de-DE', currency: 'EUR', ad: 'Anzeige', more: 'Mehr erfahren', ask: 'Stelle irgendeine Frage', warn: 'ChatGPT kann Fehler machen. Überprüfe wichtige Informationen.',
        stock: { in: 'Auf Lager', out: 'Nicht auf Lager', pre: 'Vorbestellbar' }, image: 'Bild', brand: 'Ihre Marke', headline: 'Ihre Überschrift', description: 'Ihre Beschreibung', product: 'Ihr Produkt',
        question: 'Welche Trinkflasche hält Wasser auf einer langen Wanderung kalt?',
        answer: 'Am besten eignet sich eine doppelwandige Edelstahlflasche. Sie hält Wasser fast den ganzen Tag kalt, auch in der Sonne. Für lange Touren sind 750 ml bis 1 Liter sinnvoll.',
        lead: 'Eine passende Option:', ex: ['Hält Wasser lange kalt', 'Isolierte Edelstahlflasche, 750 ml, leicht.', 'Trail-Flasche 750 ml', '29,00'] },
      es: { name: 'Español', locale: 'es-ES', currency: 'EUR', ad: 'Anuncio', more: 'Más información', ask: 'Pregunta lo que quieras', warn: 'ChatGPT puede cometer errores. Comprueba la información importante.',
        stock: { in: 'En stock', out: 'Agotado', pre: 'Reserva' }, image: 'Imagen', brand: 'Tu marca', headline: 'Tu título', description: 'Tu descripción', product: 'Tu producto',
        question: '¿Qué botella mantiene el agua fría en una ruta larga?',
        answer: 'La mejor opción es una botella de acero inoxidable con doble pared. Mantiene el agua fría casi todo el día, incluso al sol. Para una ruta larga, lo ideal es entre 750 ml y 1 litro.',
        lead: 'Una opción que encaja:', ex: ['Agua fría todo el día', 'Botella térmica de acero, 750 ml, muy ligera.', 'Botella Trail 750 ml', '29,00'] },
      fr: { name: 'Français', locale: 'fr-FR', currency: 'EUR', ad: 'Publicité', more: 'En savoir plus', ask: 'Poser une question', warn: 'ChatGPT peut commettre des erreurs. Vérifiez les informations importantes.',
        stock: { in: 'En stock', out: 'En rupture de stock', pre: 'Précommande' }, image: 'Image', brand: 'Votre marque', headline: 'Votre titre', description: 'Votre description', product: 'Votre produit',
        question: 'Quelle gourde garde l\u2019eau fraîche pendant une longue randonnée\u00a0?',
        answer: 'Le mieux est une gourde en inox à double paroi. Elle garde l\u2019eau fraîche presque toute la journée, même au soleil. Pour une longue randonnée, prévoyez entre 750 ml et 1 litre.',
        lead: 'Une option qui correspond\u00a0:', ex: ['De l\u2019eau fraîche partout', 'Gourde isotherme en inox, 750 ml, très légère.', 'Gourde Trail 750 ml', '29,00'] },
      pt: { name: 'Português', locale: 'pt-BR', currency: 'BRL', ad: 'Anúncio', more: 'Saiba mais', ask: 'Pergunte alguma coisa', warn: 'O ChatGPT pode cometer erros. Confira informações importantes.',
        stock: { in: 'Em estoque', out: 'Esgotado', pre: 'Pré-venda' }, image: 'Imagem', brand: 'Sua marca', headline: 'Seu título', description: 'Sua descrição', product: 'Seu produto',
        question: 'Qual garrafa mantém a água gelada em uma trilha longa?',
        answer: 'A melhor opção é uma garrafa de aço inox com parede dupla. Ela mantém a água gelada por quase o dia todo, mesmo no sol. Para uma trilha longa, o ideal é de 750 ml a 1 litro.',
        lead: 'Uma opção que combina:', ex: ['Água gelada o dia todo', 'Garrafa térmica de aço inox, 750 ml, leve.', 'Garrafa Trail 750 ml', '149,00'] },
      ru: { name: 'Русский', locale: 'ru-RU', currency: 'USD', ad: 'Реклама', more: 'Подробнее', ask: 'Спросите что-нибудь', warn: 'ChatGPT может допускать ошибки. Проверяйте важную информацию.',
        stock: { in: 'В наличии', out: 'Нет в наличии', pre: 'Предзаказ' }, image: 'Изображение', brand: 'Ваш бренд', headline: 'Ваш заголовок', description: 'Ваше описание', product: 'Ваш товар',
        question: 'Какая бутылка сохранит воду холодной в долгом походе?',
        answer: 'Лучше всего подойдёт стальная бутылка с двойными стенками. Она сохраняет воду холодной почти весь день, даже на солнце. Для долгого похода удобен объём от 750 мл до 1 литра.',
        lead: 'Подходящий вариант:', ex: ['Холодная вода весь день', 'Стальная термобутылка, 750 мл, лёгкая.', 'Бутылка Trail 750 мл', '29,00'] }
    }
  };
  var FORMATS = Object.keys(CONFIG.formats), LANGS = Object.keys(CONFIG.labels), PAGE = CONFIG.labels[XL.lang] ? XL.lang : 'en';
  var INK = { light: '#5d5d5d', dark: '#b4b4b4' }; // icon colour inside the mock-up. html2canvas cannot read currentColor

  /* ---------- state ---------- */
  var S, ui = { err: {}, touched: {}, client: false };
  function blank(format) { return { format: format || 'compact', headline: '', description: '', url: '', product: '', price: '', currency: CONFIG.labels[PAGE].currency, stock: 'in', img: {}, imgs: [], tiles: 0 }; }
  function fresh(keep) {
    var lang = keep ? keep.adlang : PAGE, L = CONFIG.labels[lang];
    return { active: 0, adlang: lang, device: keep ? keep.device : matchMedia('(max-width: 860px)').matches ? 'mobile' : 'desktop', theme: keep ? keep.theme : 'light', png: 'full',
      brand: '', logo: null, question: L.question, answer: L.answer, leadOn: false, lead: L.lead, versions: [blank()] };
  }
  function V() { return S.versions[S.active]; }
  function labels() { return CONFIG.labels[S.adlang]; }
  /* Object URLs stay alive while the page is open, because Undo and Duplicate reuse them. */
  function copyOf(v) {
    var c = Object.assign({}, v, { img: {}, imgs: v.imgs.map(function (m) { return Object.assign({}, m); }) });
    Object.keys(v.img).forEach(function (k) { c.img[k] = v.img[k] && Object.assign({}, v.img[k]); });
    return c;
  }
  function snapshot() { return Object.assign({}, S, { versions: S.versions.map(copyOf) }); }
  function use(state) { S = state; ui.err = {}; ui.touched = {}; changed(); }
  function changed() { render(); if (!ui.client) draft.save(); }

  /* ---------- links and drafts carry text and choices, never files ---------- */
  function pack(s) {
    s = s || S;
    return { s: 1, a: s.active, l: s.adlang, d: s.device, t: s.theme, b: s.brand, q: s.question, r: s.answer, o: s.leadOn, i: s.lead,
      v: s.versions.map(function (v) { return { f: v.format, h: v.headline, c: v.description, u: v.url, n: v.product, p: v.price, m: v.currency, k: v.stock, g: v.imgs.length || v.tiles }; }) };
  }
  function str(x, or) { return typeof x === 'string' ? x : typeof x === 'number' ? String(x) : or || ''; }
  function pick(x, list, or) { return list.indexOf(x) >= 0 ? x : or; }
  function unpack(o) {
    var s = fresh({ adlang: pick(o.l, LANGS, PAGE), device: pick(o.d, ['desktop', 'mobile'], 'desktop'), theme: pick(o.t, ['light', 'dark'], 'light') });
    s.brand = str(o.b); s.question = str(o.q, s.question); s.answer = str(o.r, s.answer); s.leadOn = o.o === true; s.lead = str(o.i, s.lead);
    var list = (Array.isArray(o.v) ? o.v : []).slice(0, CONFIG.versions).map(function (x) {
      var v = blank(pick(x && x.f, FORMATS, 'compact')); x = x || {};
      v.headline = str(x.h); v.description = str(x.c); v.url = str(x.u); v.product = str(x.n); v.price = str(x.p);
      v.currency = pick(x.m, CONFIG.currencies, v.currency); v.stock = pick(x.k, CONFIG.stock, 'in');
      v.tiles = Math.max(0, Math.min(CONFIG.formats.carousel.max, Math.floor(x.g) || 0));
      return v;
    });
    if (list.length) s.versions = list;
    s.active = Math.max(0, Math.min(s.versions.length - 1, Math.floor(o.a) || 0));
    return s;
  }
  /* Links from before December 2026: ?brand=&domain=&hl=&body=, and #v2: with one version */
  function fromOld(o) {
    var s = fresh({ adlang: pick(o.lang, LANGS, PAGE), device: pick(o.dev, ['desktop', 'mobile'], 'desktop'), theme: o.dark === true ? 'dark' : 'light' }), v = s.versions[0], url = str(o.url) || str(o.domain), sold = str(o.ps).toLowerCase();
    s.brand = str(o.brand); s.question = str(o.q) || str(o.query) || s.question; s.answer = str(o.ans) || str(o.answer) || s.answer;
    s.leadOn = o.showLeadIn === true; s.lead = str(o.leadIn) || s.lead;
    v.format = pick(o.fmt, FORMATS, 'compact'); v.headline = str(o.hl); v.description = str(o.body);
    v.url = url && !/^[a-z][a-z0-9+.-]*:/i.test(url) && XL.url(url) ? 'https://' + url : url;
    v.product = str(o.pn); v.price = str(o.pp); v.currency = pick(o.pc, CONFIG.currencies, v.currency);
    v.stock = /^pre|vorbestell|reserva|précom|pré-|предзаказ/.test(sold) ? 'pre' : /out of|sold|nicht|ausverkauft|agotad|rupture|épuis|esgotad|нет/.test(sold) ? 'out' : 'in'; // it used to be free text
    return s;
  }
  function empty() { return JSON.stringify(pack()) === JSON.stringify(pack(fresh(S))); }
  var draft = XL.draft('chatgpt', function () { return empty() ? null : pack(); }, function (d) { use(unpack(d)); });

  /* ---------- rules ---------- */
  function count(s) { return XL.chars(s).length; }
  function size(f) { return CONFIG.formats[f].size.join(' × '); }
  function goodUrl(u) { return /^https?:\/\//i.test(u.trim()) && !!XL.url(u); }
  /* 1299 | 1,299.00 | 1.299,00 | 29,5 -> number, anything else -> null */
  function amount(s) {
    s = s.replace(/[\s\u00a0\u202f']/g, '');
    if (!/^\d[\d.,]*$/.test(s)) return null;
    var at = Math.max(s.lastIndexOf('.'), s.lastIndexOf(',')), tail = s.length - at - 1;
    if (at < 0) return +s;
    var one = s.split(s[at]).length === 2, both = /\./.test(s) && /,/.test(s);
    return +(one && (both || tail !== 3) ? s.slice(0, at).replace(/[.,]/g, '') + '.' + s.slice(at + 1) : s.replace(/[.,]/g, ''));
  }
  function money(v) {
    var n = amount(v.price);
    return n === null ? v.price.trim() : new Intl.NumberFormat(labels().locale, { style: 'currency', currency: v.currency }).format(n);
  }
  /* what "cover" hides: axis x means left and right, y means top and bottom */
  function cut(m, ratio) {
    var wide = m.w / m.h > ratio, full = wide ? m.w : m.h, lost = full - (wide ? m.h * ratio : m.w / ratio), axis = wide ? 'x' : 'y', a = Math.round(lost * m[axis] / 100);
    return lost / full < 0.01 ? { axis: '' } : { axis: axis, a: a, b: Math.round(lost) - a };
  }
  function cutText(m, ratio) { var c = cut(m, ratio); return c.axis && t(ratio === 1 ? 'c.notSquare' : 'c.notWide') + ' ' + t(c.axis === 'x' ? 'c.cutX' : 'c.cutY', c); }

  function check(v, active) {
    var out = [], C = CONFIG, F = C.formats[v.format], shop = v.format === 'product';
    function add(level, key, field, vars) { out.push({ level: level, msg: (vars && vars.pre || '') + t('c.' + key, vars), field: field }); }
    var h = count(v.headline.trim()), d = count(v.description.trim()), norm = function (s) { return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
    if (shop) {
      if (!v.product.trim()) add('warn', 'nameMissing', 'f-product');
      if (!v.price.trim()) add('warn', 'priceMissing', 'f-price'); else if (amount(v.price) === null) add('error', 'priceBad', 'f-price');
    } else {
      if (h < C.headline.min) add('error', 'headShort', 'f-headline');
      else if (count(v.headline) > C.headline.max) add('error', 'headLong', 'f-headline');
      else if (h < C.headline.rec[0] || h > C.headline.rec[1]) add('tip', 'headRec', 'f-headline');
      if (count(v.description) > C.description.max) add('error', 'descLong', 'f-description');
      else if (d < C.description.rec[0] || d > C.description.rec[1]) add('tip', 'descRec', 'f-description');
      if (h >= 8 && norm(v.description).indexOf(norm(v.headline)) >= 0) add('tip', 'descSame', 'f-description');
    }
    if (!v.url.trim()) { if (!shop) add('error', 'urlMissing', 'f-url'); } // a product ad takes its link from the feed
    else if (count(v.url) > C.url.max) add('error', 'urlLong', 'f-url');
    else if (!goodUrl(v.url)) add('error', 'urlBad', 'f-url');

    function image(m, pre, field) {
      var big = { w: m.w, h: m.h, size: size(v.format), pre: pre }, c = cutText(m, F.ratio);
      if (m.w < C.image.min || m.h < C.image.min) add('error', 'imgSmall', field, big);
      else if (v.format === 'hero' && (m.w < F.size[0] || m.h < F.size[1])) add('tip', 'imgWide', field, big);
      if (c) out.push({ level: 'warn', msg: pre + c, field: field });
      if (shop) return; // bulk upload does not take product ads
      if (m.w > C.image.max || m.h > C.image.max) add('tip', 'imgLarge', field, big);
      if (m.type === 'image/webp') add('tip', 'imgWebp', field, { pre: pre });
    }
    if (active && ui.err.image) out.push({ level: 'error', msg: ui.err.image, field: v.format === 'carousel' ? v.imgs.length < F.max ? 'f-image' : 'car-del-0' : v.img[v.format] ? 'b-replace' : 'f-image' });
    if (v.format === 'carousel') {
      var n = v.imgs.length;
      if (n < F.min || n > F.max) add('error', 'carCount', 'f-image', { n: n });
      v.imgs.forEach(function (m, i) {
        for (var k = 0; k < i; k++) if (v.imgs[k].id === m.id) { add('error', 'carSame', 'car-del-' + i, { a: k + 1, b: i + 1 }); break; }
        image(m, t('imageN', { n: i + 1 }) + ': ', 'car-del-' + i);
      });
    } else if (v.img[v.format]) image(v.img[v.format], '', 'b-replace');
    else add('warn', 'imgMissing', 'f-image');

    if (active && ui.err.logo) out.push({ level: 'error', msg: ui.err.logo, field: 'f-logo' });
    if (!S.logo) add('warn', 'logoMissing', 'f-logo');
    else {
      if (S.logo.w < C.logo.min || S.logo.h < C.logo.min) add('warn', 'logoSmall', 'f-logo', S.logo);
      if (cut(S.logo, 1).axis) add('warn', 'logoShape', 'f-logo');
    }
    if (count(S.question) > C.question.max) add('error', 'questionLong', 'f-question');
    if (count(S.answer) > C.answer.max) add('error', 'answerLong', 'f-answer');
    return out;
  }

  /* ---------- update the page in place: images keep loading, focus and scroll position stay ---------- */
  function patch(a, b) {
    if (a.nodeName !== b.nodeName || a.id !== b.id) return a.replaceWith(b); // another id is another control, with its own listeners
    if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
    Array.from(a.attributes).forEach(function (x) { if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); });
    Array.from(b.attributes).forEach(function (x) { if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
    if (a.nodeName === 'INPUT' && a.value !== b.value) a.value = b.value;
    kids(a, b);
  }
  function kids(a, b) {
    var old = Array.from(a.childNodes), next = Array.from(b.childNodes);
    next.forEach(function (n, i) { if (old[i]) patch(old[i], n); else a.appendChild(n); });
    old.slice(next.length).forEach(function (n) { n.remove(); });
  }
  function sync(box, nodes) { kids(box, el('div', {}, nodes)); }

  /* ---------- the mock-up ---------- */
  var ICONS = {
    chevron: 'M7 10l5 5 5-5', left: 'M14.5 6l-6 6 6 6', right: 'M9.5 6l6 6-6 6', arrow: 'M5 12h13M13 6.5l5.5 5.5-5.5 5.5', plus: 'M12 5v14M5 12h14', menu: 'M4 8h16M4 16h11',
    copy: 'M9 11a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2zM15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3',
    up: 'M7 11v9M7 11l3.8-7c1.3 0 2.4 1 2.4 2.4V10H18a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 16.8 20H5.5a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 5.5 11z',
    down: 'M17 13V4M17 13l-3.8 7c-1.3 0-2.4-1-2.4-2.4V14H6a2 2 0 0 1-2-2.4l1.2-6A2 2 0 0 1 7.2 4h11.3A1.5 1.5 0 0 1 20 5.5v6a1.5 1.5 0 0 1-1.5 1.5z',
    share: 'M12 15V4M8 7.5L12 3.5l4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5', redo: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15',
    mic: 'M12 3.5a2.7 2.7 0 0 1 2.7 2.7v5a2.7 2.7 0 0 1-5.4 0v-5A2.7 2.7 0 0 1 12 3.5zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5', wave: 'M6 10v4M10 7v10M14 9v6M18 11v2',
    write: 'M12.5 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-5.5M18 3.8a1.8 1.8 0 0 1 2.5 2.5L13 13.8l-3.2.7.7-3.2z',
    image: 'M4 7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17zM4.5 17L9 12.5l3.5 3.5 3-3 4 4M9 8.5v.01'
  };
  function icon(name, color, px) {
    return el('svg', { viewBox: '0 0 24 24', width: px || 20, height: px || 20, fill: 'none', stroke: color || INK[S.theme], 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
      name === 'dots' ? [5, 12, 19].map(function (x) { return el('circle', { cx: x, cy: 12, r: 1.6, fill: color || INK[S.theme], stroke: 'none' }); }) : el('path', { d: ICONS[name] }));
  }
  function lines(text) { return text.split(/\r?\n/).map(function (s) { return el('p', { text: s || '\u00a0', class: s ? null : 'gap' }); }); }
  function word(cls, value, placeholder) { var on = value.trim(); return el('div', { class: cls + (on ? '' : ' ph'), text: on ? value : placeholder }); }
  function pic(m, label, cls) {
    return el('div', { class: 'cg-pic' + (cls ? ' ' + cls : '') + (m ? '' : ' none'), role: 'img', 'aria-label': label,
      style: m ? { backgroundImage: 'url("' + m.url + '")', backgroundPosition: m.x + '% ' + m.y + '%' } : null }, !m && icon('image', null, 28));
  }
  function logo() {
    var m = S.logo, name = S.brand.trim() || labels().brand;
    return el('span', { class: 'cg-logo' + (m ? '' : ' none'), 'aria-hidden': 'true', text: m ? '' : XL.chars(name)[0].toUpperCase(), style: m ? { backgroundImage: 'url("' + m.url + '")' } : null });
  }
  function card(v) {
    var L = labels(), f = v.format, more = function (cls) { return el('span', { class: cls }, L.more, cls === 'cg-link' && icon('arrow', S.theme === 'dark' ? '#ececec' : '#0d0d0d', 16)); };
    var brand = el('div', { class: 'cg-by' }, logo(), word('cg-name', S.brand, L.brand), el('span', { class: 'cg-label', text: L.ad }), icon('dots', null, 18));
    var copy = [word('cg-head', v.headline, L.headline), word('cg-desc', v.description, L.description)];
    if (f === 'compact') return el('div', { class: 'cg-card compact' }, pic(v.img.compact, L.image), el('div', { class: 'cg-copy' }, brand, copy, more('cg-link')));
    if (f === 'hero') return el('div', { class: 'cg-card hero' }, brand, pic(v.img.hero, L.image, 'wide'), copy, more('cg-btn'));
    if (f === 'product') return el('div', { class: 'cg-card product' }, brand, pic(v.img.product, L.image), word('cg-head', v.product, L.product),
      word('cg-price-tag', v.price.trim() ? money(v) : '', money({ price: L.ex[3], currency: v.currency })), el('div', { class: 'cg-stock ' + v.stock }, el('i'), L.stock[v.stock]));
    for (var shots = v.imgs.slice(), full = shots.length ? CONFIG.formats.carousel.min : v.tiles || CONFIG.formats.carousel.min; shots.length < full;) shots.push(null);
    var nav = function (dir, key) { return el('button', { type: 'button', class: 'cg-nav ' + key, 'data-go': dir, lang: PAGE, 'aria-label': t(dir < 0 ? 'prevImage' : 'nextImage') }, icon(key, S.theme === 'dark' ? '#ececec' : '#0d0d0d', 20)); };
    return el('div', { class: 'cg-card carousel' }, brand,
      el('div', { class: 'cg-reel' }, el('div', { class: 'cg-track', tabindex: 0, role: 'group', 'aria-label': t('images') }, shots.map(function (m, i) { return pic(m, L.image + ' ' + (i + 1) + ' / ' + shots.length); })), nav(-1, 'left'), nav(1, 'right')),
      copy, more('cg-btn'));
  }
  function screen(v) {
    var L = labels(), phone = S.device === 'mobile', dark = S.theme === 'dark', fg = dark ? '#ececec' : '#0d0d0d';
    return el('div', { class: 'cg-t cg-screen ' + S.device + ' ' + S.theme, lang: S.adlang },
      phone && el('div', { class: 'cg-status', 'aria-hidden': 'true' }, el('span', { text: '9:41' }),
        el('svg', { viewBox: '0 0 64 14', width: 64, height: 14, fill: fg }, [0, 1, 2, 3].map(function (i) { return el('rect', { x: i * 4.5, y: 8 - i * 2, width: 3, height: 4 + i * 2, rx: 1 }); }),
          el('path', { d: 'M22 5.2a9 9 0 0112 0M24.3 7.8a5.5 5.5 0 017.4 0M28 10.8v.1', fill: 'none', stroke: fg, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
          el('rect', { x: 39.7, y: 1.7, width: 20, height: 10.6, rx: 3.2, fill: 'none', stroke: fg, 'stroke-opacity': 0.45 }), el('rect', { x: 41.3, y: 3.3, width: 16.8, height: 7.4, rx: 1.9 }), el('rect', { x: 61, y: 5, width: 1.5, height: 4, rx: 0.75 }))),
      el('div', { class: 'cg-top' }, phone && icon('menu', fg, 22), el('span', { class: 'cg-model' }, 'ChatGPT', icon('chevron', null, 16)), el('span', { class: 'cg-tag', lang: PAGE, text: t('mockup') }), phone && icon('write', fg, 22)),
      el('div', { class: 'cg-chat' },
        el('div', { class: 'cg-q' }, lines(S.question.trim() || L.question)),
        el('div', { class: 'cg-a' }, lines(S.answer.trim() || L.answer)),
        el('div', { class: 'cg-acts', 'aria-hidden': 'true' }, ['copy', 'up', 'down', 'share', 'redo', 'dots'].map(function (n) { return icon(n, null, 18); })),
        el('div', { class: 'cg-below' }, S.leadOn && el('p', { class: 'cg-lead', text: S.lead.trim() || L.lead }), card(v))),
      el('div', { class: 'cg-foot', 'aria-hidden': 'true' },
        el('div', { class: 'cg-ask' }, icon('plus', fg, 22), el('span', { text: L.ask }), icon('mic', fg, 20), el('b', {}, icon('wave', dark ? '#0d0d0d' : '#ffffff', 20))),
        el('p', { text: L.warn })));
  }

  /* The screen has a fixed size, like the real device, and is scaled down to the space there is. */
  function fit() {
    var box = $('#stage'), inner = box.firstElementChild, node = inner.firstElementChild;
    if (!node || !box.clientWidth) return;
    var k = Math.min(1, (box.clientWidth - 1) / node.offsetWidth);
    inner.style.transform = 'translateX(' + Math.max(0, (box.clientWidth - node.offsetWidth * k) / 2) + 'px) scale(' + k + ')';
    box.style.height = Math.ceil(node.offsetHeight * k) + 'px';
  }
  function arrows(root) {
    $$('.cg-reel', root).forEach(function (r) {
      var a = r.firstElementChild, room = a.scrollWidth - a.clientWidth;
      $$('.cg-nav', r).forEach(function (b) { b.setAttribute('aria-disabled', b.getAttribute('data-go') < 0 ? a.scrollLeft < 2 : a.scrollLeft > room - 2); });
    });
  }

  /* ---------- the form ---------- */
  function problem(id, msg) {
    var f = $('#f-' + id);
    $('#e-' + id).textContent = msg || '';
    if (msg) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
  }
  function limit(id, text, lim, msg) {
    var n = count(text), over = n > lim.max, c = $('#c-' + id);
    c.textContent = n + ' / ' + lim.max;
    c.className = 'counter' + (over ? ' over' : lim.rec && n > lim.rec[1] ? ' warn' : '');
    problem(id, over ? t('over', { n: n - lim.max, max: lim.max }) : msg);
  }
  function urlProblem(u) {
    var typing = document.activeElement === $('#f-url'), start = /^https?:\/\//i.test(u) || 'https://'.indexOf(u.toLowerCase()) === 0 || 'http://'.indexOf(u.toLowerCase()) === 0;
    if (!u.trim()) return ui.touched.url && !typing && V().format !== 'product' ? t('c.urlMissing') : '';
    if (count(u) > CONFIG.url.max) return t('c.urlLong');
    return goodUrl(u) || (typing && start) ? '' : t('c.urlBad');
  }
  /* Messages under the fields. Also runs when a field loses focus. The list of checks stays as it is then, or a click on it would get lost. */
  function messages() {
    var v = V();
    limit('headline', v.headline, CONFIG.headline, ui.touched.headline && document.activeElement !== $('#f-headline') && count(v.headline.trim()) < CONFIG.headline.min && t('c.headShort'));
    limit('description', v.description, CONFIG.description);
    limit('question', S.question, CONFIG.question);
    limit('answer', S.answer, CONFIG.answer);
    problem('price', v.format === 'product' && v.price.trim() && amount(v.price) === null && t('c.priceBad'));
    problem('url', urlProblem(v.url));
  }
  /* crop box and slider. get() returns the live image, so the listeners survive every redraw */
  function cropper(id, get, ratio) {
    var m = get(), axis = cut(m, ratio).axis;
    function set(p) { var m = get(), a = m && cut(m, ratio).axis; if (a && m[a] !== p[a]) { m[a] = p[a]; changed(); } }
    var box = el('div', { class: 'cg-crop', id: 'crop-' + id, 'data-crop': axis ? 'on' : 'off', tabindex: axis ? 0 : null, role: axis ? 'slider' : 'img', 'aria-label': t(axis ? 'crop' : 'image'),
      'aria-valuemin': axis ? 0 : null, 'aria-valuemax': axis ? 100 : null, 'aria-valuenow': axis ? m[axis] : null, 'aria-orientation': axis ? (axis === 'x' ? 'horizontal' : 'vertical') : null,
      style: { aspectRatio: String(ratio), backgroundImage: 'url("' + m.url + '")', backgroundPosition: m.x + '% ' + m.y + '%' } });
    XL.cropper(box, function () { var m = get(); return { x: m.x, y: m.y }; }, set);
    var slide = axis && el('input', { type: 'range', min: 0, max: 100, step: 1, 'aria-label': t('crop'), value: String(m[axis]), oninput: function (e) { var p = {}; p[cut(get(), ratio).axis] = +e.target.value; set(p); } });
    return { box: box, slide: slide };
  }
  function singleImage() {
    var f = V().format, r = CONFIG.formats[f].ratio, m = V().img[f], c = cropper('image', function () { return V().img[V().format]; }, r), text = cutText(m, r);
    return el('div', { id: 'image-one', class: 'cg-single' + (r > 1 ? ' wide' : '') }, c.box,
      el('div', { class: 'cg-info' }, el('b', { text: m.name }), el('span', { class: 'hint', text: t('px', m) }), text && el('span', { class: 'cg-cut', text: text }), c.slide || '', el('span', { class: 'hint', text: text ? t('cropHint') : '' }),
        el('div', { class: 'actions' }, el('button', { type: 'button', class: 'btn-quiet', id: 'b-replace', text: t('replace'), 'data-act': 'replace' }), el('button', { type: 'button', class: 'btn-quiet', text: t('remove'), 'data-act': 'remove' }))));
  }
  function reorder(from, to) {
    if (!XL.move(V().imgs, from, to)) return;
    var up = document.activeElement && document.activeElement.textContent === '↑';
    changed();
    var b = $$('.move button', $$('#image-edit .cg-row')[to]), go = b[up ? 0 : 1].disabled ? b[up ? 1 : 0] : b[up ? 0 : 1];
    go.focus();
  }
  function carouselRows() {
    var list = V().imgs;
    return list.map(function (m, i) {
      var c = cropper('car-' + i, function () { return V().imgs[i]; }, 1), text = cutText(m, 1), name = t('imageN', { n: i + 1 });
      return el('div', { id: 'image-row-' + i, class: 'cg-row' }, c.box,
        el('div', { class: 'cg-info' }, el('b', { text: name + ' · ' + m.name }), el('span', { class: 'hint', text: t('px', m) }), text && el('span', { class: 'cg-cut', text: text }), c.slide || ''),
        el('div', { class: 'cg-row-btns' }, XL.moveButtons(i, list.length, name, reorder), el('button', { type: 'button', class: 'icon-btn', id: 'car-del-' + i, 'data-act': 'drop', 'data-i': i, 'aria-label': t('remove') + ': ' + name, text: '×' })));
    });
  }

  /* ---------- one render for typing, links, example, draft, undo and reset ---------- */
  function render() {
    var v = V(), f = v.format, many = f === 'carousel', shop = f === 'product', has = many ? v.imgs.length : v.img[f] ? 1 : 0;
    if (S.png === 'all' && S.versions.length < 2) S.png = 'full';
    $$('[data-f]').forEach(function (n) {
      var k = n.getAttribute('data-f'), x = k in v ? v[k] : S[k];
      if (n.type === 'checkbox') n.checked = x; else if (n.type === 'radio') n.checked = n.value === x; else if (n.value !== x) n.value = x;
    });
    $$('[data-for]').forEach(function (n) { n.hidden = n.getAttribute('data-for').split(' ').indexOf(f) < 0; });
    $('#format-note').textContent = t('fmtNote.' + f);
    messages();
    ['question', 'answer', 'lead'].forEach(function (k) { $('#f-' + k).placeholder = labels()[k]; });
    $('#b-https').hidden = /^[a-z][a-z0-9+.-]*:/i.test(v.url) || !XL.url(v.url);
    $('#lead-field').hidden = !S.leadOn;

    problem('logo', ui.err.logo);
    sync($('#logo-box'), [logo()]);
    $('#logo-btn').textContent = S.logo ? t('replace') : CHOOSE;
    $('#b-logo-del').hidden = !S.logo;
    problem('image', ui.err.image);
    $('#l-image').textContent = t(many ? 'images' : shop ? 'productImage' : 'image');
    $('#image-pick').textContent = t(many ? 'imagesPick' : 'imagePick');
    $('#h-image').textContent = t('imageHint', { size: size(f) });
    $('#f-image').multiple = many;
    $('#image-drop').hidden = many ? has >= CONFIG.formats.carousel.max : !!has;
    sync($('#image-edit'), many ? carouselRows() : has ? singleImage() : []);

    sync($('#versions'), S.versions.map(function (x, i) { return el('button', { type: 'button', role: 'tab', 'data-v': String(i), 'aria-selected': String(i === S.active), tabindex: i === S.active ? '0' : '-1', text: t('version', { n: i + 1 }) }); }));
    ['#b-add', '#b-dup'].forEach(function (b) { $(b).setAttribute('aria-disabled', S.versions.length >= CONFIG.versions); });
    $('#f-png option[value=all]').disabled = S.versions.length < 2;
    $('#b-del').hidden = S.versions.length < 2;
    $('#version-bar').hidden = ui.client && S.versions.length < 2;

    sync($('#stage').firstElementChild, screen(v));
    $('#stage-note').hidden = f === 'compact';
    $('#stage-note').textContent = XL.pair(t('fmt.' + f), t('fmtNote.' + f));
    $('#lands').hidden = !v.url.trim();
    $('#lands-url').textContent = v.url;
    XL.checks($('#checks'), check(v, true));
    $('#compare').hidden = S.versions.length < 2;
    sync($('#compare-grid'), S.versions.length < 2 ? [] : S.versions.map(function (x, i) { return versionCard(x, i, true); }));
    fit(); arrows();
  }
  function versionCard(v, i, live) {
    var n = check(v, i === S.active).filter(function (x) { return x.level === 'error'; }).length, name = t('version', { n: i + 1 });
    return el('figure', { class: 'cg-item' + (live && i === S.active ? ' on' : '') }, el('figcaption', {}, el('strong', { text: name }), el('span', { text: t('fmt.' + v.format) }),
      live && n > 0 && el('span', { class: 'chip chip-error edit-only', text: XL.pair(t('level.error'), n) }),
      live && el('button', { type: 'button', class: 'btn-quiet edit-only', 'data-open': i, 'aria-label': XL.pair(t('editVersion'), name), text: t('editVersion') })),
      el('div', { class: 'cg-t mobile ' + S.theme, lang: S.adlang }, card(v)));
  }

  /* ---------- typing and choices ---------- */
  function change(k, x) {
    var v = V(), old = labels(), was = v.format;
    if (k in v) v[k] = x; else S[k] = x;
    ui.err = {}; // a refused file changed nothing, so its message goes with the next edit
    if (k === 'adlang') ['question', 'answer', 'lead'].forEach(function (n) { if (S[n] === old[n]) S[n] = labels()[n]; }); // untouched sample text follows the language
    if (k === 'format') {
      if (x !== 'carousel' && v.img[x] === undefined && v.img[was]) v.img[x] = Object.assign({}, v.img[was], { x: 50, y: 50 }); // show the same image in the new shape
      XL.track('format_view', { format: x });
    }
    changed();
  }
  $('.tool-section').addEventListener('input', function (e) { var k = e.target.getAttribute('data-f'); if (k) change(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); });
  $('.pane-edit').addEventListener('focusout', function (e) { var k = e.target.getAttribute('data-f'); if (k) { ui.touched[k] = true; setTimeout(messages); } });
  $('#b-https').addEventListener('click', function () { change('url', 'https://' + V().url.trim()); $('#f-url').focus(); });

  /* ---------- files ---------- */
  function read(file) {
    return XL.image(file, { types: CONFIG.image.types }).then(function (m) {
      return file.arrayBuffer().then(function (buf) { // same bytes, same id: finds a carousel image that was added twice
        for (var b = new Uint8Array(buf), h = 5381, i = 0; i < b.length; i++) h = (h * 33 ^ b[i]) >>> 0;
        return Object.assign(m, { id: b.length + '-' + h, x: 50, y: 50 });
      });
    });
  }
  function why(e) { return t(e === 'type' ? 'c.imgType' : 'c.imgRead'); }
  function takeLogo(file) {
    read(file).then(function (m) { S.logo = m; ui.err.logo = ''; XL.track('creative_added', { type: 'logo' }); }, function (e) { ui.err.logo = why(e); }).then(changed);
  }
  function takeImages(files) {
    var v = V(), f = v.format, bad = '';
    Promise.all(Array.from(files).slice(0, f === 'carousel' ? files.length : 1).map(function (x) { return read(x).catch(function (e) { bad = why(e); return null; }); })).then(function (list) {
      list = list.filter(Boolean);
      if (f === 'carousel') {
        var room = CONFIG.formats.carousel.max - v.imgs.length;
        if (list.length > room) bad = t('c.carMax', { n: list.length - room });
        v.imgs = v.imgs.concat(list.slice(0, room));
      } else if (list[0]) v.img[f] = list[0];
      ui.err.image = bad;
      if (list.length) XL.track('creative_added', { type: 'image', format: f });
      changed();
    });
  }
  XL.dropzone($('#m-logo'), $('#f-logo'), takeLogo);
  XL.dropzone($('#m-image'), $('#f-image'), function (file, files) { takeImages(files); });
  document.addEventListener('paste', function (e) {
    var d = e.clipboardData, f = d && Array.from(d.files).filter(function (x) { return /^image\//.test(x.type); })[0];
    if (!f || ui.client || Array.from(d.types).indexOf('text/plain') >= 0) return; // Word and Excel copy a picture along with the text: keep the text
    e.preventDefault(); takeImages([f]);
  });
  ['dragover', 'drop'].forEach(function (n) { window.addEventListener(n, function (e) { if (e.dataTransfer && Array.from(e.dataTransfer.types).indexOf('Files') >= 0) e.preventDefault(); }); }); // a file dropped beside the field must not replace the page
  XL.sortable($('#image-edit'), '.cg-row', reorder);
  $('#b-logo-del').addEventListener('click', function () { S.logo = null; ui.err.logo = ''; changed(); $('#f-logo').focus(); });
  $('#image-edit').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'), act = b && b.getAttribute('data-act'), v = V();
    if (act === 'replace') $('#f-image').click();
    if (act === 'remove') { v.img[v.format] = null; ui.err.image = ''; changed(); $('#f-image').focus(); }
    if (act === 'drop') { v.imgs.splice(+b.getAttribute('data-i'), 1); ui.err.image = ''; changed(); ($('#car-del-0') || $('#f-image')).focus(); }
  });

  /* ---------- versions ---------- */
  XL.tabs($('#versions'), function (i) { open(+i); });
  function open(i) { S.active = i; ui.err = {}; ui.touched = {}; changed(); }
  function insert(v) {
    if (S.versions.length >= CONFIG.versions) return XL.toast(t('versionMax'));
    S.versions.splice(S.active + 1, 0, v);
    open(S.active + 1);
    XL.track('version_added', { count: S.versions.length });
    XL.say(t('versionAdded', { n: S.active + 1 }));
  }
  $('#b-add').addEventListener('click', function () { insert(blank(V().format)); });
  $('#b-dup').addEventListener('click', function () { insert(copyOf(V())); });
  $('#b-del').addEventListener('click', function () {
    if (S.versions.length < 2) return;
    var before = snapshot(), n = S.active + 1;
    S.versions.splice(S.active, 1); open(Math.min(S.active, S.versions.length - 1));
    XL.toast(t('versionRemoved', { n: n }), t('undo'), function () { use(before); });
  });
  $('#compare-grid').addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (b) { open(+b.getAttribute('data-open')); XL.focusField(V().format === 'product' ? 'f-product' : 'f-headline'); } });

  /* carousel arrows work in the preview and in the comparison */
  $('.tool-section').addEventListener('click', function (e) {
    var b = e.target.closest('.cg-nav'), track = b && b.parentNode.firstElementChild;
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    track.scrollBy({ left: b.getAttribute('data-go') * (track.firstElementChild.offsetWidth + 8), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  $('.tool-section').addEventListener('scroll', function (e) { if (e.target.classList.contains('cg-track')) arrows(); }, true);

  /* phones: Preview opens at its top, Edit goes back to the field you left */
  var bar = $('.mode-tabs'), grid = $('.tool-grid'), from, y, spot = 0;
  ['click', 'keydown'].forEach(function (n) {
    bar.addEventListener(n, function () { from = grid.getAttribute('data-mode'); y = window.scrollY; }, true);
    bar.addEventListener(n, function () {
      if (grid.getAttribute('data-mode') === from) return;
      var top = grid.getBoundingClientRect().top + window.scrollY - bar.offsetHeight;
      if (from === 'edit') spot = y;
      window.scrollTo({ top: from === 'edit' || spot < top ? Math.min(y, top) : spot, behavior: 'instant' });
    });
  });

  /* ---------- example, reset ---------- */
  /* The sample brand is made up and drawn here, so the example needs no image files. Drawn at once: a click right after it already sees the example. */
  function paint(w, h, name, draw) {
    var c = el('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    for (var raw = atob(c.toDataURL('image/jpeg', 0.92).split(',')[1]), b = new Uint8Array(raw.length), i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
    return { url: URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })), w: w, h: h, type: 'image/jpeg', name: name, id: name, x: 50, y: 50 };
  }
  function shade(x, x0, y0, x1, y1, stops) { var g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); }); return g; }
  function box(x, l, t, w, h, r) { x.beginPath(); (x.roundRect || x.rect).call(x, l, t, w, h, r); x.fill(); } // Safari 15 has no roundRect
  function hill(x, w, h, color, pts) { x.fillStyle = color; x.beginPath(); x.moveTo(0, h); pts.forEach(function (p) { x.lineTo(p[0] * w, p[1] * h); }); x.lineTo(w, h); x.fill(); }
  function peaks(x, cx, y, s) { x.beginPath(); x.moveTo(cx - s, y); x.lineTo(cx - s * 0.3, y - s); x.lineTo(cx + s * 0.05, y - s * 0.5); x.lineTo(cx + s * 0.3, y - s * 0.85); x.lineTo(cx + s, y); x.closePath(); x.fill(); }
  function bottle(x, cx, base, h, tone) { // tone: [edge, main]
    var w = h * 0.3, l = cx - w / 2;
    var glow = x.createRadialGradient(0, 0, 0, 0, 0, w); glow.addColorStop(0.35, 'rgba(10,25,40,.34)'); glow.addColorStop(1, 'rgba(10,25,40,0)');
    x.save(); x.translate(cx, base); x.scale(1, 0.13); x.fillStyle = glow; x.beginPath(); x.arc(0, 0, w, 0, 7); x.fill(); x.restore();
    x.lineWidth = h * 0.022; x.strokeStyle = '#1d2a36'; x.beginPath(); x.arc(cx, base - h * 0.93, w * 0.3, Math.PI, 0); x.stroke();
    x.fillStyle = shade(x, l, 0, l + w, 0, ['#101a24', '#33475a', '#101a24']); box(x, cx - w * 0.39, base - h * 0.94, w * 0.78, h * 0.14, h * 0.018);
    x.fillStyle = shade(x, l, 0, l + w, 0, ['#8f9ba6', '#eef2f5', '#8f9ba6']); box(x, cx - w * 0.33, base - h * 0.805, w * 0.66, h * 0.03, 2);
    x.fillStyle = shade(x, l, 0, l + w, 0, [tone[0], tone[1], tone[1], tone[0]]); box(x, l, base - h * 0.78, w, h * 0.78, [w * 0.36, w * 0.36, w * 0.14, w * 0.14]);
    x.fillStyle = 'rgba(255,255,255,.3)'; box(x, l + w * 0.14, base - h * 0.67, w * 0.09, h * 0.56, w * 0.05);
    x.fillStyle = 'rgba(255,255,255,.94)'; peaks(x, cx + w * 0.06, base - h * 0.34, w * 0.22);
  }
  var TONES = [['#0b5f63', '#17979b'], ['#b8472f', '#ee7a5a'], ['#1f3557', '#3d5f92'], ['#b07a12', '#efb23a'], ['#4d6b4f', '#86a883']];
  var SKIES = [['#e8f6f4', '#bfe3df'], ['#fdeee6', '#f7cdb9'], ['#e9eff8', '#c3d2e8'], ['#fdf5df', '#f6dfa4'], ['#eff4ec', '#cfddc9']];
  function shot(i, name) {
    return paint(1200, 1200, name, function (x, w, h) {
      x.fillStyle = shade(x, 0, 0, 0, h, SKIES[i]); x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(w / 2, h * 0.48, w * 0.34, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(w / 2, h * 0.905, w * 0.42, h * 0.05, 0, 0, 7); x.fill();
      bottle(x, w / 2, h * 0.9, h * 0.78, TONES[i]);
    });
  }
  function scene(name) {
    return paint(1200, 675, name, function (x, w, h) {
      x.fillStyle = shade(x, 0, 0, 0, h, ['#8fd0dc', '#d9f0ee', '#fdf1dd']); x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,244,214,.95)'; x.beginPath(); x.arc(w * 0.27, h * 0.34, h * 0.11, 0, 7); x.fill();
      hill(x, w, h, '#a9cfd3', [[0, 0.56], [0.14, 0.38], [0.25, 0.52], [0.42, 0.26], [0.56, 0.5], [0.72, 0.33], [0.88, 0.52], [1, 0.42]]);
      hill(x, w, h, '#5f9da3', [[0, 0.7], [0.16, 0.56], [0.33, 0.7], [0.48, 0.52], [0.68, 0.72], [0.86, 0.56], [1, 0.66]]);
      hill(x, w, h, '#2b6a70', [[0, 0.86], [0.22, 0.74], [0.46, 0.85], [0.7, 0.76], [1, 0.84]]);
      bottle(x, w * 0.6, h * 0.95, h * 0.7, TONES[3]); bottle(x, w * 0.88, h * 0.95, h * 0.7, TONES[1]); bottle(x, w * 0.74, h * 0.97, h * 0.8, TONES[0]);
    });
  }
  var art;
  $('#b-example').addEventListener('click', function () {
    var before = snapshot(), had = !empty(), L = labels(), pick = function (m) { return Object.assign({}, m); };
    art = art || {
      logo: paint(256, 256, 'logo.jpg', function (x) { x.fillStyle = shade(x, 0, 0, 256, 256, ['#17979b', '#0b5f63']); x.fillRect(0, 0, 256, 256); x.fillStyle = '#ffffff'; peaks(x, 128, 178, 92); }),
      hero: scene('hero.jpg'), shots: TONES.map(function (c, i) { return shot(i, 'bottle-' + (i + 1) + '.jpg'); })
    };
    S.brand = 'Tarnwell'; S.logo = art.logo; S.question = L.question; S.answer = L.answer; S.lead = L.lead;
    Object.assign(V(), { headline: L.ex[0], description: L.ex[1], product: L.ex[2], price: L.ex[3], currency: L.currency, stock: 'in', url: 'https://www.example.com/bottles', imgs: art.shots.map(pick),
      img: { compact: pick(art.shots[0]), hero: pick(art.hero), product: pick(art.shots[0]) } });
    ui.err = {}; ui.touched = {}; changed();
    XL.toast(t('exampleDone'), had && t('undo'), function () { use(before); });
  });
  $('#b-reset').addEventListener('click', function () { XL.reset(snapshot, use, fresh(S)); });

  /* ---------- share, copy, CSV, PNG ---------- */
  $('#b-share').addEventListener('click', function () { XL.shareLink(pack(), t('shareNote')); });
  function asText() {
    var row = function (k, x) { return x && x.trim() ? XL.pair(t('out.' + k), x) : ''; };
    return [row('brand', S.brand)].concat(S.versions.map(function (v, i) {
      var shop = v.format === 'product';
      return [t('version', { n: i + 1 }), row('format', t('fmt.' + v.format)), shop ? row('product', v.product) : row('headline', v.headline), shop ? row('price', v.price && money(v)) : row('description', v.description),
        shop ? row('stock', labels().stock[v.stock]) : '', row('url', v.url)].filter(Boolean).join('\n');
    }), [[row('question', S.question), row('answer', S.answer), S.leadOn ? row('lead', S.lead) : ''].filter(Boolean).join('\n')]).filter(Boolean).join('\n\n');
  }
  $('#b-copy').addEventListener('click', function () { XL.copy(asText()).then(function () { XL.toast(t('textCopied')); }, function () { window.prompt(t('textPrompt'), asText()); }); });
  /* "Ad title", "Ad copy" and "Landing page URL" are the field names in OpenAI's bulk upload checklist, so they stay in English */
  $('#b-csv').addEventListener('click', function () {
    XL.save('chatgpt-ads.csv', XL.csv([['Version', 'Ad title', 'Ad copy', 'Landing page URL']].concat(S.versions.map(function (v, i) {
      return v.format === 'product' ? [i + 1, v.product, v.price && money(v), v.url] : [i + 1, v.headline, v.description, v.url];
    }))), 'text/csv;charset=utf-8');
  });
  /* The picture is drawn from a copy in full size, so it looks the same from a phone and from a desktop. */
  $('#b-png').addEventListener('click', function () {
    var v = V(), dark = S.theme === 'dark', what = S.png, button = this;
    if (button.disabled) return;
    button.disabled = true;
    var nodes = what === 'full' ? [screen(v)] : what === 'card' ? [el('div', { class: 'cg-t cg-alone ' + S.device + ' ' + S.theme + ' ' + v.format }, card(v))] : S.versions.map(function (x, i) { return versionCard(x, i); });
    var room = el('div', { class: 'cg-out ' + S.theme, 'aria-hidden': 'true' }, nodes);
    document.body.appendChild(room);
    var from = $$('.cg-track', what === 'all' ? $('#compare-grid') : $('#stage'));
    $$('.cg-track', room).forEach(function (x, i) { if (from[i]) x.scrollLeft = from[i].scrollLeft; });
    arrows(room);
    XL.png(nodes, 'chatgpt-ad-' + (what === 'all' ? 'versions' : v.format + '-' + what) + '.png', { page: dark ? '#171717' : '#ffffff', dark: dark }).then(function () { room.remove(); button.disabled = false; });
  });

  /* ---------- start ---------- */
  var CHOOSE = $('#logo-btn').textContent;
  XL.fill($('#f-adlang'), LANGS.map(function (k) { return el('option', { value: k, text: CONFIG.labels[k].name }); }));
  XL.fill($('#f-currency'), CONFIG.currencies.map(function (k) { return el('option', { value: k, text: k }); }));
  XL.fill($('#f-stock'), CONFIG.stock.map(function (k) { return el('option', { value: k, text: CONFIG.labels[PAGE].stock[k] }); }));
  $$('[data-checked]').forEach(function (n) { n.textContent = new Intl.DateTimeFormat(CONFIG.labels[PAGE].locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(CONFIG.checked)); });
  S = fresh();
  render();
  new ResizeObserver(fit).observe($('#stage'));
  XL.shared().then(function (r) {
    var old = r.data && r.data._old ? r.data : r.legacy;
    if (old && !['brand', 'domain', 'url', 'hl', 'body', 'q', 'query', 'ans', 'answer', 'pn', 'pp', 'leadIn'].some(function (k) { return old[k]; })) { // only a language, no ad
      S.adlang = PAGE; if (LANGS.indexOf(old.lang) >= 0) change('adlang', old.lang);
      old = null;
    }
    if (old || (r.data && !r.data._old)) {
      ui.client = true; S = old ? fromOld(old) : unpack(r.data); render();
      XL.clientView(function () { ui.client = false; changed(); });
      return;
    }
    if (r.broken) XL.toast(t('linkBad'), null, null, 8000);
    draft.offer();
  });
  window.addEventListener('hashchange', function () { if (/^#v=?2/.test(location.hash)) location.reload(); }); // a shared link pasted into this tab
})();
