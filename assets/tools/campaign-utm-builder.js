/* UTM builder. Link logic: campaign-url.js. Channel prediction: ga4-channel.js with the data in XT.ga4. */
(function () {
  'use strict';
  /* Placeholders, checked December 2026: Google ValueTrack (support.google.com/google-ads/answer/6305348), LinkedIn (linkedin.com/help/lms/answer/a5968064),
     TikTok (ads.tiktok.com/help/article/track-offsite-web-events-with-utm-parameters), Meta (Ads Manager, URL parameters). */
  var PRESETS = {
    google: { src: 'google', med: 'cpc', macros: { trm: ['{keyword}'], con: ['{creative}'], cid: ['{campaignid}'] } },
    meta: { src: 'facebook', med: 'paid-social', macros: { cmp: ['{{campaign.name}}'], con: ['{{ad.name}}', '{{placement}}'], trm: ['{{adset.name}}'], cid: ['{{campaign.id}}'] } },
    linkedin: { src: 'linkedin', med: 'paid-social', macros: { cmp: ['{{CAMPAIGN_NAME}}'], con: ['{{CREATIVE_ID}}'], cid: ['{{CAMPAIGN_ID}}'] } },
    tiktok: { src: 'tiktok', med: 'paid-social', macros: { cmp: ['__CAMPAIGN_NAME__'], con: ['__CID_NAME__'], trm: ['__AID_NAME__'], cid: ['__CAMPAIGN_ID__'] } },
    email: { src: 'newsletter', med: 'email', macros: {} },
    social: { src: 'instagram', med: 'social', macros: {} },
    qr: { src: 'flyer', med: 'qr', macros: {} }
  };
  var SOURCES = ['google', 'bing', 'facebook', 'instagram', 'linkedin', 'tiktok', 'youtube', 'twitter', 'pinterest', 'reddit', 'snapchat', 'whatsapp', 'amazon', 'chatgpt', 'newsletter'];
  var MEDIUMS = ['cpc', 'paid-social', 'cpm', 'display', 'social', 'email', 'video', 'affiliate', 'referral', 'audio', 'sms', 'push', 'qr'];
  var KEY = { src: 'utm_source', med: 'utm_medium', cmp: 'utm_campaign', cid: 'utm_id', trm: 'utm_term', con: 'utm_content', plt: 'utm_source_platform' };
  var IDS = ['u', 'src', 'med', 'cmp', 'cid', 'trm', 'con', 'plt'], REQUIRED = ['u', 'src', 'med', 'cmp'];
  var HISTORY = 'xyz_utm_history', MAX_HISTORY = 10, MAX_BULK = 500;
  var $ = XL.$, t = XL.t, GA4 = t('ga4');
  var f = {}, touched = {}, preset = '', link = '', sent = {};
  IDS.forEach(function (i) { f[i] = document.getElementById(i); });
  var tidy = $('#tidy'), out = $('#out');

  /* ---------- state ---------- */
  function read() { var s = { tidy: tidy.checked, preset: preset }; IDS.forEach(function (i) { s[i] = f[i].value; }); return s; }
  function write(s) { IDS.forEach(function (i) { f[i].value = s[i] || ''; }); tidy.checked = s.tidy !== false; touched = {}; showPreset(s.preset || ''); update(); }
  function tagsOf(s, changes) {
    var tags = {};
    Object.keys(KEY).forEach(function (i) {
      var raw = s[i].trim(), v = s.tidy ? CampaignUrl.clean(raw, KEY[i]) : raw;
      if (v && v !== raw && changes) changes.push({ key: KEY[i], from: raw, to: v });
      tags[KEY[i]] = v;
    });
    return tags;
  }

  /* ---------- update ---------- */
  function error(id, msg) {
    var box = document.getElementById('err-' + id);
    if (msg) f[id].setAttribute('aria-invalid', 'true'); else f[id].removeAttribute('aria-invalid');
    if (box.textContent !== (msg || '')) { box.textContent = msg || ''; if (msg) XL.say(msg); }
  }
  function item(kind, msg) { return XL.el('li', {}, XL.el('span', { class: 'chip chip-' + kind, text: t(kind === 'warn' ? 'level.warn' : 'changed') }), XL.el('span', { text: msg })); }

  function update() {
    var s = read(), changes = [], tags = tagsOf(s, changes), check = CampaignUrl.check(s.u), notes = [];
    var bad = check.error && check.error !== 'empty';
    error('u', bad ? t(check.error === 'scheme' ? 'e_scheme' : 'e_url') : touched.u && check.error ? t('e_u') : '');
    ['src', 'med', 'cmp'].forEach(function (i) { error(i, touched[i] && !tags[KEY[i]] ? t('e_' + i) : ''); });
    var missing = REQUIRED.filter(function (i) { return i === 'u' ? !!check.error : !tags[KEY[i]]; });

    if (check.error) { link = ''; out.className = 'utm-out is-empty'; out.textContent = t('out_empty'); }
    else {
      var r = CampaignUrl.build(s.u, tags);
      if (r.addedScheme) notes.push(item('tip', t('c_https')));
      r.replaced.forEach(function (x) { notes.push(item('tip', t('c_replaced', { key: x.key, old: x.old || '""' }))); });
      out.className = 'utm-out'; paint(r);
      link = missing.length ? '' : r.url;
    }
    changes.forEach(function (c) { notes.push(item('tip', t('c_clean', { from: c.from, to: c.to }))); });
    if (!s.tidy) Object.keys(tags).some(function (k) { var v = tags[k].split(/\{\{?[^}]*\}\}?|__[A-Z0-9_]+__/).join(''); if (/[A-ZА-ЯÀ-Þ]|\s/.test(v)) { notes.push(item('warn', t('w_case'))); return true; } return false; });
    if (tags.utm_source === 'google' && tags.utm_medium === 'cpc') notes.push(item('warn', t('w_auto')));
    XL.fill($('#changes'), notes);
    $('#need').textContent = missing.length && (s.u || s.src || s.med || s.cmp) ? t('need', { list: missing.map(function (i) { return t('n_' + i); }).join(', ') }) : '';
    var copy = $('#utm-copy'), qr = $('#utm-qr');
    copy.setAttribute('data-ready', !!link);
    if (link) { qr.href = qr.getAttribute('data-base') + '?url=' + encodeURIComponent(link); } else qr.href = qr.getAttribute('data-base');
    channel(tags);
    bulk(tags);
    if (link) finished(tags); else finished.cancel();
  }

  function paint(r) {
    var hash = r.url.indexOf('#') < 0 ? '' : r.url.slice(r.url.indexOf('#')), rest = hash ? r.url.slice(0, -hash.length) : r.url;
    var i = rest.indexOf('?'), nodes = [i < 0 ? rest : rest.slice(0, i)], n = 0;
    if (i >= 0) rest.slice(i + 1).split('&').forEach(function (p, j) {
      nodes.push(j ? '&' : '?');
      var eq = p.indexOf('='), k = p.slice(0, eq);
      if (CampaignUrl.KEYS.indexOf(k) < 0) nodes.push(p);
      else nodes.push(XL.el('span', { class: 'k' + (n++ % 4) }, XL.el('b', { text: k }), '=' + p.slice(eq + 1)));
    });
    XL.fill(out, nodes, hash);
  }

  /* ---------- GA4 channel ---------- */
  function channel(tags) {
    var box = $('#ga4'), name = $('#ga4-name'), why = $('#ga4-why'), fix = $('#ga4-fix'), before = name.textContent;
    fix.hidden = true;
    if (!tags.utm_medium || !tags.utm_source) { box.setAttribute('data-state', 'empty'); name.textContent = '?'; why.textContent = t('ga4_empty'); return; }
    if (CampaignUrl.hasMacro(tags.utm_medium) || CampaignUrl.hasMacro(tags.utm_source)) { box.setAttribute('data-state', 'empty'); name.textContent = '?'; why.textContent = t('ga4_macro'); return; }
    var p = ga4Channel(GA4, { source: tags.utm_source, medium: tags.utm_medium, campaign: tags.utm_campaign });
    name.textContent = p.name;
    why.textContent = t('why.' + (p.id === 'cross' ? 'cross' : p.why), { source: tags.utm_source, medium: tags.utm_medium });
    box.setAttribute('data-state', p.id === 'unassigned' || p.fix ? 'warn' : 'ok');
    if (p.fix) {
      var b = $('#ga4-do');
      b.textContent = t('fix_' + p.fix.field, { value: p.fix.value, channel: p.fix.to });
      b.onclick = function () { f[p.fix.field === 'source' ? 'src' : 'med'].value = p.fix.value; update(); XL.say(t('ga4_said', { channel: $('#ga4-name').textContent })); };
      fix.hidden = false;
    }
    if (p.name !== before) XL.say(t('ga4_said', { channel: p.name }) + (p.fix ? ' ' + $('#ga4-do').textContent : ''));
  }

  /* ---------- events: once per finished link, never with content ---------- */
  function known(v, list) { return list.indexOf(v) >= 0 ? v : 'other'; }
  var finished = (function () {
    var timer;
    var go = function (tags) {
      clearTimeout(timer);
      var l = link;
      timer = setTimeout(function () {
        if (!l || l !== link || sent[l]) return;
        sent[l] = 1;
        XL.track('utm_built', { utm_source: known(tags.utm_source, SOURCES), utm_medium: known(tags.utm_medium, MEDIUMS), channel: ga4Channel(GA4, { source: tags.utm_source, medium: tags.utm_medium, campaign: tags.utm_campaign }).name });
      }, 2500);
    };
    go.cancel = function () { clearTimeout(timer); };
    return go;
  })();

  function complete() {
    if (link) return true;
    REQUIRED.forEach(function (i) { touched[i] = true; });
    update();
    var first = REQUIRED.filter(function (i) { return f[i].getAttribute('aria-invalid') === 'true'; })[0];
    if (first) XL.focusField(f[first]);
    return false;
  }
  function copyText(text, done) { XL.copy(text).then(function () { XL.toast(done); }, function () { window.prompt(t('copyLink'), text); }); }
  $('#utm-form').addEventListener('submit', function (e) { e.preventDefault(); if (!complete()) return; copyText(link, t('copied_link')); remember(link); XL.track('utm_copied'); });
  var qrLink = $('#utm-qr');
  qrLink.setAttribute('data-base', qrLink.getAttribute('href'));
  qrLink.addEventListener('click', function (e) { if (!complete()) { e.preventDefault(); return; } remember(link); XL.track('utm_qr_clicked'); });

  /* ---------- presets ---------- */
  function showPreset(id) {
    preset = PRESETS[id] ? id : '';
    XL.$$('[data-preset]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-preset') === preset); });
    var note = $('#preset-note'), m = preset ? PRESETS[preset].macros : {};
    note.hidden = !preset; note.textContent = preset ? t('preset.' + preset) : '';
    XL.$$('.utm-macro').forEach(function (box) {
      var id2 = box.getAttribute('data-for');
      XL.fill(box, (m[id2] || []).map(function (v) { return XL.el('button', { type: 'button', text: v, 'aria-label': t('insert', { value: v }), onclick: function () { f[id2].value = v; update(); f[id2].focus(); } }); }));
    });
  }
  XL.$$('[data-preset]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-preset');
      if (preset === id) { showPreset(''); return; }
      showPreset(id); f.src.value = PRESETS[id].src; f.med.value = PRESETS[id].med; update();
      XL.track('utm_preset_used', { preset: id });
    });
  });

  /* ---------- suggestions: arrow keys, Enter, Escape ---------- */
  function combo(id, values) {
    var input = f[id], list = document.getElementById('list-' + id), at = -1;
    function options() { return XL.$$('[role=option]', list); }
    function close() { list.hidden = true; at = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
    function pick(v) { input.value = v; close(); update(); }
    function open(all) {
      var q = input.value.trim().toLowerCase(), hits = values.filter(function (v) { return all || !q || v.indexOf(q) >= 0; });
      if (!hits.length || (hits.length === 1 && hits[0] === q)) return close();
      var other = (id === 'src' ? f.med : f.src).value.trim();
      XL.fill(list, hits.map(function (v, i) {
        var p = other && ga4Channel(GA4, { source: id === 'src' ? v : other, medium: id === 'src' ? other : v, campaign: '' });
        return XL.el('li', { role: 'option', id: 'opt-' + id + i, 'aria-selected': 'false', 'data-v': v, onmousedown: function (e) { e.preventDefault(); }, onclick: function () { pick(v); } }, v, p && XL.el('small', { text: p.name }));
      }));
      list.hidden = false; at = -1; input.setAttribute('aria-expanded', 'true'); input.removeAttribute('aria-activedescendant');
    }
    function move(d) {
      var o = options(); if (!o.length) return;
      at = (at + d + o.length) % o.length;
      o.forEach(function (n, i) { n.setAttribute('aria-selected', i === at); });
      input.setAttribute('aria-activedescendant', o[at].id); o[at].scrollIntoView({ block: 'nearest' });
    }
    input.addEventListener('input', function () { open(false); });
    input.addEventListener('click', function () { if (list.hidden) open(true); });
    input.addEventListener('blur', close);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) open(true); move(e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1); }
      else if (e.key === 'Enter' && !list.hidden && at >= 0) { e.preventDefault(); pick(options()[at].getAttribute('data-v')); }
      else if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); close(); }
    });
  }
  combo('src', SOURCES); combo('med', MEDIUMS);

  /* ---------- history: same storage key and format as before, a list of links ---------- */
  function history() { try { var h = JSON.parse(localStorage.getItem(HISTORY)); return Array.isArray(h) ? h.filter(function (u) { return typeof u === 'string'; }) : []; } catch (e) { return []; } }
  function remember(u) { var h = [u].concat(history().filter(function (x) { return x !== u; })).slice(0, MAX_HISTORY); try { localStorage.setItem(HISTORY, JSON.stringify(h)); } catch (e) { /* storage blocked */ } showHistory(); }
  function edit(u) {
    var c = CampaignUrl.read(u), s = { tidy: tidy.checked, u: strip(u) };
    Object.keys(KEY).forEach(function (i) { s[i] = c[KEY[i]] || ''; });
    write(s); XL.focusField(f.u); XL.say(t('hist_loaded'));
  }
  function strip(u) {
    var h = u.indexOf('#'), hash = h < 0 ? '' : u.slice(h), rest = h < 0 ? u : u.slice(0, h), q = rest.indexOf('?');
    if (q < 0) return u;
    var keep = rest.slice(q + 1).split('&').filter(function (p) { return CampaignUrl.KEYS.indexOf(p.split('=')[0].toLowerCase()) < 0; });
    return rest.slice(0, q) + (keep.length ? '?' + keep.join('&') : '') + hash;
  }
  function showHistory() {
    var h = history(); $('#hist').hidden = !h.length;
    XL.fill($('#hist-list'), h.map(function (u) {
      return XL.el('li', {}, XL.el('code', { text: u }), XL.el('span', { class: 'actions' },
        XL.el('button', { type: 'button', class: 'btn-quiet', text: t('copy'), 'aria-label': XL.pair(t('copy'), u), onclick: function () { copyText(u, t('copied_link')); XL.track('utm_copied'); } }),
        XL.el('button', { type: 'button', class: 'btn-quiet', text: t('edit'), 'aria-label': XL.pair(t('edit'), u), onclick: function () { edit(u); } })));
    }));
  }
  function csv(rows) {
    var cols = CampaignUrl.KEYS;
    return XL.csv([['link', 'tagged_link'].concat(cols)].concat(rows.map(function (r) { var c = CampaignUrl.read(r[1]); return r.concat(cols.map(function (k) { return c[k] || ''; })); })));
  }
  $('#hist-csv').addEventListener('click', function () { XL.save('utm-links.csv', csv(history().map(function (u) { return [strip(u), u]; })), 'text/csv;charset=utf-8'); });
  $('#hist-clear').addEventListener('click', function () {
    var before = history();
    try { localStorage.removeItem(HISTORY); } catch (e) { /* storage blocked */ }
    showHistory();
    XL.toast(t('hist_cleared'), t('undo'), function () { try { localStorage.setItem(HISTORY, JSON.stringify(before)); } catch (e) { /* storage blocked */ } showHistory(); });
  });

  /* ---------- many links at once ---------- */
  var many = $('#many'), done = [];
  function bulk(tags) {
    var lines = many.value.split(/\r?\n/).map(function (l) { return l.trim(); }), bad = [];
    done = [];
    var filled = lines.filter(Boolean).length, ready = tags.utm_source && tags.utm_medium && tags.utm_campaign;
    $('#bulk-out').hidden = !filled;
    if (!filled) return;
    if (ready) lines.slice(0, MAX_BULK).forEach(function (l, i) { if (!l) return; var r = CampaignUrl.build(l, tags); if (r.error) bad.push(t('bulk_line', { n: i + 1, text: l.slice(0, 60) })); else done.push([l, r.url]); });
    $('#bulk-sum').textContent = !ready ? t('bulk_tags') : t('bulk_sum', { ok: done.length, bad: bad.length }) + (lines.length > MAX_BULK ? ' ' + t('bulk_max', { max: MAX_BULK }) : '');
    XL.fill($('#bulk-bad'), bad.slice(0, 8).map(function (b) { return XL.el('li', { text: b }); }));
    $('#bulk-text').value = done.map(function (r) { return r[1]; }).join('\n');
    $('#bulk-copy').disabled = $('#bulk-csv').disabled = !done.length;
  }
  $('#bulk-copy').addEventListener('click', function () { copyText(done.map(function (r) { return r[1]; }).join('\n'), t('bulk_copied', { n: done.length })); XL.track('utm_bulk_export', { format: 'copy', count: done.length }); });
  $('#bulk-csv').addEventListener('click', function () { XL.save('utm-links.csv', csv(done), 'text/csv;charset=utf-8'); XL.track('utm_bulk_export', { format: 'csv', count: done.length }); });

  /* ---------- start ---------- */
  var later = XL.debounce(update, 120);
  IDS.forEach(function (i) {
    f[i].addEventListener('input', later);
    f[i].addEventListener('blur', function () { if (REQUIRED.indexOf(i) >= 0 && f[i].value.trim()) touched[i] = true; update(); });
  });
  many.addEventListener('input', later);
  tidy.addEventListener('change', update);
  $('#utm-reset').addEventListener('click', function () { XL.reset(read, write, { tidy: true }); f.u.focus(); });
  showHistory();
  update();
})();
