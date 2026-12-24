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

  <div class="li-top" id="li-top">
    <div class="li-vers">
      <div class="seg" id="ver-tabs" role="tablist" aria-label="{{f.versions|attr}}"></div>
      <button type="button" class="btn-quiet edit-only" id="btn-dup" aria-describedby="ver-hint">{{f.dup}}</button>
      <button type="button" class="btn-quiet edit-only" id="btn-del" hidden>{{f.del}}</button>
      <span class="hint edit-only" id="ver-hint">{{f.ver_hint}}</span>
    </div>
    <div class="actions edit-only">
      <button type="button" class="btn-alt btn-slim" id="btn-example">{{core.example}}</button>
      <button type="button" class="btn-quiet" id="btn-reset">{{core.reset}}</button>
    </div>
  </div>

  <div class="tool-grid">
    <div class="pane-edit" id="li-edit">
      <fieldset class="field"><legend>{{f.format}}</legend>
        <div class="seg" id="li-fmt">
          <label data-fmt="single_image"><input type="radio" name="fmt" value="single_image" checked>{{js.fmt.single_image}}</label>
          <label data-fmt="carousel"><input type="radio" name="fmt" value="carousel">{{js.fmt.carousel}}</label>
          <label data-fmt="document"><input type="radio" name="fmt" value="document">{{js.fmt.document}}</label>
          <label data-fmt="video"><input type="radio" name="fmt" value="video">{{js.fmt.video}}</label>
          <label data-fmt="thought_leader"><input type="radio" name="fmt" value="thought_leader">{{js.fmt.thought_leader}}</label>
        </div>
      </fieldset>

      <!-- creative: one block per format, only the block of the chosen format is shown -->
      <div class="li-block" id="fmt-image-panel" data-for="single_image">
        <div class="field" data-file="image"></div>
        <div class="li-fit" id="li-fit" hidden>
          <p class="li-fit-msg" id="li-fit-msg"></p>
          <div class="row-2">
            <div class="field"><label for="li-fit-shape">{{f.fit_shape}}</label><select id="li-fit-shape"></select></div>
            <fieldset class="field"><legend>{{f.fit}}</legend><div class="seg">
              <label><input type="radio" name="fit" value="fit" checked>{{f.fit_fit}}</label>
              <label><input type="radio" name="fit" value="crop">{{f.fit_crop}}</label></div></fieldset>
          </div>
          <div class="field" id="li-pos" hidden><label for="li-pos-range">{{f.fit_pos}}</label><input type="range" id="li-pos-range" min="0" max="100" step="1" value="50" aria-describedby="li-pos-hint"><p class="hint" id="li-pos-hint">{{f.fit_pos_hint}}</p></div>
        </div>
      </div>

      <div class="li-block" id="fmt-carousel-panel" data-for="carousel" hidden>
        <span class="lbl" id="li-cards-lbl">{{f.cards}}</span>
        <ul class="li-cards" id="li-cards" aria-labelledby="li-cards-lbl"></ul>
        <button type="button" class="btn-add" id="btn-card-add">{{f.card_add}}</button>
        <p class="hint">{{f.cards_hint}}</p>
      </div>

      <div class="li-block" id="fmt-document-panel" data-for="document" data-pdfjs="/assets/vendor/pdfjs-4.10.38.min.js" data-pdfjs-worker="/assets/vendor/pdfjs-4.10.38.worker.min.js" hidden>
        <div class="field" data-file="doc"></div>
      </div>

      <div class="li-block" id="fmt-video-panel" data-for="video" hidden>
        <div class="field" data-file="video"></div>
      </div>

      <div class="li-block" id="fmt-thought-leader-panel" data-for="thought_leader" hidden>
        <p class="hint">{{f.tl_hint}}</p>
        <div class="row-2">
          <div class="field"><label for="li-tl-name">{{f.tl_name}}</label><input type="text" id="li-tl-name" autocomplete="off" placeholder="{{f.tl_name_ph|attr}}"></div>
          <div class="field"><label for="li-tl-title">{{f.tl_title}}</label><input type="text" id="li-tl-title" autocomplete="off" placeholder="{{f.tl_title_ph|attr}}"></div>
        </div>
        <div class="field" data-file="photo"></div>
        <div class="field"><label for="li-tl-post">{{f.tl_post}}</label><textarea id="li-tl-post" rows="6" placeholder="{{f.tl_post_ph|attr}}" aria-describedby="li-tl-post-msg li-tl-post-count"></textarea>
          <div class="hint-row"><span class="hint" id="li-tl-post-msg"></span><span class="counter" id="li-tl-post-count"></span></div></div>
        <div class="field" data-file="picture"></div>
      </div>

      <div class="field" data-for="single_image carousel document video"><label for="li-intro">{{f.intro}}</label>
        <textarea id="li-intro" rows="5" placeholder="{{f.intro_ph|attr}}" aria-describedby="li-intro-msg li-intro-count"></textarea>
        <div class="hint-row"><span class="hint" id="li-intro-msg"></span><span class="counter" id="li-intro-count"></span></div></div>

      <div class="field" data-for="single_image document video"><label for="li-headline">{{f.headline}}</label>
        <input type="text" id="li-headline" autocomplete="off" placeholder="{{f.headline_ph|attr}}" aria-describedby="li-headline-msg li-headline-count">
        <div class="hint-row"><span class="hint" id="li-headline-msg"></span><span class="counter" id="li-headline-count"></span></div></div>

      <div class="field" data-for="single_image document video"><label for="li-cta">{{f.cta}}</label><select id="li-cta"></select></div>
      <p class="hint" data-for="carousel" hidden>{{f.cta_carousel}}</p>

      <div class="field" data-for="single_image document video"><label for="li-url">{{f.url}}</label>
        <input type="url" id="li-url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://www.example.com" aria-describedby="li-url-err">
        <p class="err" id="li-url-err"></p></div>

      <div class="row-2 li-brand">
        <div class="field"><label for="li-company">{{f.company}}</label><input type="text" id="li-company" autocomplete="off" placeholder="{{f.company_ph|attr}}" aria-describedby="li-company-hint"><p class="hint" id="li-company-hint" data-for="thought_leader" hidden>{{f.company_tl}}</p></div>
        <div class="field" data-file="logo" data-for="single_image carousel document video"></div>
      </div>

      <details class="panel" data-for="single_image"><summary>{{f.lan}} <span class="opt">({{core.optional}})</span></summary><div class="panel-body">
        <div class="field"><label for="li-desc">{{f.desc}}</label><input type="text" id="li-desc" autocomplete="off" aria-describedby="li-desc-msg li-desc-count li-desc-hint">
          <div class="hint-row"><span class="hint" id="li-desc-msg"></span><span class="counter" id="li-desc-count"></span></div></div>
        <p class="hint" id="li-desc-hint">{{f.desc_hint}}</p>
      </div></details>

      <div class="row-2 li-options">
        <div class="field"><label for="li-ad-lang">{{f.lang}}</label><select id="li-ad-lang" aria-describedby="li-lang-hint">
          <option value="en" lang="en">English</option><option value="de" lang="de">Deutsch</option><option value="es" lang="es">Español</option><option value="fr" lang="fr">Français</option><option value="pt" lang="pt">Português</option><option value="ru" lang="ru">Русский</option>
        </select><p class="hint" id="li-lang-hint">{{f.lang_hint}}</p></div>
        <label class="switch"><input type="checkbox" id="li-samples"><span>{{f.samples}}<br><span class="hint">{{f.samples_hint}}</span></span></label>
      </div>
    </div>

    <div class="pane-preview tall" id="li-pane">
      <div class="li-tools">
        <fieldset class="field"><legend class="sr-only">{{f.device}}</legend><div class="seg">
          <label><input type="radio" name="device" id="device-desktop" value="desktop" checked>{{js.desktop}}</label>
          <label><input type="radio" name="device" id="device-mobile" value="mobile">{{js.mobile}}</label></div></fieldset>
        <fieldset class="field"><legend class="sr-only">{{f.theme}}</legend><div class="seg">
          <label><input type="radio" name="theme" id="theme-light" value="light" checked>{{f.light}}</label>
          <label><input type="radio" name="theme" id="theme-dark" value="dark">{{f.dark}}</label></div></fieldset>
      </div>
      <div class="li-note" id="li-note" hidden><p id="li-note-text"></p><button type="button" class="btn-quiet" id="li-note-btn">{{f.show_mobile}}</button></div>
      <div class="li-stage" id="li-stage"></div>
      <p class="preview-note">{{f.note}}</p>
      <div class="actions li-actions">
        <span class="li-dl"><label class="sr-only" for="li-png-what">{{f.png_what}}</label><select id="li-png-what">
          <option value="desktop">{{js.desktop}}</option><option value="mobile">{{js.mobile}}</option><option value="both">{{f.png_both}}</option><option value="all" hidden disabled>{{f.png_all}}</option></select>
        <button type="button" class="btn-main" id="btn-png-dl">{{core.download}}</button></span>
        <button type="button" class="btn-alt" id="btn-share" aria-describedby="li-share-hint">{{core.share}}</button>
        <span class="li-copy edit-only" role="group" aria-labelledby="li-copy-l"><span class="hint" id="li-copy-l">{{f.copy}}</span><button type="button" class="btn-quiet" id="btn-txt" aria-label="{{f.txt|attr}}">TXT</button><button type="button" class="btn-quiet" id="btn-csv" aria-label="{{f.csv|attr}}">CSV</button></span>
      </div>
      <p class="hint edit-only" id="li-share-hint">{{js.share_note}}</p>
      <details class="panel checks edit-only" id="checks-panel" open><summary>{{core.checks}} <span class="checks-sum"></span></summary><ul class="checks-list" id="checks-list"></ul></details>
    </div>
  </div>

  <section class="li-compare" id="li-compare" aria-labelledby="li-compare-h" hidden>
    <h2 class="pane-h" id="li-compare-h">{{f.compare}}</h2>
    <p class="hint">{{f.compare_hint}}</p>
    <div class="li-row" id="li-row" role="group" aria-labelledby="li-compare-h" tabindex="0"></div>
  </section>
