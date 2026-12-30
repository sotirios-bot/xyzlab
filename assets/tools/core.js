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
  /* click or drop into a zone */
  XL.dropzone = function (zone, input, onfile) {
    input.addEventListener('change', function () { if (input.files.length) onfile(input.files[0], input.files); input.value = ''; });
    ['dragover', 'dragenter'].forEach(function (e) { zone.addEventListener(e, function (ev) { ev.preventDefault(); zone.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (e) { zone.addEventListener(e, function () { zone.classList.remove('drag'); }); });
    zone.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer.files.length) onfile(ev.dataTransfer.files[0], ev.dataTransfer.files); });
  };

  /* ---------- fields ---------- */
  XL.focusField = function (id) {
    var f = typeof id === 'string' ? document.getElementById(id) : id;
    if (!f) return;
    for (var p = f.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
    f.focus({ preventScroll: true });
    f.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  /* empties the form, with undo */
  XL.reset = function (get, set, empty) {
    var before = get();
    set(empty);
    XL.toast(XL.t('resetDone'), XL.t('undo'), function () { set(before); });
  };
  /* loads a script once, when it is needed */
  XL.script = function (src) {
    return new Promise(function (ok, no) {
      if (XL.$('script[data-src="' + src + '"][data-ok]')) return ok();
      var s = XL.el('script', { src: src, 'data-src': src });
      s.onload = function () { s.setAttribute('data-ok', ''); ok(); }; s.onerror = no;
      document.head.appendChild(s);
    });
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

  document.addEventListener('input', function (e) { if (e.isTrusted && e.target.closest('.tool-grid')) XL.trackOnce('preview_start'); });
})();
