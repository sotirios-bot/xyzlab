<section class="tool-hero"><div class="container">
  {{shared_crumb}}
  <h1>{{h1}}</h1>
  <p class="tagline">{{tagline}}</p>
  <p>{{intro}}</p>
</div></section>
<section class="tool-section" aria-label="{{meta.name|attr}}"><div class="tool-wrap">
<form id="utm-form" class="tool-grid utm-grid" novalidate autocomplete="off">
  <div class="utm-main">
    <div class="field"><span class="lbl" id="preset-l">{{f.preset}}</span>
      <div class="utm-presets" role="group" aria-labelledby="preset-l">
        <button type="button" class="btn-quiet" data-preset="google" aria-pressed="false">Google Ads</button>
        <button type="button" class="btn-quiet" data-preset="meta" aria-pressed="false">Meta Ads</button>
        <button type="button" class="btn-quiet" data-preset="linkedin" aria-pressed="false">LinkedIn Ads</button>
        <button type="button" class="btn-quiet" data-preset="tiktok" aria-pressed="false">TikTok Ads</button>
        <button type="button" class="btn-quiet" data-preset="email" aria-pressed="false">{{f.p_email}}</button>
        <button type="button" class="btn-quiet" data-preset="social" aria-pressed="false">{{f.p_social}}</button>
        <button type="button" class="btn-quiet" data-preset="qr" aria-pressed="false">{{f.p_qr}}</button>
      </div>
      <p id="preset-note" class="utm-note" hidden></p></div>
    <div class="field"><label for="u">{{f.url}} <span class="req" aria-hidden="true">*</span></label>
      <input type="url" id="u" inputmode="url" placeholder="https://example.com/offer" aria-required="true" aria-describedby="err-u hint-u">
      <p class="err" id="err-u"></p><p class="hint" id="hint-u">{{f.url_h}}</p></div>
    <div class="row-2">
      <div class="field combo"><label for="src">{{f.src}} <span class="req" aria-hidden="true">*</span> <span class="opt">utm_source</span></label>
        <input type="text" id="src" role="combobox" aria-expanded="false" aria-controls="list-src" aria-autocomplete="list" aria-required="true" autocapitalize="off" spellcheck="false" placeholder="facebook" aria-describedby="err-src hint-src">
        <ul id="list-src" role="listbox" aria-label="{{f.src|attr}}" hidden></ul><p class="err" id="err-src"></p><p class="hint" id="hint-src">{{f.src_h}}</p></div>
      <div class="field combo"><label for="med">{{f.med}} <span class="req" aria-hidden="true">*</span> <span class="opt">utm_medium</span></label>
        <input type="text" id="med" role="combobox" aria-expanded="false" aria-controls="list-med" aria-autocomplete="list" aria-required="true" autocapitalize="off" spellcheck="false" placeholder="paid-social" aria-describedby="err-med hint-med">
        <ul id="list-med" role="listbox" aria-label="{{f.med|attr}}" hidden></ul><p class="err" id="err-med"></p><p class="hint" id="hint-med">{{f.med_h}}</p></div>
    </div>
    <div class="field"><label for="cmp">{{f.cmp}} <span class="req" aria-hidden="true">*</span> <span class="opt">utm_campaign</span></label>
      <input type="text" id="cmp" autocapitalize="off" placeholder="{{f.cmp_ph|attr}}" aria-required="true" aria-describedby="err-cmp hint-cmp"><p class="err" id="err-cmp"></p><p class="hint" id="hint-cmp">{{f.cmp_h}}</p><div class="utm-macro" data-for="cmp"></div></div>
    <div class="row-2">
      <div class="field"><label for="con">{{f.con}} <span class="opt">utm_content</span></label><input type="text" id="con" autocapitalize="off" placeholder="{{f.con_ph|attr}}" aria-describedby="hint-con"><p class="hint" id="hint-con">{{f.con_h}}</p><div class="utm-macro" data-for="con"></div></div>
      <div class="field"><label for="trm">{{f.trm}} <span class="opt">utm_term</span></label><input type="text" id="trm" autocapitalize="off" placeholder="{{f.trm_ph|attr}}" aria-describedby="hint-trm"><p class="hint" id="hint-trm">{{f.trm_h}}</p><div class="utm-macro" data-for="trm"></div></div>
    </div>
    <details class="panel"><summary>{{f.adv}}</summary><div class="panel-body"><div class="row-2">
      <div class="field"><label for="cid">{{f.cid}} <span class="opt">utm_id</span></label><input type="text" id="cid" autocapitalize="off" aria-describedby="hint-cid"><p class="hint" id="hint-cid">{{f.cid_h}}</p><div class="utm-macro" data-for="cid"></div></div>
      <div class="field"><label for="plt">{{f.plt}} <span class="opt">utm_source_platform</span></label><input type="text" id="plt" autocapitalize="off" aria-describedby="hint-plt"><p class="hint" id="hint-plt">{{f.plt_h}}</p></div>
    </div></div></details>
    <label class="switch"><input type="checkbox" id="tidy" checked><span><strong>{{f.tidy}}</strong><br><span class="hint">{{f.tidy_h}}</span></span></label>
    <div><button type="button" class="btn-quiet" id="utm-reset">{{core.reset}}</button></div>
  </div>

  <div class="utm-side"><div class="utm-result">
    <h2 class="pane-h">{{f.result}}</h2>
    <p id="out" class="utm-out" data-empty="{{js.out_empty|attr}}">{{js.out_empty}}</p>
    <p id="need" class="hint"></p>
    <div class="actions"><button type="submit" class="btn-main" id="utm-copy">{{f.copy}}</button><a class="btn-alt" id="utm-qr" href="{{links.qr}}">{{f.qr}}</a></div>
    <div id="ga4" class="utm-ga4" data-state="empty">
      <p class="utm-ga4-l">{{f.ga4}}</p><p class="utm-ga4-n" id="ga4-name">?</p><p id="ga4-why">{{js.ga4_empty}}</p>
      <p id="ga4-fix" hidden><button type="button" class="btn-quiet" id="ga4-do"></button></p>
      <p class="fine">{{f.ga4_note}}</p>
    </div>
    <ul id="changes" class="utm-changes"></ul>
  </div></div>

  <div class="utm-more">
    <details class="panel" id="bulk"><summary>{{f.bulk}}</summary><div class="panel-body">
      <div class="field"><label for="many">{{f.many}}</label><textarea id="many" rows="4" spellcheck="false" placeholder="https://example.com/a&#10;https://example.com/b" aria-describedby="hint-many"></textarea><p class="hint" id="hint-many">{{f.many_h}}</p></div>
      <div id="bulk-out" hidden><p id="bulk-sum" class="lbl" role="status"></p><ul id="bulk-bad" class="utm-bad"></ul>
        <div class="field"><label for="bulk-text">{{f.many_r}}</label><textarea id="bulk-text" rows="5" readonly></textarea></div>
        <div class="actions"><button type="button" class="btn-main" id="bulk-copy">{{f.many_c}}</button><button type="button" class="btn-alt" id="bulk-csv">{{f.csv}}</button></div></div>
    </div></details>
    <details class="panel" id="hist" hidden><summary>{{f.hist}}</summary><div class="panel-body">
      <ul id="hist-list" class="utm-hist"></ul>
      <div class="actions"><button type="button" class="btn-quiet" id="hist-csv">{{f.csv}}</button><button type="button" class="btn-quiet" id="hist-clear">{{f.hist_clear}}</button></div>
      <p class="hint">{{f.hist_h}}</p>
    </div></details>
  </div>