</div></section>

<div class="page-wrap">
  <section class="content-section"><h2>{{tips.h}}</h2><div class="card-grid li-tips">{{#tips.items}}<div class="tip-card"><h3>{{h}}</h3><p>{{p}}</p></div>{{/tips.items}}</div></section>

  <section class="content-section"><h2>{{spec.h}}</h2><p>{{spec.p}}</p>
    <h3>{{spec.t1}}</h3>
    <div class="table-scroll"><table class="spec"><thead><tr>{{#spec.h1}}<th scope="col">{{.}}</th>{{/spec.h1}}</tr></thead><tbody>
      {{#spec.formats}}<tr><th scope="row">{{a}}</th><td>{{b}}</td><td>{{c}}</td><td>{{d}}</td><td>{{e}}</td></tr>{{/spec.formats}}</tbody></table></div>
    <h3>{{spec.t2}}</h3>
    <div class="table-scroll"><table class="spec"><thead><tr>{{#spec.h2}}<th scope="col">{{.}}</th>{{/spec.h2}}</tr></thead><tbody>
      {{#spec.shapes}}<tr><th scope="row">{{a}}</th><td>{{b}}</td><td>{{c}}</td></tr>{{/spec.shapes}}</tbody></table></div>
    <p><strong>{{spec.cta_h}}</strong> {{spec.cta}}</p>
    <p class="fine">{{spec.note}}</p>
    <p class="fine">{{spec.checked}} {{spec.src}} <a href="https://www.linkedin.com/help/lms/answer/a426534" target="_blank" rel="noopener">{{spec.s_image}}</a>, <a href="https://www.linkedin.com/help/lms/answer/a424737" target="_blank" rel="noopener">{{spec.s_video}}</a>, <a href="https://www.linkedin.com/help/lms/answer/a427022" target="_blank" rel="noopener">{{spec.s_carousel}}</a>, <a href="https://www.linkedin.com/help/lms/answer/a493903" target="_blank" rel="noopener">{{spec.s_document}}</a>.</p>
  </section>

  <section class="content-section"><h2>{{how.h}}</h2><ol class="steps">{{#how.steps}}<li>{{.}}</li>{{/how.steps}}</ol></section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
