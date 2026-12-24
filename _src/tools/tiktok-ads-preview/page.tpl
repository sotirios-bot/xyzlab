<section class="tool-hero"><div class="container">
  {{shared_crumb}}
  <h1>{{h1}}</h1>
  <p class="tagline">{{tagline}}</p>
  <p>{{intro}}</p>
  <p class="fine">{{legal}}</p>
</div></section>

<section class="tool-section" aria-label="{{meta.name|attr}}"><div class="tool-wrap">
  <div class="client-bar" hidden></div><div class="draft-bar" hidden></div>
  <div class="mode-tabs" role="tablist" aria-label="{{meta.name|attr}}">
    <button type="button" role="tab" data-v="edit" aria-selected="true">{{core.edit}}</button>
    <button type="button" role="tab" data-v="preview" aria-selected="false" tabindex="-1">{{core.preview}}</button>
  </div>
  <div class="tool-grid">

    <div class="pane-edit">
      <h2 class="sr-only">{{core.edit}}</h2>
      <div class="actions">
        <button type="button" class="btn-alt btn-slim" id="btn-example">{{core.example}}</button>
        <button type="button" class="btn-quiet" id="btn-reset">{{core.reset}}</button>
      </div>

      <fieldset class="field"><legend>{{js.f.creative|attr}}</legend>
        <div class="seg">
          <label><input type="radio" name="tt-format" value="single" checked>{{js.f.single|attr}}</label>
          <label><input type="radio" name="tt-format" value="carousel">{{js.f.carousel|attr}}</label>
        </div>
      </fieldset>
      <div class="field" id="single-box">
        <label class="dropzone" id="tt-drop-zone"><strong>{{js.f.drop|attr}}</strong><span>{{js.f.dropSub|attr}}</span><input type="file" id="tt-creative-upload" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,image/jpeg,image/png" aria-describedby="creative-err"></label>
        <div class="filebar" id="creative-bar" hidden><span><b id="creative-name"></b><br><span id="creative-info"></span></span><button type="button" class="btn-quiet" id="creative-replace">{{core.replace}}</button><button type="button" class="btn-quiet" id="creative-remove">{{core.remove}}</button></div>
        <p class="err" id="creative-err"></p>
      </div>
      <div class="field" id="carousel-box" hidden>
        <ol class="tt-cards" id="cards" aria-label="{{js.f.carousel|attr}}"></ol>
        <label class="dropzone" id="cards-drop"><strong>{{js.f.dropCards|attr}}</strong><span>{{js.f.dropCardsSub|attr}}</span><input type="file" id="cards-upload" accept="image/jpeg,image/png" multiple aria-describedby="cards-err"></label>
        <p class="err" id="cards-err"></p>
      </div>

      <fieldset class="field"><legend>{{js.f.type|attr}}</legend>
        <div class="seg">
          <label><input type="radio" name="tt-type" value="standard" checked>{{js.f.standard|attr}}</label>
          <label><input type="radio" name="tt-type" value="spark">{{js.f.spark|attr}}</label>
        </div>
        <p class="hint" id="type-hint">{{js.f.standardHint|attr}}</p>
      </fieldset>

      <div class="field"><label for="tt-caption">{{js.f.caption|attr}}</label>
        <textarea id="tt-caption" rows="3" aria-describedby="caption-hint tt-cap-count caption-err"></textarea>
        <div class="hint-row"><span class="hint" id="caption-hint">{{js.f.captionHint|attr}}</span><span class="counter" id="tt-cap-count">0 / 100</span></div>
        <p class="err" id="caption-err"></p>
      </div>

      <div class="row-2">
        <div class="field"><label for="tt-cta-select">{{js.f.cta|attr}}</label><select id="tt-cta-select"></select></div>
        <div class="field"><label for="opt-adlang">{{js.f.adLang|attr}}</label><select id="opt-adlang" aria-describedby="adlang-hint"></select></div>
      </div>
      <p class="hint tt-tight" id="adlang-hint">{{js.f.adLangHint|attr}}</p>
      <div class="field"><label for="tt-dest-url">{{js.f.url|attr}}</label><input type="url" id="tt-dest-url" inputmode="url" placeholder="https://www.example.com" autocomplete="off" aria-describedby="url-err"><p class="err" id="url-err"></p></div>

      <div class="field"><label for="tt-account">{{js.f.name|attr}}</label><input type="text" id="tt-account" autocomplete="off" aria-describedby="name-hint tt-name-count name-err">
        <div class="hint-row"><span class="hint" id="name-hint">{{js.f.nameHint|attr}}</span><span class="counter" id="tt-name-count">0 / 20</span></div>
        <p class="err" id="name-err"></p>
      </div>
      <div class="field"><span class="lbl">{{js.f.photo|attr}} <span class="opt">({{core.optional}})</span></span>
        <div class="tt-photo"><span class="tt-photo-view" id="photo-view" aria-hidden="true"></span>
          <label class="btn-quiet tt-file">{{js.f.photoPick|attr}}<input type="file" id="tt-logo-upload" accept="image/jpeg,image/png" aria-describedby="photo-hint photo-err"></label>
          <button type="button" class="btn-quiet" id="photo-remove" aria-label="{{core.remove}}: {{js.f.photo|attr}}" hidden>{{core.remove}}</button></div>
        <p class="hint" id="photo-hint">{{js.f.photoHint|attr}}</p>
        <p class="err" id="photo-err"></p>
      </div>

      <details class="panel" id="options"><summary>{{js.f.options|attr}}</summary><div class="panel-body">
        <div class="field"><label for="tt-music">{{js.f.music|attr}}</label><input type="text" id="tt-music" autocomplete="off" aria-describedby="music-hint"><p class="hint" id="music-hint"></p></div>
        <div class="field"><label class="switch"><input type="checkbox" id="opt-engagement" aria-describedby="nums-hint"><span>{{js.f.nums|attr}}</span></label><p class="hint" id="nums-hint">{{js.f.numsHint|attr}}</p></div>
        <div class="row-2" id="nums-box" role="group" aria-label="{{js.f.numsLabel|attr}}" hidden>
          <div class="field"><label for="n-likes">{{js.f.likes|attr}}</label><input type="text" id="n-likes" inputmode="numeric" autocomplete="off"></div>
          <div class="field"><label for="n-comments">{{js.f.comments|attr}}</label><input type="text" id="n-comments" inputmode="numeric" autocomplete="off"></div>
          <div class="field"><label for="n-saves">{{js.f.saves|attr}}</label><input type="text" id="n-saves" inputmode="numeric" autocomplete="off"></div>
          <div class="field"><label for="n-shares">{{js.f.shares|attr}}</label><input type="text" id="n-shares" inputmode="numeric" autocomplete="off"></div>
        </div>
      </div></details>
    </div>

    <div class="pane-preview tall tt-preview preview-panel">
      <h2 class="sr-only">{{core.preview}}</h2>
      <div class="tt-main">
        <div class="tt-fit" id="tt-fit"><div class="tt-phone" id="tt-phone">
          <div class="tt-ad" id="tt-frame" role="group" aria-label="{{js.p.label|attr}}" lang="{{lang}}" data-type="standard" data-safe>
            <div class="tt-creative" id="tt-creative"></div>
            <div class="tt-shade"></div>
            <svg class="tt-safe" id="tt-safe" width="360" height="640" viewBox="0 0 360 640" aria-hidden="true">
              <g fill="#ff2d55" fill-opacity=".08"><rect class="tt-safe-top" width="360" height="80"/><rect class="tt-safe-bottom" y="420" width="360" height="220"/><rect class="tt-safe-left" y="80" width="40" height="340"/><rect class="tt-safe-right" x="320" y="80" width="40" height="340"/><rect class="tt-safe-icons" width="0" height="0"/></g>
              <path class="tt-safe-line" d="M40 80H320V420H40Z" fill="none" stroke="#5dffb0" stroke-width="2" stroke-dasharray="7 4"/>
            </svg>
            <span class="tt-safe-tag" id="tt-safe-tag" lang="{{lang}}">{{js.p.tag|attr}}</span>

            <div class="tt-status" aria-hidden="true"><span>9:41</span>
              <svg width="58" height="12" viewBox="0 0 58 12"><g fill="#fff"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.6" y="5" width="3" height="6" rx="1"/><rect x="9.2" y="2.8" width="3" height="8.2" rx="1"/><rect x="13.8" y=".6" width="3" height="10.4" rx="1"/></g><path d="M20.6 4.2a8 8 0 0 1 11 0M22.8 6.8a4.7 4.7 0 0 1 6.6 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="26.1" cy="9.6" r="1.3" fill="#fff"/><rect x="35.6" y="1" width="18.8" height="9.6" rx="2.8" fill="none" stroke="#fff" stroke-opacity=".6"/><rect x="37.2" y="2.6" width="13" height="6.4" rx="1.5" fill="#fff"/><path d="M56 4.2v3.2" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/></svg></div>
            <div class="tt-tabs" aria-hidden="true">
              <span class="tt-live"><svg width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2.4l4 3.8 4-3.8"/><rect x="2.4" y="6.6" width="21.2" height="14" rx="3"/><path d="M11 10.6v6l5-3z" fill="#fff"/></svg></span>
              <span data-ad="following"></span><span class="tt-on" data-ad="foryou"></span>
              <span class="tt-search"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="10.6" cy="10.6" r="6.8"/><path d="M15.8 15.8l5 5"/></svg></span>
            </div>

            <div class="tt-rail" id="tt-rail" aria-hidden="true">
              <div class="tt-who"><span class="tt-face"></span><span class="tt-follow"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M5 1.2v7.6M1.2 5h7.6"/></svg></span></div>
              <div><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M12 20.9l-1.5-1.3C5.3 15 2.4 12.3 2.4 8.9 2.4 6.1 4.5 4 7.2 4c1.8 0 3.7.9 4.8 2.5C13.1 4.9 15 4 16.8 4c2.7 0 4.8 2.1 4.8 4.9 0 3.4-2.9 6.1-8.1 10.7z"/></svg><b data-n="likes"></b></div>
              <div><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M12 3.3C6.7 3.3 2.4 6.9 2.4 11.4c0 4.5 4.2 7.9 9.1 8.1v2c0 .5.5.8.9.6 4.9-2.7 9.2-6.3 9.2-10.7 0-4.5-4.3-8.1-9.6-8.1z"/><g fill="#33363d"><circle cx="7.9" cy="11.5" r="1.25"/><circle cx="12" cy="11.5" r="1.25"/><circle cx="16.1" cy="11.5" r="1.25"/></g></svg><b data-n="comments"></b></div>
              <div><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M6.4 3.3h11.2c1 0 1.8.8 1.8 1.8v14.7c0 .9-1 1.4-1.7.9L12 16.9l-5.7 3.8c-.7.5-1.7 0-1.7-.9V5.1c0-1 .8-1.8 1.8-1.8z"/></svg><b data-n="saves"></b></div>
              <div><svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M21.6 11.2l-7.9-6.9c-.6-.5-1.5-.1-1.5.7v3.4C6.2 8.7 2.8 12.3 2.3 18.3c-.1.7.8 1 1.2.5 2.1-2.5 4.7-3.7 8.7-3.8v3.5c0 .8.9 1.2 1.5.7l7.9-6.9c.3-.3.3-.8 0-1.1z"/></svg><b data-n="shares"></b></div>
              <div class="tt-disc"><span class="tt-face"></span></div>
            </div>

            <div class="tt-info" id="tt-info">
              <div class="tt-dots" id="tt-dots" aria-hidden="true" hidden></div>
              <p class="tt-name" id="tt-name" dir="auto"></p>
              <p class="tt-cap" id="tt-cap" dir="auto"></p>
              <p><span class="tt-label" id="tt-label" data-ad="sponsored"></span></p>
              <p class="tt-music-line"><svg width="13" height="14" viewBox="0 0 13 14" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 11V2.6l7-1.4v8.2"/><ellipse cx="2.9" cy="11" rx="1.9" ry="1.7" fill="#fff"/><ellipse cx="9.9" cy="9.5" rx="1.9" ry="1.7" fill="#fff"/></svg><span class="tt-sound" id="tt-sound" dir="auto"></span></p>
              <div class="tt-cta" id="tt-cta"><span id="tt-cta-text"></span><svg width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 1.5L6.3 6l-4.5 4.5"/></svg></div>
            </div>

            <div class="tt-nav" aria-hidden="true">
              <span class="tt-on"><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M11.3 2.9 3.4 9.5c-.4.3-.6.8-.6 1.3v8.4c0 1 .8 1.8 1.8 1.8h4.6v-5.6h5.6V21h4.6c1 0 1.8-.8 1.8-1.8v-8.4c0-.5-.2-1-.6-1.3l-7.9-6.6c-.4-.3-1-.3-1.4 0z"/></svg><i data-ad="home"></i></span>
              <span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="8" r="3.6"/><path d="M2.4 19.6c.5-3.9 3-6 6.6-6s6.1 2.1 6.6 6M15.6 4.7a3.5 3.5 0 0 1 0 6.6M18 14.3c2 .9 3.2 2.7 3.6 5.3"/></svg><i data-ad="friends"></i></span>
              <span class="tt-plus"><svg width="42" height="28" viewBox="0 0 42 28"><rect x="1" y="1" width="40" height="26" rx="8" fill="#fff"/><path d="M21 8v12M15 14h12" stroke="#111" stroke-width="2.4" stroke-linecap="round"/></svg></span>
              <span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.6h14c1.1 0 2 .9 2 2v10.8c0 1.1-.9 2-2 2h-4.3L12 21.2l-2.7-2.8H5c-1.1 0-2-.9-2-2V5.6c0-1.1.9-2 2-2zM8 11h8"/></svg><i data-ad="inbox"></i></span>
              <span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="7.6" r="4"/><path d="M4.2 20.6c.6-4.1 3.5-6.3 7.8-6.3s7.2 2.2 7.8 6.3"/></svg><i data-ad="profile"></i></span>
            </div>
          </div>
        </div></div>

        <div class="tt-player" id="tt-player" role="group" aria-label="{{js.p.controls|attr}}" hidden>
          <button type="button" class="icon-btn" id="tt-play" aria-label="{{js.p.play|attr}}"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path class="tt-i-play" d="M3.5 1.8v12.4c0 .6.7 1 1.2.7l9.6-6.2c.5-.3.5-1 0-1.3L4.7 1.1c-.5-.3-1.2.1-1.2.7z"/><path class="tt-i-pause" d="M3.5 1.5h3v13h-3zM9.5 1.5h3v13h-3z"/></svg></button>
          <input type="range" id="tt-time" min="0" max="1" step="0.01" value="0" aria-label="{{js.p.time|attr}}">
          <span class="tt-clock" id="tt-clock">0:00 / 0:00</span>
          <button type="button" class="icon-btn" id="tt-mute" aria-label="{{js.p.unmute|attr}}"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 3 5 6H2v6h3l3.5 3z" fill="currentColor"/><path class="tt-i-sound" d="M11.4 6.4a3.7 3.7 0 0 1 0 5.2M13.7 4.1a7 7 0 0 1 0 9.8"/><path class="tt-i-muted" d="M11.8 6.7l4.6 4.6M16.4 6.7l-4.6 4.6"/></svg></button>
        </div>
        <div class="tt-player tt-steps" id="tt-steps" role="group" aria-label="{{js.f.carousel|attr}}" hidden>
          <button type="button" class="icon-btn" id="tt-prev" aria-label="{{js.p.prev|attr}}"><svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.5 2.5 7 8 12.5"/></svg></button>
          <span class="tt-clock" id="tt-count"></span>
          <button type="button" class="icon-btn" id="tt-next" aria-label="{{js.p.next|attr}}"><svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 1.5 7.5 7 2 12.5"/></svg></button>
        </div>
        <p class="preview-note"><span id="nums-note" hidden>{{js.p.nums|attr}}<br></span>{{js.p.note|attr}} {{js.p.legal|attr}}</p>
      </div>

      <div class="tt-side">
        <div class="field"><label class="switch"><input type="checkbox" id="opt-safe" checked aria-describedby="safe-note"><span><strong>{{js.p.safe|attr}}</strong></span></label>
          <p class="hint" id="safe-note"></p>
          <p class="hint" id="safe-ref">{{safe_ref}}</p></div>
        <div class="actions">
          <button type="button" class="btn-main" id="btn-png-dl">{{core.download}}</button>
          <button type="button" class="btn-alt" id="btn-share">{{core.share}}</button>
          <button type="button" class="btn-quiet" id="btn-copy">{{js.p.copy|attr}}</button>
        </div>
        <p class="hint">{{js.p.pngHint|attr}} {{js.p.linkHint|attr}}</p>
        <p class="hint tt-opens" id="opens" hidden><b>{{js.p.opens|attr}}</b> <span id="opens-url"></span></p>
      </div>
      <details class="panel checks edit-only" id="checks" open><summary>{{core.checks}} <span class="checks-sum"></span></summary><ul class="checks-list" id="checks-list"></ul></details>
    </div>

  </div>
