<section class="tool-hero"><div class="container">
  {{shared_crumb}}
  <div class="hero-grid"><div>
    <h1>{{h1}}</h1>
    <p class="tagline">{{tagline}}</p>
    <p>{{intro}}</p>
    <p class="easy"><span class="icon-tile">{{easy_icon}}</span><span><strong>{{product.easy_a}}</strong> {{product.easy_b}}</span></p>
    <p class="price"><b>${{shop.price}} USD</b> <span>{{product.offer}}</span></p>
    <div class="btn-row"><a class="btn btn-primary" href="{{shop.link|attr}}" data-buy="{{cfg.version|attr}}">{{product.buy}}</a><a class="btn btn-outline" href="#in-excel">{{product.see}}</a></div>
    {{#promise}}<ul class="ticks">{{#items}}<li>{{.}}</li>{{/items}}</ul>{{/promise}}
    <p class="fine">{{runs_on}}</p>
    <p class="fine">{{product.version}} {{cfg.version}} <a class="chip chip-warn" href="#beta">Beta</a></p>
    <div class="phone-note"><p><strong>{{product.phone}}</strong> {{product.phone_link}}</p><div class="actions"><a class="btn-quiet" href="{{mail|attr}}">{{product.mail_link}}</a><button type="button" class="btn-quiet" data-copy="{{page|attr}}">{{product.copy_link}}</button></div></div>
  </div>
  {{#app_picture}}<figure class="shot">{{app_picture}}<figcaption><span class="chip chip-tip">{{product.example}}</span></figcaption></figure>{{/app_picture}}</div>
</div></section>

<div class="page-wrap">
  <section class="content-section"><h2>{{product.how_h}}</h2><ol class="steps">{{#how.steps}}<li>{{.}}</li>{{/how.steps}}</ol>
    {{#how.note}}<p class="after-steps">{{how.note}}</p>{{/how.note}}{{#how.tip}}<p class="callout"><span class="icon-tile">{{tip_icon}}</span><span><strong>{{a}}</strong> {{b}}</span></p>{{/how.tip}}
    <div class="card-grid facts">{{#how.facts}}<div class="tip-card"><h3>{{a}}</h3><p>{{b}}</p></div>{{/how.facts}}</div></section>

  {{#sheets}}<section class="content-section" id="{{id}}">{{#app}}<div class="beside"><div>{{/app}}<h2>{{h}}</h2><p>{{p}}</p>{{#app}}</div>
    <figure class="shot">{{app}}<figcaption><span class="chip chip-tip">{{product.example}}</span></figcaption></figure></div>{{/app}}
    {{#shots}}<figure class="shot"><div class="shot-scroll" role="region" aria-label="{{label|attr}}">{{img}}</div><figcaption><span class="chip chip-tip">{{product.example}}</span> {{name}} <span class="swipe">{{product.swipe}}</span></figcaption>{{#example}}<a class="btn btn-outline btn-sm" href="{{example|attr}}" download>{{product.report}}</a>{{/example}}</figure>
    {{/shots}}<p>{{t}}</p>
    <div class="table-scroll"><table class="spec fit"><thead><tr><th scope="col">{{c1}}</th><th scope="col">{{c2}}</th></tr></thead><tbody>
      {{#rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td></tr>{{/rows}}</tbody></table></div>
    {{#end}}<p>{{end}}</p>{{/end}}</section>

  {{/sheets}}
  <section class="content-section" id="set-up"><h2>{{product.setup_h}}</h2><p>{{product.setup_p}}</p>
    <div class="card-grid">{{#files}}<div class="tip-card"><h3>{{a}}</h3><p>{{b}}</p><p><code>{{name}}</code></p></div>{{/files}}</div>
    <ul class="plain file-notes"><li>{{product.mac_note}}</li>{{#setup.needs}}<li>{{setup.needs}}</li>{{/setup.needs}}<li>{{product.licences}}</li></ul>
    <div class="two">
      <div class="tip-card"><h3>{{product.win_h}}</h3><ol class="steps">{{#product.win}}<li>{{.}}</li>{{/product.win}}</ol></div>
      <div class="tip-card"><h3>{{product.mac_h}}</h3><ol class="steps">{{#product.mac}}<li>{{.}}</li>{{/product.mac}}{{#setup.mac_step}}<li>{{setup.mac_step}}</li>{{/setup.mac_step}}</ol>{{#setup.mac_note}}<p class="fine">{{setup.mac_note}}</p>{{/setup.mac_note}}</div></div>
    <p>{{product.why}}</p>
    <p class="beta-note" id="beta"><span class="chip chip-warn">Beta</span> <span>{{setup.beta}}</span></p></section>

  <section class="content-section"><h2>{{product.uses_h}}</h2><div class="card-grid">{{#uses.rows}}<div class="tip-card"><h3>{{a}}</h3><p>{{b}}</p></div>{{/uses.rows}}</div>
    <p class="uses-end">{{uses.end}}</p></section>

  <section class="content-section"><h2>{{product.limits_h}}</h2><div class="two">
    <div class="tip-card"><h3>{{product.limits_a}}</h3><ul class="ticks">{{#product.privacy}}<li>{{.}}</li>{{/product.privacy}}{{#limits.a}}<li>{{.}}</li>{{/limits.a}}</ul></div>
    <div class="tip-card"><h3>{{product.limits_b}}</h3><ul class="plain">{{#limits.b}}<li>{{.}}</li>{{/limits.b}}</ul></div></div>
    {{#limits.note}}<p class="fine">{{limits.note}}</p>{{/limits.note}}</section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