</form>
</div></section>

<div class="page-wrap">
  <section class="content-section"><h2>{{what.h}}</h2><p>{{what.p1}}</p><p>{{what.p2}}</p>
    <div class="table-scroll"><table class="spec"><thead><tr><th scope="col">{{what.c1}}</th><th scope="col">{{what.c2}}</th><th scope="col">{{what.c3}}</th></tr></thead><tbody>
      {{#what.rows}}<tr><th scope="row"><code>{{a}}</code></th><td>{{b}}</td><td>{{c}}</td></tr>{{/what.rows}}</tbody></table></div></section>

  <section class="content-section" id="channels"><h2>{{ch.h}}</h2><p>{{ch.p1}}</p><p>{{ch.p2}}</p>
    <div class="table-scroll"><table class="spec"><thead><tr><th scope="col">{{ch.c1}}</th><th scope="col">{{ch.c2}}</th><th scope="col">{{ch.c3}}</th></tr></thead><tbody>
      {{#channels}}<tr><th scope="row">{{name}}</th><td>{{rule}}</td><td><code>{{s}} / {{m}}</code></td></tr>{{/channels}}
      <tr><th scope="row">Unassigned</th><td>{{ch.un}}</td><td><code>flyer / qr</code></td></tr></tbody></table></div>
    <p class="fine">{{ch.src}}</p></section>

  <section class="content-section"><h2>{{set.h}}</h2><p>{{set.p}}</p>
    <div class="table-scroll"><table class="spec"><thead><tr><th scope="col">{{set.c1}}</th><th scope="col">{{set.c2}}</th><th scope="col">{{set.c3}}</th><th scope="col">GA4</th></tr></thead><tbody>
      {{#set.rows}}<tr><th scope="row">{{a}}</th><td><code>{{b}}</code></td><td>{{c}}</td><td>{{d}}</td></tr>{{/set.rows}}</tbody></table></div></section>

  <section class="content-section"><h2>{{best.h}}</h2><div class="card-grid">{{#best.rows}}<div class="tip-card"><h3>{{a}}</h3><p>{{b}}</p></div>{{/best.rows}}</div></section>

  <section class="content-section"><h2>{{cmp.h}}</h2><p>{{cmp.p}}</p>
    <div class="table-scroll"><table class="spec fit"><thead><tr><th scope="col">{{cmp.c1}}</th><th scope="col">XYZ Lab</th><th scope="col">Google</th></tr></thead><tbody>
      {{#cmp.rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td><td>{{c}}</td></tr>{{/cmp.rows}}</tbody></table></div><p class="fine">{{cmp.note}}</p></section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
