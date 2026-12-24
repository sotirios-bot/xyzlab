<section class="tool-hero"><div class="container">
  {{shared_crumb}}
  <h1>{{h1}}</h1>
  <p class="tagline">{{tagline}}</p>
  <p>{{intro}}</p>
</div></section>
<section class="tool-section" aria-label="{{meta.name|attr}}"><div class="tool-wrap">
<form id="qr-form" class="tool-grid qr-grid" novalidate autocomplete="off">
  <div class="qr-content">
    <fieldset class="field"><legend>{{f.type}}</legend>
      <div class="seg">
        <label><input type="radio" name="type" value="url" checked>{{f.t_url}}</label>
        <label><input type="radio" name="type" value="text">{{f.t_text}}</label>
        <label><input type="radio" name="type" value="wifi">{{f.t_wifi}}</label>
        <label><input type="radio" name="type" value="card">{{f.t_card}}</label>
        <label><input type="radio" name="type" value="email">{{f.t_email}}</label>
        <label><input type="radio" name="type" value="phone">{{f.t_phone}}</label>
        <label><input type="radio" name="type" value="sms">{{f.t_sms}}</label>
      </div>
    </fieldset>

    <div data-type="url" class="qr-fields">
      <div class="field"><label for="url">{{f.url}}</label><input type="url" id="url" name="url" inputmode="url" placeholder="https://example.com" aria-describedby="err-url"><p class="err" id="err-url"></p></div>
      <label class="switch"><input type="checkbox" name="utm" id="utm"><span><strong>{{f.utm}}</strong><br><span class="hint">{{f.utm_hint}}</span></span></label>
      <div id="utm-fields" class="qr-box" hidden>
        <div class="field"><label for="src">{{f.src}} <span class="opt">utm_source</span></label><input type="text" id="src" name="src" placeholder="{{f.src_ph|attr}}" autocapitalize="off" aria-describedby="err-src"><p class="err" id="err-src"></p></div>
        <div class="row-2">
          <div class="field"><label for="med">{{f.med}} <span class="opt">utm_medium</span></label><input type="text" id="med" name="med" value="qr" autocapitalize="off"></div>
          <div class="field"><label for="cmp">{{f.cmp}} <span class="opt">utm_campaign</span></label><input type="text" id="cmp" name="cmp" placeholder="{{f.cmp_ph|attr}}" autocapitalize="off"></div>
        </div>
        <div id="utm-result" class="field" hidden><span class="lbl">{{f.result}}</span><code id="utm-link"></code></div>
        <p class="hint">{{f.utm_note}} <a href="{{links.utm}}">{{f.utm_more}}</a></p>
      </div>
    </div>
    <div data-type="text" class="qr-fields" hidden>
      <div class="field"><label for="text">{{f.text}}</label><textarea id="text" name="text" rows="4" aria-describedby="err-text"></textarea><p class="err" id="err-text"></p></div>
    </div>
    <div data-type="wifi" class="qr-fields" hidden>
      <div class="field"><label for="ssid">{{f.ssid}}</label><input type="text" id="ssid" name="ssid" autocapitalize="off" spellcheck="false" aria-describedby="err-ssid"><p class="err" id="err-ssid"></p></div>
      <fieldset class="field"><legend>{{f.sec}}</legend><div class="seg">
        <label><input type="radio" name="sec" value="WPA" checked>WPA / WPA2 / WPA3</label><label><input type="radio" name="sec" value="WEP">WEP</label><label><input type="radio" name="sec" value="nopass">{{f.open}}</label></div></fieldset>
      <div class="field" id="pass-field"><label for="pass">{{f.pass}}</label><input type="password" id="pass" name="pass" autocomplete="off" spellcheck="false" aria-describedby="err-pass"><p class="err" id="err-pass"></p>
        <label class="switch"><input type="checkbox" id="pass-show"><span>{{f.show}}</span></label></div>
      <label class="switch"><input type="checkbox" name="hid"><span>{{f.hid}}</span></label>
    </div>
    <div data-type="card" class="qr-fields" hidden>
      <div class="row-2"><div class="field"><label for="first">{{f.first}}</label><input type="text" id="first" name="first" aria-describedby="err-first"><p class="err" id="err-first"></p></div>
        <div class="field"><label for="last">{{f.last}}</label><input type="text" id="last" name="last"></div></div>
      <div class="row-2"><div class="field"><label for="org">{{f.org}}</label><input type="text" id="org" name="org"></div>
        <div class="field"><label for="title">{{f.job}}</label><input type="text" id="title" name="title"></div></div>
      <div class="row-2"><div class="field"><label for="vtel">{{f.tel}}</label><input type="tel" id="vtel" name="vtel"></div>
        <div class="field"><label for="vmail">{{f.mail}}</label><input type="email" id="vmail" name="vmail"></div></div>
      <div class="field"><label for="web">{{f.web}}</label><input type="url" id="web" name="web" aria-describedby="err-web"><p class="err" id="err-web"></p></div>
    </div>
    <div data-type="email" class="qr-fields" hidden>
      <div class="field"><label for="to">{{f.to}}</label><input type="email" id="to" name="to" aria-describedby="err-to"><p class="err" id="err-to"></p></div>
      <div class="field"><label for="subj">{{f.subj}} <span class="opt">({{core.optional}})</span></label><input type="text" id="subj" name="subj"></div>
      <div class="field"><label for="body">{{f.body}} <span class="opt">({{core.optional}})</span></label><textarea id="body" name="body" rows="3" aria-describedby="err-body"></textarea><p class="err" id="err-body"></p></div>
    </div>
    <div data-type="phone" class="qr-fields" hidden>
      <div class="field"><label for="tel">{{f.tel}}</label><input type="tel" id="tel" name="tel" placeholder="+49 30 123456" aria-describedby="err-tel"><p class="err" id="err-tel"></p></div>
    </div>
    <div data-type="sms" class="qr-fields" hidden>
      <div class="field"><label for="smsto">{{f.tel}}</label><input type="tel" id="smsto" name="smsto" placeholder="+49 30 123456" aria-describedby="err-smsto"><p class="err" id="err-smsto"></p></div>
      <div class="field"><label for="sms">{{f.body}}</label><textarea id="sms" name="sms" rows="3" aria-describedby="err-sms"></textarea><p class="err" id="err-sms"></p></div>
    </div>
    <p class="err" id="err-main"></p>
    <p class="hint qr-private">{{f.private}}</p>
  </div>

  <div class="qr-preview">
    <div id="qr-stage" class="qr-stage"><p class="qr-empty">{{js.empty}}</p></div>
    <p id="qr-scan" class="qr-scan" hidden></p>
    <ul id="qr-notes" class="qr-notes"></ul>
    <div id="qr-ready" class="qr-ready" hidden>
      <fieldset class="field"><legend>{{f.size}}</legend><div class="seg">
        <label><input type="radio" name="size" value="512">512 px</label><label><input type="radio" name="size" value="1024" checked>1024 px</label><label><input type="radio" name="size" value="2048">2048 px</label></div></fieldset>
      <div class="actions">
        <button type="button" class="btn-main" id="qr-png">{{f.png}}</button>
        <button type="button" class="btn-alt" id="qr-svg">{{f.svg}}</button>
        <button type="button" class="btn-alt" id="qr-copy" hidden>{{f.copy}}</button>
        <button type="button" class="btn-alt" id="qr-share">{{core.share}}</button>
      </div>
      <p class="preview-note">{{f.test}}</p>
    </div>
  </div>

  <div class="qr-options">
    <details class="panel"><summary>{{f.design}}</summary><div class="panel-body">
      <div class="row-2">
        <div class="field"><label for="fg">{{f.fg}}</label><span class="qr-colour"><input type="color" id="fg" name="fg" value="#0d1b2a"><code id="fg-hex">#0d1b2a</code></span></div>
        <div class="field"><label for="bg">{{f.bg}}</label><span class="qr-colour"><input type="color" id="bg" name="bg" value="#ffffff"><code id="bg-hex">#ffffff</code></span></div>
      </div>
      <div class="field"><span class="lbl">{{f.logo}} <span class="opt">({{core.optional}})</span></span>
        <label class="dropzone" id="logo-drop"><strong>{{f.logo_add}}</strong><span>PNG, JPG, WebP, {{f.max}}</span><input type="file" id="logo-file" accept="image/png,image/jpeg,image/webp" aria-describedby="err-logo"></label>
        <div class="filebar" id="logo-bar" hidden><b id="logo-name"></b><button type="button" class="btn-quiet" id="logo-remove">{{core.remove}}</button></div>
        <p class="err" id="err-logo"></p></div>
      <label class="switch"><input type="checkbox" name="frame" id="frame"><span>{{f.frame}}</span></label>
      <div class="field" id="frame-field" hidden><label for="ftext">{{f.ftext}}</label><input type="text" id="ftext" name="ftext"></div>
      <div><button type="button" class="btn-quiet" id="design-reset">{{f.design_reset}}</button></div>
    </div></details>
    <details class="panel"><summary>{{f.print}}</summary><div class="panel-body">
      <div class="row-2"><div class="field"><label for="dist">{{f.dist}}</label><input type="number" id="dist" min="1" step="any" value="50" inputmode="decimal"></div>
        <div class="field"><label for="dist-unit">{{f.unit}}</label><select id="dist-unit"><option value="cm">{{f.cm}}</option><option value="m">{{f.m}}</option></select></div></div>
      <p class="qr-dist" id="dist-out" role="status"></p>
      <p class="hint">{{f.dist_note}}</p>
    </div></details>
  </div>