</div></section>

<div class="page-wrap">
  <section class="content-section"><h2>{{tips.h}}</h2><div class="card-grid">{{#tips.items}}<div class="tip-card"><h3>{{h}}</h3><p>{{p}}</p></div>{{/tips.items}}</div></section>

  <section class="content-section"><h2>{{spec.h}}</h2>
    <div class="table-scroll" tabindex="0" role="region" aria-label="{{spec.h|attr}}"><table class="spec"><thead><tr><th scope="col">{{spec.c1}}</th><th scope="col">{{spec.c2}}</th></tr></thead><tbody>
      {{#spec.rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td></tr>{{/spec.rows}}</tbody></table></div>
    <p class="fine">{{spec.checked}} <a href="https://ads.tiktok.com/help/article/tiktok-auction-in-feed-ads?lang={{lang}}" target="_blank" rel="noopener">{{spec.s_feed}}</a>, <a href="https://ads.tiktok.com/help/article/tiktok-reservation-in-feed-ads-reach-frequency?lang={{lang}}" target="_blank" rel="noopener">{{spec.s_text}}</a>, <a href="https://ads.tiktok.com/resources/help/article/specifications-for-carousel-ads?lang={{lang}}" target="_blank" rel="noopener">{{spec.s_cards}}</a>, <a href="https://ads.tiktok.com/help/article?aid=10007090&amp;lang={{lang}}" target="_blank" rel="noopener">{{spec.s_cta}}</a>, <a href="https://ads.tiktok.com/help/article/spark-ads?lang={{lang}}" target="_blank" rel="noopener">{{spec.s_spark}}</a>.</p></section>

  <section class="content-section"><h2>{{how.h}}</h2><ol class="steps">{{#how.steps}}<li>{{.}}</li>{{/how.steps}}</ol></section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
