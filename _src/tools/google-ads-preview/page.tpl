<section class="tool-hero"><div class="container">
  {{shared_crumb}}
  <h1>{{h1}}</h1>
  <p class="tagline">{{tagline}}</p>
  <p>{{intro}}</p>
  <p class="fine">{{legal}}</p>
</div></section>

<section class="tool-section" aria-label="{{meta.name|attr}}"><div class="tool-wrap">
  <div class="client-bar" hidden></div>
  <div class="draft-bar" hidden></div>
  <div class="mode-tabs" role="tablist" aria-label="{{meta.name|attr}}">
    <button type="button" role="tab" data-v="edit" aria-selected="true">{{core.edit}}</button>
    <button type="button" role="tab" data-v="preview" aria-selected="false" tabindex="-1">{{core.preview}}</button>
  </div>
  <div class="tool-grid gp-grid ym-hide-content">

    <div class="pane-edit" id="edit-panel">
      <div class="gp-sec-h">
        <h2 class="pane-h">{{f.ad}}</h2>
        <div class="actions"><button type="button" class="btn-alt btn-slim" id="btn-example">{{core.example}}</button><button type="button" class="btn-quiet" id="btn-reset">{{core.reset}}</button></div>
      </div>
      <div class="field"><label for="f-url">{{f.url}}</label><input type="url" id="f-url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://www.example.com/shoes" aria-describedby="err-url hint-url">
        <p class="err" id="err-url"></p><p class="hint" id="hint-url">{{f.url_hint}}</p></div>
      <div class="row-2">
        <div class="field"><div class="gp-lab"><label class="lbl" for="f-path1">{{f.path1}}</label><span class="counter" id="cnt-path1"></span></div><input type="text" id="f-path1" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="cnt-path1 err-path1"><p class="err" id="err-path1"></p></div>
        <div class="field"><div class="gp-lab"><label class="lbl" for="f-path2">{{f.path2}}</label><span class="counter" id="cnt-path2"></span></div><input type="text" id="f-path2" autocomplete="off" autocapitalize="off" spellcheck="false" disabled aria-describedby="cnt-path2 err-path2 hint-path2"><p class="err" id="err-path2"></p><p class="hint" id="hint-path2">{{f.path2_hint}}</p></div>
      </div>
      <div class="row-2 gp-stack">
        <div class="field"><label for="f-kw">{{f.kw}} <span class="opt">({{core.optional}})</span></label><input type="text" id="f-kw" autocomplete="off" aria-describedby="hint-kw"><p class="hint" id="hint-kw">{{f.kw_hint}}</p></div>
        <div class="field"><label for="f-adlang">{{f.lang}}</label><select id="f-adlang" aria-describedby="hint-lang"><option value="en">English</option><option value="de">Deutsch</option><option value="es">Español</option><option value="fr">Français</option><option value="pt">Português</option><option value="ru">Русский</option></select><p class="hint" id="hint-lang">{{f.lang_hint}}</p></div>
      </div>

      <section class="gp-sec" aria-labelledby="h-h">
        <div class="gp-sec-h"><h2 class="pane-h" id="h-h">{{js.hs}}</h2><button type="button" class="btn-quiet" id="btn-paste" aria-expanded="false" aria-controls="paste-box">{{f.paste}}</button></div>
        <p class="hint">{{f.h_hint}}</p>
        <div class="gp-box" id="paste-box" hidden>
          <div class="field"><label for="f-paste">{{f.paste_label}}</label><textarea id="f-paste" rows="6" autocomplete="off" aria-describedby="hint-paste"></textarea><p class="hint" id="hint-paste">{{f.paste_hint}}</p></div>
          <div class="actions"><button type="button" class="btn-alt" id="paste-h">{{f.paste_h}}</button><button type="button" class="btn-alt" id="paste-d">{{f.paste_d}}</button></div>
        </div>
        <ol class="gp-list" id="h-list"></ol>
        <p class="gp-note" id="note-h" hidden></p>
        <button type="button" class="btn-add" id="btn-add-hl">+ {{f.add_h}}</button>
      </section>

      <section class="gp-sec" aria-labelledby="d-h">
        <div class="gp-sec-h"><h2 class="pane-h" id="d-h">{{js.ds}}</h2></div>
        <p class="hint">{{f.d_hint}}</p>
        <ol class="gp-list" id="d-list"></ol>
        <p class="gp-note" id="note-d" hidden></p>
        <button type="button" class="btn-add" id="btn-add-d">+ {{f.add_d}}</button>
      </section>

      <section class="gp-sec" aria-labelledby="a-h">
        <div class="gp-sec-h"><h2 class="pane-h" id="a-h">{{js.assets}} <span class="opt">{{f.assets_old}}</span></h2></div>
        <p class="hint">{{f.assets_hint}}</p>
        <div class="gp-assets" id="assets-form"></div>
      </section>
    </div>

    <div class="pane-preview tall preview-panel" id="preview-panel">
      <div class="gp-bar">
        <div class="seg" id="dev-tabs" role="tablist" aria-label="{{p.device|attr}}"><button type="button" role="tab" id="tab-desktop" data-v="desktop" aria-controls="stage" aria-selected="true">{{p.desktop}}</button><button type="button" role="tab" id="tab-mobile" data-v="mobile" aria-controls="stage" aria-selected="false" tabindex="-1">{{p.mobile}}</button></div>
        <div class="gp-do edit-only">
          <div class="gp-png"><label class="sr-only" for="png-view">{{p.png}}</label><select id="png-view"><option value="desktop">{{p.desktop}}</option><option value="mobile">{{p.mobile}}</option><option value="both">{{p.both}}</option></select><button type="button" class="btn-main" id="btn-png-dl">{{core.download}}</button></div>
          <button type="button" class="btn-alt" id="btn-share">{{core.share}}</button>
        </div>
      </div>
      <div class="gp-mix">
        <div class="gp-steps"><button type="button" class="btn-quiet" id="mix-prev">{{p.prev}}</button><button type="button" class="btn-alt" id="mix-shuffle">{{p.shuffle}}</button><button type="button" class="btn-quiet" id="mix-next">{{p.next}}</button></div>
        <fieldset class="gp-size edit-only"><legend class="sr-only">{{p.size}}</legend><div class="seg"><label><input type="radio" name="gp-mix" value="32">{{p.size32}}</label><label><input type="radio" name="gp-mix" value="21" aria-label="{{p.size21|attr}}">2 + 1</label><label><input type="radio" name="gp-mix" value="11" aria-label="{{p.size11|attr}}">1 + 1</label></div></fieldset>
      </div>
      <div class="gp-info"><p class="hint" id="mix-note" role="status"></p><button type="button" class="gp-jump edit-only" id="checks-jump"></button></div>
      <div class="gp-stage" id="stage" role="tabpanel" tabindex="0" aria-labelledby="tab-desktop"></div>
      <div class="gp-under"><p class="preview-note">{{p.note}}</p><label class="switch edit-only"><input type="checkbox" id="f-dark"><span>{{p.dark}}</span></label></div>
      <details class="panel checks edit-only" id="checks-panel" open><summary>{{p.checks}} <span class="checks-sum"></span></summary><ul class="checks-list"></ul></details>
      <details class="panel edit-only" id="export-panel"><summary>{{p.export}}</summary><div class="panel-body">
        <div><button type="button" class="btn-alt" id="btn-copy">{{p.copy}}</button></div>
        <p class="hint">{{p.csv_hint}}</p>
        <div class="row-2">
          <div class="field"><label for="f-camp">{{p.camp}} <span class="opt">({{core.optional}})</span></label><input type="text" id="f-camp" autocomplete="off"></div>
          <div class="field"><label for="f-group">{{p.group}} <span class="opt">({{core.optional}})</span></label><input type="text" id="f-group" autocomplete="off"></div>
        </div>
        <div><button type="button" class="btn-alt" id="btn-csv">{{p.csv}}</button></div>
      </div></details>
      <section class="gp-all" aria-labelledby="all-t"><h2 class="pane-h" id="all-t">{{p.all}}</h2><p class="hint">{{p.all_hint}}</p>
        <h3>{{js.hs}}</h3><ol id="all-h"></ol><h3>{{js.ds}}</h3><ol id="all-d"></ol></section>
    </div>
  </div>
