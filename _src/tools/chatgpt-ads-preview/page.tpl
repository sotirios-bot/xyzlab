<section class="tool-hero"><div class="container">
  {{shared_crumb}}
  <h1>{{h1}}</h1>
  <p class="tagline">{{tagline}}</p>
  <p>{{intro}}</p>
  <p class="fine">{{fine}}</p>
</div></section>

<section class="tool-section" aria-label="{{meta.name|attr}}"><div class="tool-wrap">
  <div class="client-bar" hidden></div>
  <div class="draft-bar" hidden></div>
  <div class="mode-tabs" role="tablist" aria-label="{{ui.modes|attr}}">
    <button type="button" role="tab" data-v="edit" aria-selected="true">{{core.edit}}</button>
    <button type="button" role="tab" data-v="preview" aria-selected="false" tabindex="-1">{{core.preview}}</button>
  </div>

  <div class="cg-versions" id="version-bar">
    <div class="seg" role="tablist" id="versions" aria-label="{{ui.versions|attr}}"></div>
    <div class="cg-version-btns edit-only" role="group" aria-label="{{ui.versions|attr}}">
      <button type="button" class="btn-quiet" id="b-add">{{ui.addVersion}}</button>
      <button type="button" class="btn-quiet" id="b-dup">{{core.duplicate}}</button>
      <button type="button" class="btn-quiet" id="b-del">{{core.remove}}</button>
    </div>
  </div>

  <div class="tool-grid" data-mode="edit">
    <div class="pane-edit">
      <div class="actions">
        <button type="button" class="btn-alt btn-slim" id="b-example">{{core.example}}</button>
        <button type="button" class="btn-quiet" id="b-reset">{{core.reset}}</button>
      </div>

      <fieldset class="field">
        <legend>{{ui.format}}</legend>
        <div class="cg-formats">
          <label><input type="radio" name="format" value="compact" data-f="format" checked />
            <svg viewBox="0 0 56 34" aria-hidden="true"><rect x="5" y="7" width="20" height="20" rx="4" class="p" /><path d="M30 11h20M30 17h16M30 23h10" /></svg><span>{{js.fmt.compact}}</span></label>
          <label><input type="radio" name="format" value="carousel" data-f="format" />
            <svg viewBox="0 0 56 34" aria-hidden="true"><rect x="3" y="4" width="15" height="15" rx="3" class="p" /><rect x="21" y="4" width="15" height="15" rx="3" class="p" /><rect x="39" y="4" width="15" height="15" rx="3" class="p" /><path d="M4 25h28M4 30h18" /></svg><span>{{js.fmt.carousel}}</span></label>
          <label><input type="radio" name="format" value="hero" data-f="format" />
            <svg viewBox="0 0 56 34" aria-hidden="true"><rect x="10" y="3" width="36" height="18" rx="4" class="p" /><path d="M11 26h28M11 31h18" /></svg><span>{{js.fmt.hero}}</span></label>
          <label><input type="radio" name="format" value="product" data-f="format" />
            <svg viewBox="0 0 56 34" aria-hidden="true"><rect x="17" y="1" width="22" height="32" rx="4" /><rect x="21" y="5" width="14" height="13" rx="2" class="p" /><path d="M21 23h14M21 28h7" /></svg><span>{{js.fmt.product}}</span></label>
        </div>
        <p class="hint" id="format-note">{{js.fmtNote.compact}}</p>
      </fieldset>

      <div class="cg-brandset">
        <div class="field">
          <label for="f-brand">{{ui.brand}}</label>
          <input type="text" id="f-brand" data-f="brand" autocomplete="off" placeholder="{{ui.brandPh|attr}}" aria-describedby="h-brand" />
          <p class="hint" id="h-brand">{{ui.brandHint}}</p>
        </div>
        <div class="field cg-media" id="m-logo">
          <label for="f-logo">{{ui.logo}}</label>
          <div class="cg-logo-row">
            <span class="cg-logo-box" id="logo-box" aria-hidden="true"></span>
            <span class="btn-quiet cg-file"><span id="logo-btn" aria-hidden="true">{{ui.choose}}</span><input type="file" id="f-logo" accept="image/png,image/jpeg,image/webp" aria-describedby="h-logo e-logo" /></span>
            <button type="button" class="btn-quiet" id="b-logo-del" aria-label="{{ui.logoRemove|attr}}" hidden>{{core.remove}}</button>
          </div>
          <p class="hint" id="h-logo">{{ui.logoHint}}</p>
          <p class="err" id="e-logo"></p>
        </div>
      </div>

      <div class="field" data-for="compact carousel hero">
        <label for="f-headline">{{ui.headline}}</label>
        <input type="text" id="f-headline" data-f="headline" autocomplete="off" aria-describedby="h-headline e-headline" />
        <div class="hint-row"><span class="hint" id="h-headline">{{ui.headlineHint}}</span><span class="counter" id="c-headline">&nbsp;</span></div>
        <p class="err" id="e-headline"></p>
      </div>
      <div class="field" data-for="compact carousel hero">
        <label for="f-description">{{ui.description}}</label>
        <textarea id="f-description" data-f="description" rows="2" aria-describedby="h-description e-description"></textarea>
        <div class="hint-row"><span class="hint" id="h-description">{{ui.descriptionHint}}</span><span class="counter" id="c-description">&nbsp;</span></div>
        <p class="err" id="e-description"></p>
      </div>

      <div class="field" data-for="product" hidden>
        <label for="f-product">{{ui.product}}</label>
        <input type="text" id="f-product" data-f="product" autocomplete="off" />
      </div>
      <div class="cg-price" data-for="product" hidden>
        <div class="field">
          <label for="f-price">{{ui.price}}</label>
          <input type="text" id="f-price" data-f="price" inputmode="decimal" autocomplete="off" placeholder="{{ui.pricePh|attr}}" aria-describedby="e-price" />
        </div>
        <div class="field">
          <label for="f-currency">{{ui.currency}}</label>
          <select id="f-currency" data-f="currency"></select>
        </div>
        <div class="field">
          <label for="f-stock">{{ui.stock}}</label>
          <select id="f-stock" data-f="stock"></select>
        </div>
        <p class="err" id="e-price"></p>
      </div>

      <div class="field">
        <label for="f-url">{{ui.url}}</label>
        <input type="url" id="f-url" data-f="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://www.example.com/" aria-describedby="h-url e-url" />
        <p class="hint" id="h-url">{{ui.urlHint}}</p>
        <p class="err" id="e-url"></p>
        <div><button type="button" class="btn-quiet" id="b-https" hidden>{{ui.urlFix}}</button></div>
      </div>

      <div class="field cg-media" id="m-image">
        <label for="f-image" id="l-image">{{js.image}}</label>
        <div id="image-edit"></div>
        <div class="dropzone" id="image-drop">
          <strong id="image-pick">{{js.imagePick}}</strong><span>{{ui.imageOr}}</span><span class="hint" id="h-image">&nbsp;</span>
          <input type="file" id="f-image" accept="image/png,image/jpeg,image/webp" aria-describedby="h-image e-image" />
        </div>
        <p class="err" id="e-image"></p>
      </div>

      <details class="panel" id="chat-panel" open>
        <summary>{{ui.chat}}</summary>
        <div class="panel-body">
          <div class="field">
            <label for="f-question">{{ui.question}}</label>
            <textarea id="f-question" data-f="question" rows="2" aria-describedby="e-question"></textarea>
            <div class="hint-row"><span class="counter" id="c-question">&nbsp;</span></div>
            <p class="err" id="e-question"></p>
          </div>
          <div class="field">
            <label for="f-answer">{{ui.answer}}</label>
            <textarea id="f-answer" data-f="answer" rows="5" aria-describedby="e-answer"></textarea>
            <div class="hint-row"><span class="counter" id="c-answer">&nbsp;</span></div>
            <p class="err" id="e-answer"></p>
          </div>
          <div class="field">
            <label class="switch"><input type="checkbox" id="f-leadon" data-f="leadOn" aria-describedby="h-lead" /> <span>{{ui.leadOn}}</span></label>
            <p class="hint" id="h-lead">{{ui.leadHint}}</p>
          </div>
          <div class="field" id="lead-field" hidden>
            <label for="f-lead">{{ui.lead}}</label>
            <input type="text" id="f-lead" data-f="lead" autocomplete="off" />
          </div>
        </div>
      </details>

      <div class="field">
        <label for="f-adlang">{{ui.adlang}}</label>
        <select id="f-adlang" data-f="adlang" aria-describedby="h-adlang"></select>
        <p class="hint" id="h-adlang">{{ui.adlangHint}}</p>
      </div>
    </div>

    <div class="pane-preview tall">
      <div class="cg-view">
        <div class="seg" role="radiogroup" aria-label="{{ui.device|attr}}">
          <label><input type="radio" name="device" value="desktop" data-f="device" checked />{{ui.desktop}}</label>
          <label><input type="radio" name="device" value="mobile" data-f="device" />{{ui.mobile}}</label>
        </div>
        <div class="seg" role="radiogroup" aria-label="{{ui.theme|attr}}">
          <label><input type="radio" name="theme" value="light" data-f="theme" checked />{{ui.light}}</label>
          <label><input type="radio" name="theme" value="dark" data-f="theme" />{{ui.dark}}</label>
        </div>
      </div>
      <details class="panel checks edit-only" id="checks"><summary>{{core.checks}} <span class="checks-sum"></span></summary><ul class="checks-list"></ul></details>
      <div class="cg-stage" id="stage" role="group" aria-label="{{ui.stage|attr}}"><div class="cg-fit"></div></div>
      <p class="cg-format-line" id="stage-note"></p>
      <p class="preview-note">{{note}}</p>
      <p class="cg-lands" id="lands" hidden><strong>{{ui.lands}}</strong> <span id="lands-url"></span></p>

      <div class="cg-out-row">
        <label class="sr-only" for="f-png">{{ui.png}}</label>
        <select id="f-png" data-f="png">
          <option value="full">{{ui.pngFull}}</option>
          <option value="card">{{ui.pngCard}}</option>
          <option value="all">{{ui.pngAll}}</option>
        </select>
        <button type="button" class="btn-main" id="b-png">{{core.download}}</button>
        <button type="button" class="btn-alt" id="b-share" aria-describedby="h-share">{{core.share}}</button>
      </div>
      <p class="hint">{{ui.pngHint}} <span id="h-share">{{ui.shareHint}}</span></p>
      <div class="actions edit-only">
        <button type="button" class="btn-quiet" id="b-copy">{{ui.copy}}</button>
        <button type="button" class="btn-quiet" id="b-csv">{{ui.csv}}</button>
      </div>
    </div>
  </div>

  <section class="cg-compare" id="compare" aria-labelledby="compare-h" hidden>
    <h2 class="pane-h" id="compare-h">{{ui.compare}}</h2>
    <div class="cg-compare-grid" id="compare-grid"></div>
  </section>
