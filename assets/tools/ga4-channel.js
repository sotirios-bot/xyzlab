/* Predicts GA4's default channel group from source, medium and campaign. The rules live in channels.json, checked against
   https://support.google.com/analytics/answer/9756891. First matching rule wins, as in GA4. */
(function (root) {
  'use strict';
  function low(v) { return String(v || '').trim().toLowerCase(); }

  /* -> {id, name, why, fix} · why: which condition matched · fix: {field, value} that would reach a clearer channel */
  function predict(data, tags) {
    var s = low(tags.source), m = low(tags.medium), c = low(tags.campaign);
    var paid = new RegExp(data.paid).test(m), shop = new RegExp(data.shopping).test(c);
    var on = function (list) { return data.sources[list].indexOf(s) >= 0; };
    var hit = null;
    data.rules.some(function (r) {
      var t = r.test, why = null;
      if (t.and_medium) why = t.source.indexOf(s) >= 0 && t.and_medium.indexOf(m) >= 0 && 'both';
      else if (t.campaign_has) why = c.indexOf(t.campaign_has) >= 0 && 'campaign';
      else if (t.paid && t.list) why = paid && (on(t.list) ? 'paid_' + t.list : t.campaign_shop && shop ? 'paid_campaign' : null);
      else if (t.paid) why = paid && 'paid';
      else if (t.list && on(t.list)) why = 'list_' + t.list;
      else if (t.campaign_shop && shop) why = 'campaign';
      else if ((t.medium || t.or_medium || []).indexOf(m) >= 0) why = 'medium';
      else if (t.medium_re && new RegExp(t.medium_re).test(m)) why = 'medium';
      else if (t.or_source && t.or_source.indexOf(s) >= 0) why = 'source';
      else if (t.either) why = t.either.indexOf(m) >= 0 ? 'medium' : t.either.indexOf(s) >= 0 ? 'source' : null;
      if (why) hit = { id: r.id, name: r.name, why: why };
      return !!why;
    });
    if (!hit) hit = { id: 'unassigned', name: 'Unassigned', why: data.offline.indexOf(m) >= 0 ? 'offline' : 'none' };
    if (hit.id === 'unassigned' && data.medium_fix[m]) hit.fix = { field: 'medium', value: data.medium_fix[m] };
    if (/^(pother|display|unassigned)$/.test(hit.id) && data.source_fix[s] && !hit.fix) {
      var better = predict(data, { source: data.source_fix[s], medium: m, campaign: c });
      if (better.id !== hit.id) hit.fix = { field: 'source', value: data.source_fix[s], to: better.name };
    }
    if (hit.fix && !hit.fix.to) hit.fix.to = predict(data, { source: s, medium: hit.fix.value, campaign: c }).name;
    return hit;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = predict; else root.ga4Channel = predict;
})(this);
