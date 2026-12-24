/* QR code generator. Encoder: qrcode-generator (MIT). Scan check: jsQR (Apache-2.0), loaded when the first code is ready. */
(function () {
  'use strict';
  var CONFIG = {
    quiet: 4,                 // white border in squares, ISO/IEC 18004
    logoShare: 0.24,          // largest logo width as a share of the code
    dense: 77,                // squares per side from which we warn
    minContrast: 4,
    minPrintCm: 2.5, distanceRatio: 10,
    logo: { types: ['image/png', 'image/jpeg', 'image/webp'], maxMB: 5 },
    oldSizes: { 200: 512, 300: 1024, 400: 2048 },
    fg: '#0d1b2a', bg: '#ffffff'
  };
  var $ = XL.$, t = XL.t, form = $('#qr-form');
  var FIELDS = ['url', 'utm', 'src', 'med', 'cmp', 'text', 'ssid', 'pass', 'sec', 'hid', 'first', 'last', 'org', 'title', 'vtel', 'vmail', 'web', 'to', 'subj', 'body', 'tel', 'smsto', 'sms', 'fg', 'bg', 'frame', 'ftext', 'size'];
  var logo = null;            // {data, w, h}
  var current = null;         // the finished code: {text, kind, qr, n, opt}
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

  /* ---------- form <-> state ---------- */
  function input(name) { return form.elements[name]; }
  function val(name) { var e = input(name); return e.type === 'checkbox' ? e.checked : e.value; }
  function type() { return form.elements.type.value; }
  function read() {
    var s = { type: type() };
    FIELDS.forEach(function (f) { s[f] = val(f); });
    return s;
  }
  function write(s) {
    if (s.type) form.elements.type.value = s.type;
    FIELDS.forEach(function (f) {
      if (s[f] === undefined) return;
      var e = input(f);
      if (e.type === 'checkbox') e.checked = !!s[f];
      else if (f === 'fg' || f === 'bg') { if (/^#[0-9a-f]{6}$/i.test(s[f])) e.value = s[f]; }
      else if (e instanceof RadioNodeList || e.tagName === 'SELECT') { e.value = s[f]; if (!e.value) e.value = f === 'size' ? '1024' : 'WPA'; }
      else e.value = String(s[f]);
    });
    update();
  }

  /* ---------- what goes into the code ---------- */
  function wifiEsc(v) { return v.replace(/([\\;,":])/g, '\\$1'); }
  function cardEsc(v) { return v.trim().replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1'); }
  function phone(v) { return v.trim().replace(/[^\d+*#]/g, ''); }
  function need(field, msg) { return { error: msg, field: field }; }

  function content(s) {
    var notes = [];
    if (s.type === 'url') {
      var c = CampaignUrl.check(s.url);
      if (c.error === 'empty') return { empty: true };
      if (c.error) return need('url', t(c.error === 'scheme' ? 'e_scheme' : 'e_url'));
      if (c.addedScheme) notes.push(t('n_https'));
      var had = Object.keys(CampaignUrl.read(c.url)).length, link = c.url;
      if (s.utm) {
        var src = CampaignUrl.clean(s.src, 'utm_source');
        if (!src) return need('src', t('e_src'));
        var r = CampaignUrl.build(s.url, { utm_source: src, utm_medium: CampaignUrl.clean(s.med, 'utm_medium') || 'qr', utm_campaign: CampaignUrl.clean(s.cmp, 'utm_campaign') });
        link = r.url;
        if (r.replaced.length) notes.push(t('n_replaced'));
      } else if (had) notes.push(t('n_tagged'));
      return { text: link, name: XL.domain(link).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'link', what: link, notes: notes, link: s.utm ? link : '' };
    }
    if (s.type === 'text') return s.text.trim() ? { text: s.text, name: 'text', what: t('w_text'), notes: notes } : { empty: true };
    if (s.type === 'wifi') {
      if (!s.ssid) return s.pass ? need('ssid', t('e_ssid')) : { empty: true };
      if (s.sec !== 'nopass' && !s.pass) return need('pass', t('e_pass'));
      return { text: 'WIFI:T:' + s.sec + ';S:' + wifiEsc(s.ssid) + ';' + (s.sec === 'nopass' ? '' : 'P:' + wifiEsc(s.pass) + ';') + (s.hid ? 'H:true;' : '') + ';', name: 'wifi', what: t('w_wifi', { name: s.ssid }), notes: notes };
    }
    if (s.type === 'card') {
      var full = (s.first.trim() + ' ' + s.last.trim()).trim() || s.org.trim();
      if (!full) return s.vtel || s.vmail || s.web || s.title ? need('first', t('e_name')) : { empty: true };
      var v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:' + cardEsc(s.last) + ';' + cardEsc(s.first) + ';;;', 'FN:' + cardEsc(full)];
      if (s.org.trim()) v.push('ORG:' + cardEsc(s.org));
      if (s.title.trim()) v.push('TITLE:' + cardEsc(s.title));
      if (s.vtel.trim()) v.push('TEL;TYPE=CELL:' + phone(s.vtel));
      if (s.vmail.trim()) v.push('EMAIL:' + cardEsc(s.vmail));
      if (s.web.trim()) { var w = CampaignUrl.check(s.web); if (w.error) return need('web', t('e_url')); v.push('URL:' + w.url); }
      return { text: v.concat('END:VCARD').join('\r\n'), name: 'contact', what: t('w_card', { name: full }), notes: notes };
    }
    if (s.type === 'email') {
      if (!s.to.trim()) return s.subj || s.body ? need('to', t('e_mail')) : { empty: true };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.to.trim())) return need('to', t('e_mail'));
      var q = [s.subj && 'subject=' + encodeURIComponent(s.subj), s.body && 'body=' + encodeURIComponent(s.body)].filter(Boolean).join('&');
      return { text: 'mailto:' + s.to.trim() + (q ? '?' + q : ''), name: 'email', what: t('w_mail', { name: s.to.trim() }), notes: notes };
    }
    var num = s.type === 'phone' ? 'tel' : 'smsto', n = phone(s[num]);
    if (!s[num].trim()) return s.type === 'sms' && s.sms ? need('smsto', t('e_tel')) : { empty: true };
    if (n.replace(/\D/g, '').length < 3) return need(num, t('e_tel'));
    if (n.charAt(0) !== '+') notes.push(t('n_plus'));
    return s.type === 'phone' ? { text: 'tel:' + n, name: 'phone', what: t('w_tel', { name: n }), notes: notes }
      : { text: 'SMSTO:' + n + ':' + s.sms, name: 'sms', what: t('w_sms', { name: n }), notes: notes };
  }

  /* ---------- drawing: one layout in whole squares, two outputs ---------- */
  function encode(text, level) {
    var q = qrcode(0, level);
    q.addData(text, 'Byte');
    q.make();
    return q;
  }
  function layout(qr, opt) {
    var n = qr.getModuleCount(), q = CONFIG.quiet, f = opt.frame ? 1 : 0, W = n + 2 * q + 2 * f, band = f ? Math.max(6, Math.round(W * 0.17)) : 0, hole = 0;
    if (opt.logo) { hole = Math.floor(n * CONFIG.logoShare); if (hole % 2 === 0) hole--; hole = Math.max(5, hole); }
    var a = (n - hole) / 2, runs = [];
    for (var r = 0; r < n; r++) for (var c = 0, s = -1; c <= n; c++) {
      var on = c < n && qr.isDark(r, c) && !(hole && r >= a && r < a + hole && c >= a && c < a + hole);
      if (on && s < 0) s = c;
      if (!on && s >= 0) { runs.push([s + q + f, r + q + f, c - s]); s = -1; }
    }
    var box = null;
    if (hole) {
      var inner = hole - 1, k = Math.min(inner / opt.logo.w, inner / opt.logo.h), w = opt.logo.w * k, h = opt.logo.h * k, mid = q + f + n / 2;
      box = [mid - w / 2, mid - h / 2, w, h];
    }
    return { n: n, W: W, H: W + band, band: band, f: f, runs: runs, logo: box };
  }
  function fitText(label, max, size) {
    var c = document.createElement('canvas').getContext('2d');
    c.font = '700 100px Arial, Helvetica, sans-serif';
    return Math.min(size, max / (c.measureText(label).width / 100 || 1));
  }
  function xml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function toSvg(code, px) {
    var o = code.opt, l = layout(code.qr, o), r = function (v) { return +v.toFixed(3); };
    var d = l.runs.map(function (m) { return 'M' + m[0] + ' ' + m[1] + 'h' + m[2] + 'v1h-' + m[2] + 'z'; }).join('');
    var out = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + l.W + ' ' + l.H + '" width="' + px + '" height="' + r(px * l.H / l.W) + '">';
    if (l.f) out += '<rect width="' + l.W + '" height="' + l.H + '" rx="2" fill="' + o.fg + '"/><rect x="1" y="1" width="' + (l.W - 2) + '" height="' + (l.W - 2) + '" rx="1" fill="' + o.bg + '"/>';
    else out += '<rect width="' + l.W + '" height="' + l.H + '" fill="' + o.bg + '"/>';
    out += '<path shape-rendering="crispEdges" fill="' + o.fg + '" d="' + d + '"/>';
    if (l.logo) out += '<image x="' + r(l.logo[0]) + '" y="' + r(l.logo[1]) + '" width="' + r(l.logo[2]) + '" height="' + r(l.logo[3]) + '" href="' + o.logo.data + '" xlink:href="' + o.logo.data + '"/>';
    if (l.f) out += '<text x="' + l.W / 2 + '" y="' + r(l.W - 1 + (l.band + 1) / 2) + '" dy=".35em" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="' + r(fitText(o.label, l.W - 5, l.band * 0.58)) + '" fill="' + o.bg + '">' + xml(o.label) + '</text>';
    return out + '</svg>';
  }
  /* px is the picture width. Squares are whole pixels; the spare pixels widen the border. */
  function toCanvas(code, px) {
    var o = code.opt, l = layout(code.qr, o), k = Math.floor(px / l.W);
    if (k < 1) return Promise.reject();
    var c = document.createElement('canvas'), w = l.f ? k * l.W : px, off = Math.floor((w - k * l.W) / 2);
    c.width = w; c.height = l.f ? k * l.H : px;
    var x = c.getContext('2d');
    x.fillStyle = l.f ? o.fg : o.bg;
    if (l.f) { round(x, 0, 0, c.width, c.height, 2 * k); x.fillStyle = o.bg; round(x, k, k, (l.W - 2) * k, (l.W - 2) * k, k); } else x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = o.fg;
    l.runs.forEach(function (m) { x.fillRect(off + m[0] * k, off + m[1] * k, m[2] * k, k); });
    if (l.f) {
      x.fillStyle = o.bg; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '700 ' + fitText(o.label, (l.W - 5) * k, l.band * 0.58 * k) + 'px Arial, Helvetica, sans-serif';
      x.fillText(o.label, c.width / 2, (l.W - 1 + (l.band + 1) / 2) * k);
    }
    if (!l.logo) return Promise.resolve(c);
    return new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () { x.imageSmoothingQuality = 'high'; x.drawImage(im, off + l.logo[0] * k, off + l.logo[1] * k, l.logo[2] * k, l.logo[3] * k); ok(c); };
      im.onerror = no; im.src = o.logo.data;
    });
  }
  function round(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); x.fill(); }

  /* ---------- colour contrast ---------- */
  function lum(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  /* ---------- update ---------- */
  var stage = $('#qr-stage'), ready = $('#qr-ready'), scan = $('#qr-scan'), notesEl = $('#qr-notes'), run = 0;

  function showError(r) {
    XL.$$('[aria-invalid]', form).forEach(function (e) { e.removeAttribute('aria-invalid'); });
    XL.$$('.err', form).forEach(function (e) { e.textContent = ''; });
    if (!r || !r.error) return;
    var e = input(r.field), box = $('#err-' + r.field) || $('#err-main');
    if (e) e.setAttribute('aria-invalid', 'true');
    box.textContent = r.error;
    XL.say(r.error);
  }
  function clear(msg) {
    current = null; run++;
    XL.fill(stage, XL.el('p', { class: 'qr-empty', text: msg || t('empty') }));
    stage.removeAttribute('role'); stage.removeAttribute('aria-label');
    ready.hidden = true; scan.hidden = true; XL.fill(notesEl);
  }
  function update() {
    var s = read(), T = s.type;
    XL.$$('[data-type]', form).forEach(function (p) { p.hidden = p.getAttribute('data-type').split(' ').indexOf(T) < 0; });
    $('#utm-fields').hidden = !s.utm;
    $('#pass-field').hidden = s.sec === 'nopass';
    $('#frame-field').hidden = !s.frame;
    $('#qr-share').hidden = T !== 'url';
    $('#fg-hex').textContent = s.fg; $('#bg-hex').textContent = s.bg;
    var c = content(s);
    showError(c);
    $('#utm-result').hidden = !c.link; if (c.link) $('#utm-link').textContent = c.link;
    if (c.empty || c.error) return clear();
    var level = logo ? 'H' : 'M', qr;
    try { qr = encode(c.text, level); } catch (e) {
      var bytes = new TextEncoder().encode(c.text).length;
      showError({ error: t(logo ? 'e_long_logo' : 'e_long', { n: bytes, max: logo ? 1273 : 2331 }), field: { url: 'url', text: 'text', wifi: 'ssid', card: 'first', email: 'body', phone: 'tel', sms: 'sms' }[T] });
      return clear(t('too_long'));
    }
    var n = qr.getModuleCount(), k = contrast(s.fg, s.bg);
    current = { text: c.text, name: c.name, kind: T, qr: qr, n: n, opt: { fg: s.fg, bg: s.bg, logo: logo, frame: s.frame, label: s.ftext.trim() || t('scanme') } };
    stage.innerHTML = toSvg(current, 260);
    var svg = $('svg', stage); svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('width'); svg.removeAttribute('height');
    stage.setAttribute('role', 'img'); stage.setAttribute('aria-label', t('alt', { what: c.what }));
    ready.hidden = false;
    var warn = [];
    if (lum(s.fg) > lum(s.bg)) warn.push(t('w_inverted')); else if (k < CONFIG.minContrast) warn.push(t('w_contrast', { n: XL.dec(k.toFixed(1)) }));
    if (n >= CONFIG.dense) warn.push(t('w_dense', { n: n }));
    XL.fill(notesEl, warn.map(function (m) { return XL.el('li', {}, XL.el('span', { class: 'chip chip-warn', text: t('level.warn') }), XL.el('span', { text: m })); }),
      c.notes.map(function (m) { return XL.el('li', {}, XL.el('span', { class: 'chip chip-tip', text: t('note') }), XL.el('span', { text: m })); }));
    XL.trackOnce('tool_use');
    if (s.utm) XL.trackOnce('qr_utm_enabled');
    verify(current, ++run, warn);
  }

  /* reads the finished picture back, with logo, colours and frame */
  function verify(code, id, warn) {
    scan.hidden = false; setScan('tip', t('scan_wait'));
    XL.script('/assets/vendor/jsqr-1.4.0.min.js').then(function () { return toCanvas(code, 1024); }).then(function (c) {
      if (id !== run) return;
      var d = c.getContext('2d').getImageData(0, 0, c.width, c.height), r = jsQR(d.data, c.width, c.height, { inversionAttempts: 'dontInvert' });
      var ok = !!r && r.data === code.text;
      setScan(ok ? 'ok' : 'error', t(ok ? 'scan_ok' : 'scan_bad'));
      XL.say([t(ok ? 'said_ready' : 'scan_bad')].concat(warn).join(' '));
    }).catch(function () { if (id === run) scan.hidden = true; });
  }
  function setScan(kind, msg) { scan.setAttribute('data-state', kind); XL.fill(scan, XL.el('span', { class: 'chip chip-' + kind, text: kind === 'ok' ? '✓' : kind === 'error' ? '!' : '…', 'aria-hidden': 'true' }), XL.el('span', { text: msg })); }

  /* ---------- actions ---------- */
  function file(ext) { return 'qr-' + current.name + '.' + ext; }
  function blob(px) { return toCanvas(current, px).then(function (c) { return XL.blob(c); }); }
  $('#qr-png').addEventListener('click', function () { var px = +val('size'); if (current) blob(px).then(function (b) { XL.save(file('png'), b); XL.track('qr_download', { format: 'png', size: px, type: current.kind }); }); });
  $('#qr-svg').addEventListener('click', function () { if (current) { XL.save(file('svg'), toSvg(current, 1024), 'image/svg+xml'); XL.track('qr_download', { format: 'svg', size: 'vector', type: current.kind }); } });
  var copyBtn = $('#qr-copy');
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', function () {
      if (!current) return;
      navigator.clipboard.write([new ClipboardItem({ 'image/png': blob(+val('size')) })]).then(function () { XL.toast(t('img_copied')); XL.track('qr_download', { format: 'copy', size: +val('size'), type: current.kind }); }, function () { XL.toast(t('img_failed')); });
    });
  }
  /* links are the only content that may be shared: never Wi-Fi, contact or text */
  $('#qr-share').addEventListener('click', function () {
    var s = read(), o = {};
    if (s.type !== 'url' || !current) return;
    ['url', 'fg', 'bg', 'size'].concat(s.utm ? ['utm', 'src', 'med', 'cmp'] : [], s.frame ? ['frame', 'ftext'] : []).forEach(function (f) { o[f] = s[f]; });
    XL.shareLink(o, logo ? t('no_logo') : '');
  });

  function setLogo(l) {
    logo = l;
    $('#logo-drop').hidden = !!l; $('#logo-bar').hidden = !l;
    if (l) { $('#logo-name').textContent = l.name; XL.trackOnce('qr_logo_added'); }
    update();
  }
  XL.dropzone($('#logo-drop'), $('#logo-file'), function (f) {
    var err = $('#err-logo'); err.textContent = '';
    XL.image(f, CONFIG.logo).then(function (im) {
      var i = new Image();
      i.onload = function () {
        var k = Math.min(1, 480 / Math.max(im.w, im.h)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.w * k)); c.height = Math.max(1, Math.round(im.h * k));
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); XL.free(im);
        setLogo({ data: c.toDataURL('image/png'), w: c.width, h: c.height, name: im.name });
      };
      i.src = im.url;
    }, function (why) { err.textContent = t(why === 'size' ? 'e_logo_size' : 'e_logo'); XL.say(err.textContent); });
  });
  $('#logo-remove').addEventListener('click', function () { setLogo(null); $('#logo-file').focus(); });
  $('#design-reset').addEventListener('click', function () {
    var before = { fg: val('fg'), bg: val('bg'), frame: val('frame'), ftext: val('ftext') }, l = logo;
    logo = null; $('#logo-drop').hidden = false; $('#logo-bar').hidden = true;
    write({ fg: CONFIG.fg, bg: CONFIG.bg, frame: false, ftext: t('scanme') });
    XL.toast(t('design_done'), t('undo'), function () { write(before); setLogo(l); });
  });

  function printSize() {
    var v = parseFloat(String($('#dist').value).replace(',', '.')), out = $('#dist-out');
    if (!(v > 0)) { out.textContent = ''; return; }
    var cm = Math.max(CONFIG.minPrintCm, v * ($('#dist-unit').value === 'm' ? 100 : 1) / CONFIG.distanceRatio);
    var show = new Intl.NumberFormat(XL.lang, { style: 'unit', unit: cm >= 100 ? 'meter' : 'centimeter', maximumFractionDigits: 1 }).format(cm >= 100 ? cm / 100 : cm);
    out.textContent = t('dist_out', { size: show });
  }
  $('#dist').addEventListener('input', printSize); $('#dist-unit').addEventListener('change', printSize);

  /* ---------- start ---------- */
  var later = XL.debounce(update, 220);
  form.addEventListener('submit', function (e) { e.preventDefault(); update(); });
  form.addEventListener('input', function (e) { if (/^(dist|logo-file|dist-unit)$/.test(e.target.id)) return; (e.target.type === 'radio' || e.target.type === 'checkbox' ? update : later)(); });
  $('#pass-show').addEventListener('change', function () { input('pass').type = this.checked ? 'text' : 'password'; });
  input('ftext').value = t('scanme');
  printSize();
  XL.shared().then(function (s) {
    if (s.data && s.data.url) return write(Object.assign({}, s.data, { type: 'url' }));
    if (s.legacy && s.legacy.url) return write({ type: 'url', url: s.legacy.url, size: String(CONFIG.oldSizes[s.legacy.size] || (/^(512|1024|2048)$/.test(s.legacy.size) ? s.legacy.size : 1024)) });
    update();
  });
})();