</div></section>

<div class="page-wrap gp-more">
  <section class="content-section" aria-labelledby="tips-h"><h2 id="tips-h">{{tips.h}}</h2>
    <div class="card-grid gp-tips">{{#tips.items}}<div class="tip-card"><h3>{{h}}</h3><p>{{p}}</p></div>{{/tips.items}}</div></section>

  <section class="content-section" aria-labelledby="spec-h"><h2 id="spec-h">{{spec.h}}</h2><p>{{spec.p}}</p>
    <div class="table-scroll"><table class="spec fit gp-spec"><thead><tr><th scope="col">{{spec.c1}}</th><th scope="col">{{spec.c2}}</th><th scope="col">{{spec.c3}}</th></tr></thead><tbody>
      {{#spec.rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td><td>{{c}}</td></tr>{{/spec.rows}}</tbody></table></div>
    <p class="fine">{{spec.wide}}</p><p class="fine">{{spec.star}}</p>
    <p class="fine">{{spec.checked}} <a href="https://support.google.com/google-ads/answer/7684791?hl={{hl}}" target="_blank" rel="noopener">{{src.rsa}}</a>, <a href="https://support.google.com/google-ads/answer/2375416?hl={{hl}}" target="_blank" rel="noopener">{{src.links}}</a>, <a href="https://support.google.com/google-ads/answer/6079510?hl={{hl}}" target="_blank" rel="noopener">{{src.callouts}}</a>, <a href="https://support.google.com/google-ads/answer/6280012?hl={{hl}}" target="_blank" rel="noopener">{{src.snippets}}</a>, <a href="https://support.google.com/google-ads/answer/7065415?hl={{hl}}" target="_blank" rel="noopener">{{src.price}}</a>, <a href="https://support.google.com/google-ads/answer/7367521?hl={{hl}}" target="_blank" rel="noopener">{{src.promo}}</a>, <a href="https://support.google.com/adspolicy/answer/12499303?hl={{hl}}" target="_blank" rel="noopener">{{src.name}}</a>, <a href="https://support.google.com/adspolicy/answer/10347108?hl={{hl}}" target="_blank" rel="noopener">{{src.image}}</a>, <a href="https://support.google.com/google-ads/answer/2375474?hl={{hl}}" target="_blank" rel="noopener">{{src.rating}}</a>.</p></section>

  <section class="content-section" aria-labelledby="how-h"><h2 id="how-h">{{how.h}}</h2><ol class="steps">{{#how.steps}}<li>{{.}}</li>{{/how.steps}}</ol></section>

  <section class="content-section" aria-labelledby="diff-h"><h2 id="diff-h">{{diff.h}}</h2><p>{{diff.p}}</p>
    <div class="table-scroll"><table class="spec fit gp-spec"><thead><tr><td></td><th scope="col">{{p.desktop}}</th><th scope="col">{{p.mobile}}</th></tr></thead><tbody>
      {{#diff.rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td><td>{{c}}</td></tr>{{/diff.rows}}</tbody></table></div>
    <p>{{diff.end}}</p></section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