</div></section>

<div class="page-wrap">
  <section class="content-section" aria-labelledby="tips-h">
    <h2 id="tips-h">{{tips_h}}</h2>
    <div class="card-grid">{{#tips}}<div class="tip-card"><h3>{{h}}</h3><p>{{p}}</p></div>{{/tips}}</div>
  </section>

  <section class="content-section" aria-labelledby="spec-h">
    <h2 id="spec-h">{{spec.h}}</h2>
    <p>{{spec.intro}}</p>
    <section><h3>{{spec.textH}}</h3>
    <div class="table-scroll"><table class="spec">
      <thead><tr><th scope="col">{{spec.colField}}</th><th scope="col">{{spec.colMax}}</th><th scope="col">{{spec.colRec}}</th></tr></thead>
      <tbody>{{#spec.text}}<tr><th scope="row">{{f}}</th><td>{{max}}</td><td>{{rec}}</td></tr>{{/spec.text}}</tbody>
    </table></div></section>
    <section><h3>{{spec.imageH}}</h3>
    <div class="table-scroll"><table class="spec">
      <thead><tr><th scope="col">{{spec.colFormat}}</th><th scope="col">{{spec.colShape}}</th><th scope="col">{{spec.colSize}}</th><th scope="col">{{spec.colNote}}</th></tr></thead>
      <tbody>{{#spec.images}}<tr><th scope="row">{{f}}</th><td>{{shape}}</td><td>{{size}}</td><td>{{note}}</td></tr>{{/spec.images}}</tbody>
    </table></div></section>
    <ul class="plain">{{#spec.notes}}<li>{{.}}</li>{{/spec.notes}}</ul>
    <p class="fine">{{spec.sources}}</p>
  </section>

  <section class="content-section" aria-labelledby="steps-h">
    <h2 id="steps-h">{{steps_h}}</h2>
    <ol class="steps">{{#steps}}<li>{{.}}</li>{{/steps}}</ol>
  </section>

  <section class="content-section" aria-labelledby="why-h">
    <h2 id="why-h">{{why_h}}</h2>
    <div class="card-grid">{{#why}}<div class="tip-card"><h3>{{h}}</h3><p>{{p}}</p></div>{{/why}}</div>
  </section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