</form>
</div></section>

<div class="page-wrap">
  <section class="content-section"><h2>{{how.h}}</h2><ol class="steps">{{#how.steps}}<li>{{.}}</li>{{/how.steps}}</ol></section>

  <section class="content-section"><h2>{{track.h}}</h2><p>{{track.p1}}</p>
    <div class="table-scroll"><table class="spec"><thead><tr><th scope="col">{{track.c1}}</th><th scope="col">{{track.c2}}</th><th scope="col">{{track.c3}}</th></tr></thead><tbody>
      {{#track.rows}}<tr><th scope="row">{{a}}</th><td><code>{{b}}</code></td><td>{{c}}</td></tr>{{/track.rows}}</tbody></table></div>
    <p>{{track.result}}<br><code>{{track.url}}</code></p>
    <p>{{track.p2}}</p><p>{{track.p3}}</p><p>{{track.p4}} <a href="{{links.utm}}">{{track.link}}</a></p></section>

  <section class="content-section"><h2>{{uses.h}}</h2><p>{{uses.p}}</p>
    <div class="table-scroll"><table class="spec"><thead><tr><th scope="col">{{uses.c1}}</th><th scope="col">{{uses.c2}}</th><th scope="col">{{uses.c3}}</th></tr></thead><tbody>
      {{#uses.rows}}<tr><th scope="row">{{a}}</th><td><code>{{b}}</code></td><td>{{c}}</td></tr>{{/uses.rows}}</tbody></table></div></section>

  <section class="content-section"><h2>{{static.h}}</h2><p>{{static.p1}}</p><p>{{static.p2}}</p>
    <div class="card-grid"><div class="tip-card"><h3>{{static.a_h}}</h3><p>{{static.a}}</p></div><div class="tip-card"><h3>{{static.b_h}}</h3><p>{{static.b}}</p></div><div class="tip-card"><h3>{{static.c_h}}</h3><p>{{static.c}}</p></div></div></section>

  <section class="content-section"><h2>{{versus.h}}</h2><p>{{versus.p}}</p>
    <div class="table-scroll"><table class="spec"><thead><tr><th scope="col">{{versus.c1}}</th><th scope="col">XYZ Lab</th><th scope="col">QRFY</th></tr></thead><tbody>
      {{#versus.rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td><td>{{c}}</td></tr>{{/versus.rows}}</tbody></table></div><p>{{versus.end}}</p></section>

  <section class="content-section"><h2>{{print.h}}</h2>
    <div class="table-scroll"><table class="spec"><tbody>{{#print.rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td></tr>{{/print.rows}}</tbody></table></div></section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
