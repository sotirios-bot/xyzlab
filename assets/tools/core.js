/* Shared code for the XYZ Lab tools. Page strings arrive in window.XT.
   User text and shared-link data are only ever written with textContent or setAttribute. */
(function () {
  'use strict';
  var XL = window.XL = {};
  var T = window.XT || {};

  XL.lang = document.documentElement.lang || 'en';
  XL.$ = function (s, r) { return (r || document).querySelector(s); };
  XL.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  /* "Error: 2", in French "Erreur\u00a0: 2" */
  XL.dec = function (s) { return XL.lang === 'en' ? String(s) : String(s).replace('.', ','); };   // 1.91:1 is 1,91:1 in the other languages
  XL.pair = function (label, value) { return label + (document.documentElement.lang === 'fr' ? '\u00a0: ' : ': ') + value; };
  XL.t = function (key, vars) {
    var s = key.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, T);
    if (typeof s !== 'string') return s === undefined ? key : s;
    return vars ? s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] === undefined ? m : vars[k]; }) : s;
  };
  XL.debounce = function (fn, ms) {
    var t;
    return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  };

  /* el('div', {class:'x', onclick:fn}, 'text', node) */
  XL.el = function (tag, attrs) {
    var svg = /^(svg|path|rect|circle|line|polyline|g|text)$/.test(tag);
    var n = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (k === 'text') n.textContent = v;
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'hidden') n[k] = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) XL.add(n, arguments[i]);
    return n;
  };
  XL.add = function (n, c) {
    if (c === null || c === undefined || c === false) return n;
    if (Array.isArray(c)) c.forEach(function (x) { XL.add(n, x); });
    else n.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  };
  XL.fill = function (n) {
    while (n.firstChild) n.removeChild(n.firstChild);
    for (var i = 1; i < arguments.length; i++) XL.add(n, arguments[i]);
    return n;
  };

  /* ---------- announcements ---------- */
  var live = XL.el('div', { class: 'sr-only', 'aria-live': 'polite', role: 'status' });
  document.body.appendChild(live);
  XL.say = XL.debounce(function (msg) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); }, 400);

  var toastEl, toastTimer;
  XL.toast = function (msg, action, fn, ms) {
    if (toastEl) toastEl.remove();
    clearTimeout(toastTimer);
    toastEl = XL.el('div', { class: 'xl-toast', role: 'status' }, XL.el('span', { text: msg }),
      action && XL.el('button', { type: 'button', text: action, onclick: function () { toastEl.remove(); fn(); } }));
    document.body.appendChild(toastEl);
    toastTimer = setTimeout(function () { if (toastEl) toastEl.remove(); }, ms || (action ? 8000 : 3000));
  };

  /* Never pass ad copy, URLs, names or file names here. */
  XL.track = function (event, params) { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: event, tool: document.body.getAttribute('data-tool') || location.pathname.split('/').filter(Boolean).pop() }, params || {})); };
  var once = {};
  XL.trackOnce = function (event, params) { if (!once[event]) { once[event] = 1; XL.track(event, params); } };

  /* ---------- text length: CJK and full-width characters count as 2 ---------- */
  var WIDE = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]|[\uD840-\uD87F][\uDC00-\uDFFF]/;
  XL.chars = function (s) { return Array.from(String(s || '')); };
  XL.len = function (s) { return XL.chars(s).reduce(function (n, c) { return n + (WIDE.test(c) ? 2 : 1); }, 0); };
  XL.isWide = function (s) { return WIDE.test(s || ''); };

  /* counter(el, length, {rec, max}): neutral, amber over the recommendation (or near the maximum), red only when over */
  XL.counter = function (el, n, lim) {
    if (!el) return;
    var over = lim.max && n > lim.max, warn = !over && (lim.rec ? n > lim.rec : n >= lim.max * 0.9);
    el.textContent = n + ' / ' + (lim.rec && !over ? lim.rec : lim.max || lim.rec);
    el.className = 'counter' + (over ? ' over' : warn ? ' warn' : '');
    if (lim.input) {
      if (over) lim.input.setAttribute('aria-invalid', 'true'); else lim.input.removeAttribute('aria-invalid');
    }
  };

  /* ---------- links ---------- */
  XL.url = function (v) {
    v = String(v || '').trim();
    if (!v) return null;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v;
    try {
      var u = new URL(v);
      return /^https?:$/.test(u.protocol) && /^[^\s.]+(\.[^\s.]+)+$/.test(u.hostname) ? u : null;
    } catch (e) { return null; }
  };
  XL.domain = function (v) { var u = XL.url(v); return u ? u.hostname.replace(/^www\./, '') : ''; };

  /* ---------- share links: #v=2&d=<compressed> ---------- */
  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = atob(s.replace(/-/g, '+').replace(/_/g, '/')); var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  XL.encode = function (obj) {
    var raw = new TextEncoder().encode(JSON.stringify(obj));
    if (!window.CompressionStream) return Promise.resolve('#v=2&r=' + b64(raw));
    return pipe(raw, new CompressionStream('deflate-raw')).then(function (z) { return '#v=2&d=' + b64(z); });
  };
  XL.decode = function (hash) {
    var m = /^#v=2&([dr])=([\w-]+)/.exec(hash || ''), old = /^#v2:(.+)$/.exec(hash || '');
    try {
      if (m) return (m[1] === 'r' ? Promise.resolve(unb64(m[2])) : pipe(unb64(m[2]), new DecompressionStream('deflate-raw')))
        .then(function (b) { return JSON.parse(new TextDecoder().decode(b)); }).catch(function () { return null; });
      if (old) {
        var s = new TextDecoder().decode(unb64(old[1]));
        return Promise.resolve(Object.assign(JSON.parse(/^%7B/i.test(s) ? decodeURIComponent(s) : s), { _old: true }));
      }
    } catch (e) { /* damaged link */ }
    return Promise.resolve(null);
  };
  /* resolves to {data, legacy}: data from a #v=2 link, legacy from an old query link. The address bar was already cleaned in <head>. */
  XL.shared = function () {
    var s = window.__shared || {};
    return XL.decode(s.h).then(function (d) { return { data: d, legacy: s.q || null, broken: !!s.h && !d }; });
  };
  XL.copy = function (text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return Promise.reject();
  };
  XL.shareLink = function (obj, note) {
    return XL.encode(obj).then(function (h) {
      var link = location.origin + location.pathname + h;
      var msg = XL.t('copied') + (note ? ' ' + note : '') + (link.length > 6000 ? ' ' + XL.t('longLink') : '');
      return XL.copy(link).then(function () { XL.toast(msg, null, null, 6000); }, function () { window.prompt(XL.t('copyLink'), link); }).then(function () { XL.track('share_link'); return link; });
    });
  };

  /* ---------- files ---------- */
  XL.save = function (name, data, type) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain;charset=utf-8' });
    var a = XL.el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  };
  /* spreadsheet-safe CSV: a leading = + - @ would run as a formula */
  XL.csv = function (rows) {
    return '\uFEFF' + rows.map(function (r) {
      return r.map(function (c) { c = String(c === undefined || c === null ? '' : c); if (/^[=+\-@\t\r]/.test(c)) c = "'" + c; return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(',');
    }).join('\r\n');
  };
  /* image(file, {types:['image/png'], maxMB}) -> {url,w,h,type,mb,name}; rejects with 'type' | 'size' | 'read' */
  XL.image = function (file, opt) {
    opt = opt || {};
    return new Promise(function (ok, no) {
      if (!file || (opt.types || ['image/png', 'image/jpeg']).indexOf(file.type) < 0) return no('type');
      if (opt.maxMB && file.size > opt.maxMB * 1048576) return no('size');
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () { ok({ url: url, w: im.naturalWidth, h: im.naturalHeight, type: file.type, mb: file.size / 1048576, name: file.name }); };
      im.onerror = function () { URL.revokeObjectURL(url); no('read'); };
      im.src = url;
    });
  };
  XL.video = function (file, opt) {
    opt = opt || {};
    return new Promise(function (ok, no) {
      if (!file || !/^video\//.test(file.type) || (opt.types && opt.types.indexOf(file.type) < 0)) return no('type');
      if (opt.maxMB && file.size > opt.maxMB * 1048576) return no('size');
      var url = URL.createObjectURL(file), v = document.createElement('video');
      v.muted = true; v.preload = 'metadata';
      v.onloadedmetadata = function () { if (!v.videoWidth) { URL.revokeObjectURL(url); return no('read'); } ok({ url: url, w: v.videoWidth, h: v.videoHeight, dur: v.duration, type: file.type, mb: file.size / 1048576, name: file.name }); };
      v.onerror = function () { URL.revokeObjectURL(url); no('read'); };
      v.src = url;
    });
  };
  /* canvas to file. toBlob waits for idle time and can stall for seconds, so after a moment the direct way takes over */
  XL.blob = function (canvas, type, quality) {
    type = type || 'image/png';
    return new Promise(function (ok, no) {
      var done = false, end = function (b) { if (!done && b) { done = true; ok(b); } };
      try { canvas.toBlob(end, type, quality); } catch (e) { return no(e); }
      setTimeout(function () {
        if (done) return;
        var s = atob(canvas.toDataURL(type, quality).split(',')[1]), a = new Uint8Array(s.length);
        for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
        end(new Blob([a], { type: type }));
      }, 250);
    });
  };
  XL.free = function (media) { if (media && media.url) URL.revokeObjectURL(media.url); };
  /* click, drop or paste into a zone */
  XL.dropzone = function (zone, input, onfile) {
    input.addEventListener('change', function () { if (input.files.length) onfile(input.files[0], input.files); input.value = ''; });
    ['dragover', 'dragenter'].forEach(function (e) { zone.addEventListener(e, function (ev) { ev.preventDefault(); zone.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (e) { zone.addEventListener(e, function () { zone.classList.remove('drag'); }); });
    zone.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer.files.length) onfile(ev.dataTransfer.files[0], ev.dataTransfer.files); });
  };
  XL.onPaste = function (onfile) {
    document.addEventListener('paste', function (e) {
      if (e.clipboardData && e.clipboardData.getData('text/plain')) return;
      var f = Array.prototype.filter.call((e.clipboardData || {}).files || [], function (x) { return /^image\//.test(x.type); })[0];
      if (f) { e.preventDefault(); onfile(f); }
    });
  };

  /* ---------- tabs and segmented choices ---------- */
  /* <div role="tablist"><button role="tab" data-v="x" aria-controls="panel">: arrow keys, Home and End work */
  XL.tabs = function (list, onchange) {
    var tabs = function () { return XL.$$('[role=tab]', list); };
    function set(v, silent) {
      tabs().forEach(function (t) {
        var on = t.getAttribute('data-v') === v;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        var p = t.getAttribute('aria-controls') && document.getElementById(t.getAttribute('aria-controls'));
        if (p && list.hasAttribute('data-panels')) p.hidden = !on;
      });
      if (!silent) onchange(v);
    }
    list.addEventListener('click', function (e) { var t = e.target.closest('[role=tab]'); if (t) set(t.getAttribute('data-v')); });
    list.addEventListener('keydown', function (e) {
      var a = tabs().filter(function (t) { return !t.hidden && !t.disabled; }), i = a.indexOf(document.activeElement), n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: a.length - 1 }[e.key];
      if (n === undefined || i < 0) return;
      e.preventDefault(); n = (n + a.length) % a.length; a[n].focus(); set(a[n].getAttribute('data-v'));
    });
    return { set: set };
  };
  /* Edit / Preview tabs on small screens */
  XL.mobileTabs = function () {
    var root = XL.$('.tool-grid'), list = XL.$('.mode-tabs');
    if (!root || !list) return { set: function () {} };
    var t = XL.tabs(list, function (v) { root.setAttribute('data-mode', v); });
    root.setAttribute('data-mode', 'edit');
    return t;
  };

  /* ---------- checks: [{level:'error'|'warn'|'tip', msg, field}] ---------- */
  XL.checks = function (box, items) {
    var n = { error: 0, warn: 0, tip: 0 };
    var key = items.every(function (i) { return !i.field || typeof i.field === 'string'; }) && JSON.stringify(items.map(function (i) { return [i.level, i.msg, i.field]; }));
    if (key && box._key === key) return;
    box._key = key;
    items.sort(function (a, b) { var o = { error: 0, warn: 1, tip: 2 }; return o[a.level] - o[b.level]; }).forEach(function (i) { n[i.level]++; });
    var sum = XL.$('.checks-sum', box), list = XL.$('.checks-list', box);
    XL.fill(sum, ['error', 'warn', 'tip'].filter(function (l) { return n[l]; }).map(function (l) { return XL.el('span', { class: 'chip chip-' + l, text: XL.pair(XL.t('level.' + l), n[l]) }); }));
    if (!items.length) sum.appendChild(XL.el('span', { class: 'chip chip-ok', text: XL.t('checksOk') }));
    XL.fill(list, items.map(function (i) {
      var body = [XL.el('span', { class: 'chip chip-' + i.level, text: XL.t('level.' + i.level) }), XL.el('span', { text: i.msg })];
      return XL.el('li', {}, i.field ? XL.el('button', { type: 'button', class: 'check', onclick: function () { XL.focusField(i.field); } }, body) : XL.el('div', { class: 'check' }, body));
    }));
    var text = items.map(function (i) { return XL.pair(XL.t('level.' + i.level), i.msg); }).join(' ');
    if (box._last !== undefined && box._last !== text) XL.say(items.length ? text : XL.t('checksOk'));
    box._last = text;
  };
  XL.focusField = function (id) {
    var f = typeof id === 'string' ? document.getElementById(id) : id;
    if (!f) return;
    if (XL.mode) XL.mode.set('edit');
    for (var p = f.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
    f.focus({ preventScroll: true });
    f.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  /* ---------- drafts, reset with undo, client view ---------- */
  XL.draft = function (key, get, set) {
    var k = 'xyz_' + key + '_draft';
    var save = XL.debounce(function () { try { localStorage.setItem(k, JSON.stringify(get())); } catch (e) { /* storage blocked */ } }, 800);
    return {
      save: save,
      clear: function () { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } },
      offer: function () {
        var d = null;
        try { d = JSON.parse(localStorage.getItem(k)); } catch (e) { /* storage blocked */ }
        var bar = XL.$('.draft-bar');
        if (!d || !bar) return;
        XL.fill(bar, XL.el('span', { text: XL.t('draftFound') }),
          XL.el('button', { type: 'button', class: 'btn-quiet', text: XL.t('draftRestore'), onclick: function () { bar.hidden = true; set(d); } }),
          XL.el('button', { type: 'button', class: 'btn-quiet', text: XL.t('dismiss'), onclick: function () { bar.hidden = true; } }));
        bar.hidden = false;
      }
    };
  };
  XL.reset = function (get, set, empty) {
    var before = get();
    set(empty);
    XL.toast(XL.t('resetDone'), XL.t('undo'), function () { set(before); });
  };
  XL.clientView = function (onedit) {
    var bar = XL.$('.client-bar');
    document.body.classList.add('client-view');
    if (XL.mode) XL.mode.set('preview');
    if (!bar) return;
    XL.fill(bar, XL.el('div', {}, XL.el('strong', { text: XL.t('client.title') }), XL.el('span', { text: XL.t('client.text') })),
      XL.el('button', { type: 'button', class: 'btn-main', text: XL.t('client.edit'), onclick: function () { document.body.classList.remove('client-view'); bar.hidden = true; if (XL.mode) XL.mode.set('edit'); if (onedit) onedit(); } }),
      XL.el('a', { class: 'client-credit', href: '/', text: XL.t('client.credit') }));
    bar.hidden = false;
  };

  /* ---------- reorder: drag, plus up/down buttons for keyboard and touch ---------- */
  XL.move = function (arr, from, to) { if (to < 0 || to >= arr.length || from === to) return false; arr.splice(to, 0, arr.splice(from, 1)[0]); return true; };
  XL.sortable = function (list, itemSel, onmove) {
    var from = -1, armed = false;
    var idx = function (n) { return XL.$$(itemSel, list).indexOf(n); };
    list.addEventListener('pointerdown', function (e) { armed = !!e.target.closest('.grip'); XL.$$(itemSel, list).forEach(function (n) { n.draggable = armed; }); });
    list.addEventListener('dragstart', function (e) { var it = e.target.closest(itemSel); if (!it || !armed) return; from = idx(it); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); it.classList.add('dragging'); });
    list.addEventListener('dragover', function (e) { var it = e.target.closest(itemSel); if (from < 0 || !it) return; e.preventDefault(); XL.$$(itemSel, list).forEach(function (n) { n.classList.toggle('drop', n === it && idx(it) !== from); }); });
    list.addEventListener('drop', function (e) { var it = e.target.closest(itemSel); if (from < 0 || !it) return; e.preventDefault(); var to = idx(it), f = from; from = -1; onmove(f, to); });
    list.addEventListener('dragend', function () { from = -1; armed = false; XL.$$(itemSel, list).forEach(function (n) { n.draggable = false; n.classList.remove('dragging', 'drop'); }); });
  };
  XL.moveButtons = function (i, n, label, onmove) {
    return XL.el('span', { class: 'move' },
      XL.el('span', { class: 'grip', 'aria-hidden': 'true', title: XL.t('drag'), text: '⠿' }),
      XL.el('button', { type: 'button', class: 'icon-btn', 'aria-label': XL.pair(XL.t('moveUp'), label), disabled: i === 0, text: '↑', onclick: function () { onmove(i, i - 1); } }),
      XL.el('button', { type: 'button', class: 'icon-btn', 'aria-label': XL.pair(XL.t('moveDown'), label), disabled: i === n - 1, text: '↓', onclick: function () { onmove(i, i + 1); } }));
  };

  /* crop position by drag or arrow keys; box is focusable, pos = {x,y} in percent */
  XL.cropper = function (box, get, set) {
    var start = null;
    var clamp = function (v) { return Math.max(0, Math.min(100, Math.round(v))); };
    box.addEventListener('pointerdown', function (e) { if (box.getAttribute('data-crop') !== 'on' || e.target.closest('button,a,video')) return; var p = get(); start = { x: e.clientX, y: e.clientY, px: p.x, py: p.y }; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', function (e) { if (!start) return; var r = box.getBoundingClientRect(); set({ x: clamp(start.px - (e.clientX - start.x) / r.width * 100), y: clamp(start.py - (e.clientY - start.y) / r.height * 100) }); });
    ['pointerup', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { start = null; }); });
    box.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
      if (!d || box.getAttribute('data-crop') !== 'on') return;
      e.preventDefault(); var p = get(); set({ x: clamp(p.x + d[0]), y: clamp(p.y + d[1]) });
    });
  };

  /* ---------- PNG export at 2x ---------- */
  XL.script = function (src) {
    return new Promise(function (ok, no) {
      if (XL.$('script[data-src="' + src + '"][data-ok]')) return ok();
      var s = XL.el('script', { src: src, 'data-src': src });
      s.onload = function () { s.setAttribute('data-ok', ''); ok(); }; s.onerror = no;
      document.head.appendChild(s);
    });
  };
  /* nodes: one element or several, placed side by side. A "Preview mockup" strip is always added below. */
  XL.png = function (nodes, name, opt) {
    nodes = [].concat(nodes); opt = opt || {};
    XL.toast(XL.t('working'), null, null, 20000);
    document.body.classList.add('exporting');
    return XL.script('/assets/vendor/html2canvas-1.4.1.min.js').then(function () {
      return nodes.reduce(function (p, n) {
        return p.then(function (out) { return window.html2canvas(n, { scale: 2, backgroundColor: opt.background || null, useCORS: true, logging: false }).then(function (c) { out.push(c); return out; }); });
      }, Promise.resolve([]));
    }).then(function (cs) {
      var gap = 48, pad = 32, strip = 52;
      var w = cs.reduce(function (n, c) { return n + c.width; }, gap * (cs.length - 1)) + pad * 2, h = Math.max.apply(null, cs.map(function (c) { return c.height; })) + pad * 2 + strip;
      var c = XL.el('canvas'); c.width = w; c.height = h;
      var x = c.getContext('2d'), left = pad;
      x.fillStyle = opt.page || '#ffffff'; x.fillRect(0, 0, w, h);
      cs.forEach(function (i) { x.drawImage(i, left, pad); left += i.width + gap; });
      x.fillStyle = opt.dark ? '#c9d1d9' : '#5b6673'; x.font = '600 22px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(XL.t('mockup') + ' · xyzlab.com', w / 2, h - strip / 2 - 6, w - pad);
      return XL.blob(c);
    }).then(function (b) { XL.save(name, b); XL.toast(XL.t('saved')); XL.track('png_download'); return b; })
      .catch(function () { XL.toast(XL.t('exportFail')); })
      .then(function (r) { document.body.classList.remove('exporting'); return r; });
  };

  /* tables wider than the screen scroll sideways: give keyboard users a way in */
  var tables = XL.$$('.table-scroll');
  function reachable() {
    tables.forEach(function (d) {
      if (d.scrollWidth <= d.clientWidth + 1) { d.removeAttribute('tabindex'); d.removeAttribute('role'); d.removeAttribute('aria-label'); return; }
      var h = XL.$('h2, h3', d.closest('section') || document);
      d.tabIndex = 0; d.setAttribute('role', 'group'); d.setAttribute('aria-label', h ? h.textContent : document.title);
    });
  }
  if (window.ResizeObserver) { var ro = new ResizeObserver(reachable); tables.forEach(function (d) { ro.observe(d); }); }

  XL.mode = XL.mobileTabs();
  document.addEventListener('input', function (e) { if (e.isTrusted && e.target.closest('.tool-grid')) XL.trackOnce('preview_start'); });
})();
