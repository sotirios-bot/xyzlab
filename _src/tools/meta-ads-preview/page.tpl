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
  <div class="tool-grid">

    <div class="pane-edit">
      <div class="actions">
        <button type="button" class="btn-alt btn-slim" id="btn-example">{{core.example}}</button>
        <button type="button" class="btn-quiet" id="btn-reset">{{core.reset}}</button>
      </div>

      <section class="mt-block" aria-labelledby="h-creative">
        <h2 class="pane-h" id="h-creative">{{h_creative}}</h2>
        <fieldset class="seg" id="format"><legend class="sr-only">{{format}}</legend>
          <label><input type="radio" name="type" value="image" data-k="type" checked>{{fmt_image}}</label>
          <label><input type="radio" name="type" value="video" data-k="type">{{fmt_video}}</label>
          <label><input type="radio" name="type" value="carousel" data-k="type">{{fmt_carousel}}</label>
        </fieldset>

        <div class="mt-slot" id="slot-image">
          <div class="dropzone"><strong>{{drop_image}}</strong><span>{{drop_image_hint}}</span>
            <input type="file" id="meta-img-upload" accept="image/jpeg,image/png,image/webp" aria-label="{{drop_image|attr}}"></div>
          <div class="filebar" hidden></div><p class="err" role="status"></p>
        </div>
        <div class="mt-slot" id="slot-video" hidden>
          <div class="dropzone"><strong>{{drop_video}}</strong><span>{{drop_video_hint}}</span>
            <input type="file" id="video-upload" accept="video/mp4,video/quicktime,video/webm,.mov" aria-label="{{drop_video|attr}}"></div>
          <div class="filebar" hidden></div><p class="err" role="status"></p>
        </div>
        <div id="slot-carousel" hidden>
          <p class="hint">{{cards_hint}}</p>
          <ul class="mt-cards" id="cards"></ul>
          <button type="button" class="btn-add" id="btn-add-card">+ {{add_card}}</button>
        </div>
        <p class="hint" id="size-hint"></p>
        <p class="hint mt-private"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>{{privacy}}</p>

        <details class="panel" id="tall-panel">
          <summary>{{tall_h}} <span class="opt">({{core.optional}})</span></summary>
          <div class="panel-body">
            <p class="hint">{{tall_hint}}</p>
            <div class="mt-slot" id="slot-imageTall">
              <div class="dropzone"><strong>{{drop_image}}</strong><span>1440 × 2560 px</span>
                <input type="file" id="tall-img-upload" accept="image/jpeg,image/png,image/webp" aria-label="{{tall_h|attr}}: {{drop_image|attr}}"></div>
              <div class="filebar" hidden></div><p class="err" role="status"></p>
            </div>
            <div class="mt-slot" id="slot-videoTall" hidden>
              <div class="dropzone"><strong>{{drop_video}}</strong><span>1440 × 2560 px</span>
                <input type="file" id="tall-video-upload" accept="video/mp4,video/quicktime,video/webm,.mov" aria-label="{{tall_h|attr}}: {{drop_video|attr}}"></div>
              <div class="filebar" hidden></div><p class="err" role="status"></p>
            </div>
          </div>
        </details>
      </section>

      <section class="mt-block" aria-labelledby="h-copy">
        <h2 class="pane-h" id="h-copy">{{h_copy}}</h2>
        <div class="mt-vars" id="vars-texts">
          <div class="field" id="pt-group-1">
            <div class="mt-top"><label for="pt-1">{{f_text}} <span class="num" hidden>1</span></label><button type="button" class="mt-x" data-del="texts.1" aria-label="{{core.remove|attr}}: {{f_text|attr}} 1" hidden>{{core.remove}}</button></div>
            <textarea id="pt-1" data-k="texts.1" rows="3" aria-describedby="pt-hint-1 pt-count-1"></textarea>
            <div class="hint-row"><span class="hint" id="pt-hint-1"></span><span class="counter" id="pt-count-1"></span></div>
          </div>{{#cfg.more}}
          <div class="field" id="pt-group-{{.}}" hidden>
            <div class="mt-top"><label for="pt-{{.}}">{{f_text}} <span class="num">{{.}}</span></label><button type="button" class="mt-x" data-del="texts.{{.}}" aria-label="{{core.remove|attr}}: {{f_text|attr}} {{.}}">{{core.remove}}</button></div>
            <textarea id="pt-{{.}}" data-k="texts.{{.}}" rows="3" aria-describedby="pt-hint-{{.}} pt-count-{{.}}"></textarea>
            <div class="hint-row"><span class="hint" id="pt-hint-{{.}}"></span><span class="counter" id="pt-count-{{.}}"></span></div>
          </div>{{/cfg.more}}
          <button type="button" class="mt-add" id="add-texts" data-add="texts">+ {{add_var}}<span class="sr-only">: {{f_text}}</span></button>
        </div>
        <p class="hint" id="car-copy" hidden>{{car_copy}}</p>
        <div class="mt-vars" id="vars-heads">
          <div class="field" id="hl-group-1">
            <div class="mt-top"><label for="hl-1">{{f_head}} <span class="num" hidden>1</span></label><button type="button" class="mt-x" data-del="heads.1" aria-label="{{core.remove|attr}}: {{f_head|attr}} 1" hidden>{{core.remove}}</button></div>
            <input type="text" id="hl-1" data-k="heads.1" autocomplete="off" aria-describedby="hl-hint-1 hl-count-1">
            <div class="hint-row"><span class="hint" id="hl-hint-1"></span><span class="counter" id="hl-count-1"></span></div>
          </div>{{#cfg.more}}
          <div class="field" id="hl-group-{{.}}" hidden>
            <div class="mt-top"><label for="hl-{{.}}">{{f_head}} <span class="num">{{.}}</span></label><button type="button" class="mt-x" data-del="heads.{{.}}" aria-label="{{core.remove|attr}}: {{f_head|attr}} {{.}}">{{core.remove}}</button></div>
            <input type="text" id="hl-{{.}}" data-k="heads.{{.}}" autocomplete="off" aria-describedby="hl-hint-{{.}} hl-count-{{.}}">
            <div class="hint-row"><span class="hint" id="hl-hint-{{.}}"></span><span class="counter" id="hl-count-{{.}}"></span></div>
          </div>{{/cfg.more}}
          <button type="button" class="mt-add" id="add-heads" data-add="heads">+ {{add_var}}<span class="sr-only">: {{f_head}}</span></button>
        </div>
        <div class="mt-vars" id="vars-descs">
          <div class="field" id="desc-group-1">
            <div class="mt-top"><label for="desc-1">{{f_desc}} <span class="num" hidden>1</span></label><button type="button" class="mt-x" data-del="descs.1" aria-label="{{core.remove|attr}}: {{f_desc|attr}} 1" hidden>{{core.remove}}</button></div>
            <input type="text" id="desc-1" data-k="descs.1" autocomplete="off" aria-describedby="desc-hint-1 desc-count-1">
            <div class="hint-row"><span class="hint" id="desc-hint-1"></span><span class="counter" id="desc-count-1"></span></div>
          </div>{{#cfg.more}}
          <div class="field" id="desc-group-{{.}}" hidden>
            <div class="mt-top"><label for="desc-{{.}}">{{f_desc}} <span class="num">{{.}}</span></label><button type="button" class="mt-x" data-del="descs.{{.}}" aria-label="{{core.remove|attr}}: {{f_desc|attr}} {{.}}">{{core.remove}}</button></div>
            <input type="text" id="desc-{{.}}" data-k="descs.{{.}}" autocomplete="off" aria-describedby="desc-hint-{{.}} desc-count-{{.}}">
            <div class="hint-row"><span class="hint" id="desc-hint-{{.}}"></span><span class="counter" id="desc-count-{{.}}"></span></div>
          </div>{{/cfg.more}}
          <button type="button" class="mt-add" id="add-descs" data-add="descs">+ {{add_var}}<span class="sr-only">: {{f_desc}}</span></button>
        </div>
        <div class="row-2">
          <div class="field"><label for="cta-select">{{f_cta}}</label><select id="cta-select" data-k="cta"></select></div>
          <div class="field"><label for="opt-adlang">{{ad_lang}}</label><select id="opt-adlang" data-k="lang" aria-describedby="adlang-hint"></select></div>
        </div>
        <p class="hint" id="adlang-hint">{{ad_lang_hint}}</p>
      </section>

      <section class="mt-block" aria-labelledby="h-link">
        <h2 class="pane-h" id="h-link">{{h_link}}</h2>
        <div class="field"><label for="dest-url">{{f_url}}</label>
          <input type="url" id="dest-url" data-k="url" autocomplete="off" placeholder="https://www.example.com/shop" aria-describedby="url-hint url-err">
          <p class="err" id="url-err"></p><p class="hint" id="url-hint">{{url_hint}}</p></div>
        <div class="field"><label for="display-link">{{f_dlink}} <span class="opt">({{core.optional}})</span></label>
          <input type="text" id="display-link" data-k="dlink" autocomplete="off" placeholder="example.com/sale" aria-describedby="dlink-hint">
          <p class="hint" id="dlink-hint">{{dlink_hint}}</p></div>
      </section>

      <section class="mt-block" aria-labelledby="h-brand">
        <h2 class="pane-h" id="h-brand">{{h_brand}}</h2>
        <div class="row-2">
          <div class="field"><label for="brand-name">{{f_brand}}</label><input type="text" id="brand-name" data-k="brand" autocomplete="off"></div>
          <div class="field"><label for="ig-username-input">{{f_ig}} <span class="opt">({{core.optional}})</span></label><input type="text" id="ig-username-input" data-k="ig" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="ig-hint"></div>
        </div>
        <p class="hint" id="ig-hint">{{ig_hint}}</p>
        <div class="mt-slot mt-logo" id="slot-logo">
          <div class="dropzone"><strong>{{drop_logo}}</strong><span>{{drop_logo_hint}}</span>
            <input type="file" id="meta-logo-upload" accept="image/jpeg,image/png,image/webp" aria-label="{{drop_logo|attr}}"></div>
          <div class="filebar" hidden></div><p class="err" role="status"></p>
        </div>
      </section>

      <details class="panel" id="options">
        <summary>{{h_opts}}</summary>
        <div class="panel-body">
          <label class="switch"><input type="checkbox" id="opt-engagement" data-k="nums"><span>{{opt_nums}}<br><span class="hint">{{opt_nums_hint}}</span></span></label>
          <label class="switch"><input type="checkbox" id="opt-domain" data-k="domain" checked><span>{{opt_domain}}<br><span class="hint">{{opt_domain_hint}}</span></span></label>
        </div>
      </details>
    </div>

    <div class="pane-preview tall">
      <h2 class="sr-only">{{core.preview}}</h2>
      <div class="mt-tabs">
        <div class="seg" id="tabs-platform" role="tablist" aria-label="{{platform|attr}}">
          <button type="button" role="tab" id="tab-fb" data-v="fb" aria-selected="true" aria-controls="stage">Facebook</button>
          <button type="button" role="tab" id="tab-ig" data-v="ig" aria-selected="false" aria-controls="stage" tabindex="-1">Instagram</button>
          <button type="button" role="tab" id="tab-all" data-v="all" aria-selected="false" aria-controls="stage" tabindex="-1">{{all}}</button>
        </div>
        <div class="seg mt-mini" id="tabs-fb" role="tablist" aria-label="{{fb_places|attr}}">
          <button type="button" role="tab" id="tab-fb-feed" data-v="fb-feed" aria-selected="true" aria-controls="stage">{{p_feed}}</button>
          <button type="button" role="tab" id="tab-fb-stories" data-v="fb-stories" aria-selected="false" aria-controls="stage" tabindex="-1">Stories</button>
          <button type="button" role="tab" id="tab-fb-reels" data-v="fb-reels" aria-selected="false" aria-controls="stage" tabindex="-1">Reels</button>
          <button type="button" role="tab" id="tab-fb-right" data-v="fb-right" aria-selected="false" aria-controls="stage" tabindex="-1">{{p_right}}</button>
        </div>
        <div class="seg mt-mini" id="tabs-ig" role="tablist" aria-label="{{ig_places|attr}}" hidden>
          <button type="button" role="tab" id="tab-ig-feed" data-v="ig-feed" aria-selected="true" aria-controls="stage">{{p_feed}}</button>
          <button type="button" role="tab" id="tab-ig-stories" data-v="ig-stories" aria-selected="false" aria-controls="stage" tabindex="-1">Stories</button>
          <button type="button" role="tab" id="tab-ig-reels" data-v="ig-reels" aria-selected="false" aria-controls="stage" tabindex="-1">Reels</button>
        </div>
      </div>
      <div class="mt-mix" id="mix" hidden>
        <span id="mix-label"></span>
        <span class="mt-mix-b">
          <button type="button" class="mt-btn" id="mix-prev">‹ {{prev}}</button>
          <button type="button" class="mt-btn" id="mix-next">{{next}} ›</button>
          <button type="button" class="mt-btn" id="mix-shuffle">{{shuffle}}</button>
        </span>
      </div>
      <div class="mt-stage" id="stage" role="tabpanel" aria-labelledby="tab-fb-feed"></div>
      <input type="file" id="stage-upload" hidden accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,.mov">
      <div class="mt-video" id="video-bar" hidden>
        <button type="button" class="mt-btn" id="v-play"></button>
        <button type="button" class="mt-btn" id="v-mute"></button>
        <span class="hint" id="v-time"></span>
      </div>
      <div><p class="hint" id="hidden-note"></p><p class="preview-note">{{note}}</p></div>
      <div class="mt-tools edit-only" id="tools">
        <fieldset class="seg mt-mini" id="opt-ratio"><legend class="sr-only">{{shape}}</legend>
          <label><input type="radio" name="ratio" value="4:5" data-k="ratio" checked>4:5</label>
          <label><input type="radio" name="ratio" value="1:1" data-k="ratio">1:1</label>
          <label><input type="radio" name="ratio" value="1.91:1" data-k="ratio">{{r191}}</label>
        </fieldset>
        <fieldset class="seg mt-mini" id="opt-fit"><legend class="sr-only">{{cropfit}}</legend>
          <label><input type="radio" name="fit" value="crop" checked>{{crop}}</label>
          <label><input type="radio" name="fit" value="fit">{{fit}}</label>
        </fieldset>
        <label class="mt-pos" id="row-pos"><span>{{pos}}</span><input type="range" id="opt-pos" min="0" max="100" value="50"></label>
        <label class="switch" id="row-safe"><input type="checkbox" id="opt-safe" data-k="safe" checked><span>{{safe}}</span></label>
        <label class="switch" id="row-disc"><input type="checkbox" id="opt-disc" data-k="disc"><span>{{disc}}</span></label>
        <label class="switch"><input type="checkbox" id="opt-dark" data-k="dark"><span>{{dark}}</span></label>
      </div>
      <p class="hint edit-only" id="png-safe" hidden>{{png_safe}}</p>
      <details class="panel checks edit-only" id="checks" open><summary>{{core.checks}} <span class="checks-sum"></span></summary><ul class="checks-list"></ul></details>
      <details class="panel edit-only" id="exports"><summary>{{export_h}}</summary><div class="panel-body"><div class="actions">
        <button type="button" class="btn-quiet" id="btn-png-all">{{export_all}}</button>
        <button type="button" class="btn-quiet" id="btn-txt">{{export_txt}}</button>
        <button type="button" class="btn-quiet" id="btn-csv">{{export_csv}}</button>
      </div></div></details>
      <div class="mt-bar">
        <div class="actions">
          <button type="button" class="btn-main" id="btn-png-dl">{{core.download}}</button>
          <button type="button" class="btn-alt" id="btn-share">{{core.share}}</button>
        </div>
      </div>
    </div>
  </div>

  <dialog class="mt-dialog" id="share-dialog" aria-labelledby="share-h">
    <h2 id="share-h">{{share_h}}</h2>
    <p>{{share_text}}</p>
    <div class="field"><label for="share-link">{{share_label}}</label><input type="text" id="share-link" readonly></div>
    <p class="hint" id="share-status" role="status"></p>
    <div class="actions">
      <button type="button" class="btn-main" id="share-copy" autofocus>{{share_copy}}</button>
      <button type="button" class="btn-alt" id="share-png">{{share_png}}</button>
      <button type="button" class="btn-quiet" id="share-close">{{share_close}}</button>
    </div>
  </dialog>
</div></section>

<div class="page-wrap">
  <section class="content-section" aria-labelledby="tips-h">
    <h2 id="tips-h">{{tips_h}}</h2>
    <div class="card-grid">{{#tips}}
      <div class="tip-card"><h3>{{h}}</h3><p>{{p}}</p></div>{{/tips}}
    </div>
  </section>

  <section class="content-section" aria-labelledby="spec-h">
    <h2 id="spec-h">{{spec_h}}</h2>
    <p>{{spec_p}}</p>
    <div class="table-scroll"><table class="spec">
      <caption>{{spec_cap}}</caption>
      <thead><tr><th scope="col">{{th_place}}</th><th scope="col">{{th_shape}}</th><th scope="col">{{th_size}}</th><th scope="col">{{f_text}}</th><th scope="col">{{f_head}}</th><th scope="col">{{th_source}}</th></tr></thead>
      <tbody>
        <tr><th scope="row">{{place_fb_feed}}</th><td>{{shape_fb}}</td><td>1440 × 1800</td><td>50–150</td><td>27</td><td><a href="https://www.facebook.com/business/ads-guide/update/image/facebook-feed/outcome-sales/pixel" target="_blank" rel="noopener">{{src_meta}}</a></td></tr>
        <tr><th scope="row">{{place_ig_feed}}</th><td>{{shape_ig}}</td><td>1440 × 1800</td><td>125</td><td>40</td><td><a href="https://www.facebook.com/business/ads-guide/update/image/instagram-feed" target="_blank" rel="noopener">{{src_meta}}</a></td></tr>
        <tr><th scope="row">{{js.place.ig-stories}}</th><td>9:16</td><td>1440 × 2560</td><td>125</td><td>{{unused}}</td><td><a href="https://www.facebook.com/business/ads-guide/update/image/instagram-story" target="_blank" rel="noopener">{{src_meta}}</a></td></tr>
        <tr><th scope="row">{{js.place.ig-reels}}</th><td>9:16</td><td>1440 × 2560</td><td>44</td><td>{{unused}}</td><td><a href="https://www.facebook.com/business/ads-guide/update/image/instagram-reels" target="_blank" rel="noopener">{{src_meta}}</a></td></tr>
        <tr><th scope="row">{{js.place.fb-stories}}</th><td>9:16</td><td>1440 × 2560</td><td>125</td><td>40</td><td>{{src_third}}</td></tr>
        <tr><th scope="row">{{js.place.fb-reels}}</th><td>9:16</td><td>1440 × 2560</td><td>40</td><td>55</td><td>{{src_third}}</td></tr>
        <tr><th scope="row">{{place_fb_right}}</th><td>{{shape_right}}</td><td>1080 × 1080 {{ormore}}</td><td>{{noguide}}</td><td>40</td><td>{{src_third}}</td></tr>
        <tr><th scope="row">{{place_car}}</th><td>1:1</td><td>1080 × 1080 {{ormore}}</td><td>80</td><td>{{car_head}}</td><td><a href="https://www.facebook.com/business/ads-guide/update/carousel/facebook-feed" target="_blank" rel="noopener">{{src_meta}}</a></td></tr>
      </tbody>
    </table></div>
    <p>{{spec_files}}</p>
    <p class="fine">{{spec_checked}} {{spec_third}}</p>
  </section>

  <section class="content-section" aria-labelledby="how-h">
    <h2 id="how-h">{{how_h}}</h2>
    <ol class="steps">{{#steps}}
      <li>{{.}}</li>{{/steps}}
    </ol>
  </section>

  <section class="content-section" aria-labelledby="safe-h">
    <h2 id="safe-h">{{safe_h}}</h2>
    <div class="mt-safe-row">
      <div>
        <p>{{safe_p}}</p>
        <ul class="plain">{{#safe_list}}
          <li>{{.}}</li>{{/safe_list}}
        </ul>
        <p>{{safe_disc}}</p>
      </div>
      <svg class="mt-diagram" viewBox="0 0 270 480" role="img" aria-labelledby="safe-svg-t">
        <title id="safe-svg-t">{{safe_svg}}</title>
        <rect width="270" height="480" rx="16" fill="#e8f4f2"/>
        <path d="M0 67.2V16A16 16 0 0 1 16 0h238a16 16 0 0 1 16 16v51.2z" fill="#f6c3b8"/>
        <path d="M0 312h270v152a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16z" fill="#f6c3b8"/>
        <rect y="67.2" width="16.2" height="244.8" fill="#f6c3b8"/><rect x="253.8" y="67.2" width="16.2" height="244.8" fill="#f6c3b8"/>
        <rect x="16.2" y="67.2" width="237.6" height="244.8" fill="none" stroke="#07857a" stroke-width="2" stroke-dasharray="7 5"/>
        <g font-family="Inter,system-ui,sans-serif" text-anchor="middle" fill="#0d1b2a">
          <text x="135" y="40" font-size="17" font-weight="700">14% · 358 px</text>
          <text x="135" y="402" font-size="17" font-weight="700">35% · 896 px</text>
          <text x="135" y="184" font-size="18" font-weight="700" fill="#066b62">{{safe_zone}}</text>
          <text x="135" y="210" font-size="14">1440 × 2560 px</text>
          <text transform="translate(38 190) rotate(-90)" font-size="14" font-weight="700">6% · 86 px</text>
          <text transform="translate(241 190) rotate(-90)" font-size="14" font-weight="700">6% · 86 px</text>
        </g>
      </svg>
    </div>
  </section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
