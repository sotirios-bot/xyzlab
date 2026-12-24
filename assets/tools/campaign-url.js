/* Adds campaign parameters to a link. Pure functions, no page access: used by the UTM builder and the QR code generator. */
(function (root) {
  'use strict';
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content', 'utm_source_platform'];
  /* ad platform placeholders stay exactly as typed: {{ad.name}}, {keyword}, __CAMPAIGN_NAME__ */
  var MACRO = /(\{\{[^{}]*\}\}|\{[^{}]*\}|__[A-Z0-9_]+?__)/;

  function parts(v, fn) { return String(v).split(MACRO).map(function (p, i) { return i % 2 ? p : fn(p); }).join(''); }
  function hasMacro(v) { return MACRO.test(v); }

  /* lower case, trimmed, spaces to hyphens. Keywords in utm_term keep their spaces. */
  function clean(value, key) {
    var v = String(value).trim();
    if (key === 'utm_term') v = parts(v, function (p) { return p.replace(/\+/g, ' '); });
    return parts(v, function (p) {
      p = p.toLowerCase().replace(/\s+/g, ' ');
      return key === 'utm_term' ? p : p.replace(/ /g, '-').replace(/-{2,}/g, '-');
    });
  }
  function encode(v) { return parts(v, function (p) { return encodeURIComponent(p).replace(/[!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); }); }); }
  function decode(v) { try { return decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { return v; } }

  /* {url, addedScheme} or {error: 'empty' | 'scheme' | 'invalid'} */
  function check(input) {
    var v = String(input || '').trim(), added = false;
    if (!v) return { error: 'empty' };
    if (!/^https?:\/\//i.test(v)) {
      if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(v)) return { error: 'scheme' };
      v = 'https://' + v.replace(/^\/+/, ''); added = true;
    }
    try {
      var u = new URL(v);
      if (!/^[^\s.]+(\.[^\s.]+)+$/.test(u.hostname) || /\s/.test(v.split(/[?#]/)[0])) return { error: 'invalid' };
    } catch (e) { return { error: 'invalid' }; }
    return { url: v, addedScheme: added };
  }

  /* build(link, {utm_source:'x', ...}) -> {url, addedScheme, replaced:[{key, old}], added:[key]} or {error} */
  function build(input, tags) {
    var c = check(input);
    if (c.error) return c;
    var hashAt = c.url.indexOf('#'), hash = hashAt < 0 ? '' : c.url.slice(hashAt), rest = hashAt < 0 ? c.url : c.url.slice(0, hashAt);
    var q = rest.indexOf('?'), base = q < 0 ? rest : rest.slice(0, q), query = q < 0 ? '' : rest.slice(q + 1);
    if (/^https?:\/\/[^\/]+$/i.test(base)) base += '/';
    var set = KEYS.filter(function (k) { return tags[k] !== undefined && String(tags[k]).trim() !== ''; });
    var replaced = [];
    var keep = query.split('&').filter(function (p) {
      if (!p) return false;
      var name = decode(p.split('=')[0]).toLowerCase();
      if (set.indexOf(name) < 0) return true;
      replaced.push({ key: name, old: decode(p.split('=').slice(1).join('=')) });
      return false;
    });
    var add = set.map(function (k) { return k + '=' + encode(String(tags[k]).trim()); });
    var all = keep.concat(add);
    return { url: base + (all.length ? '?' + all.join('&') : '') + hash, addedScheme: c.addedScheme, replaced: replaced, added: add };
  }
  /* the campaign tags already on a link */
  function read(link) {
    var out = {}, c = check(link);
    if (c.error) return out;
    var q = c.url.split('#')[0].split('?').slice(1).join('?');
    q.split('&').forEach(function (p) { var k = decode(p.split('=')[0]).toLowerCase(); if (KEYS.indexOf(k) >= 0) out[k] = decode(p.split('=').slice(1).join('=')); });
    return out;
  }

  var api = { KEYS: KEYS, build: build, check: check, clean: clean, read: read, hasMacro: hasMacro };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CampaignUrl = api;
})(this);
