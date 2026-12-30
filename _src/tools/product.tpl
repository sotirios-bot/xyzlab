<section class="tool-hero"><div class="container">
  {{shared_crumb}}
  <h1>{{h1}}</h1>
  <p class="tagline">{{tagline}}</p>
  <p>{{intro}}</p>
  <p class="price"><b>${{shop.price}} USD</b> <span>{{offer}}</span></p>
  <div class="btn-row"><a class="btn btn-primary" href="{{shop.link|attr}}" data-buy="{{cfg.version|attr}}">{{buy}}</a><a class="btn btn-outline" href="#in-excel">{{see}}</a></div>
  <p class="fine">{{runs_on}}</p>
  <p class="fine phone-note">{{phone}}</p>
</div></section>
<section class="tool-section" aria-label="{{picture_label|attr}}"><div class="tool-wrap">
  <figure class="shot"><div role="img" aria-label="{{picture_alt|attr}}">{{picture}}</div><figcaption>{{picture_note}}</figcaption></figure>
</div></section>

<div class="page-wrap">
  <section class="content-section" id="set-up"><h2>{{setup.h}}</h2><p>{{setup.p}}</p>
    {{#setup.files}}<div class="card-grid">{{#items}}<div class="tip-card file-card"><h3>{{a}}</h3>{{#beta}}<span class="chip chip-warn">Beta</span>{{/beta}}<p>{{b}}</p></div>{{/items}}</div>
    <p class="file-note">{{note}}</p>
    <div class="starts">{{#starts}}<details class="panel"><summary>{{h}}</summary><div class="panel-body"><ol class="steps">{{#steps}}<li>{{.}}</li>{{/steps}}</ol></div></details>{{/starts}}</div>{{/setup.files}}
    {{#setup.steps}}<ol class="steps">{{#items}}<li>{{.}}</li>{{/items}}</ol>{{/setup.steps}}
    <p>{{setup.end}}</p></section>

  <section class="content-section"><h2>{{how.h}}</h2><ol class="steps">{{#how.steps}}<li>{{.}}</li>{{/how.steps}}</ol></section>

  <section class="content-section" id="in-excel"><h2>{{gets.h}}</h2><p>{{gets.p}}</p>
    <div class="table-scroll"><table class="spec{{^gets.c3}} fit{{/gets.c3}}"><thead><tr><th scope="col">{{gets.c1}}</th><th scope="col">{{gets.c2}}</th>{{#gets.c3}}<th scope="col">{{gets.c3}}</th>{{/gets.c3}}</tr></thead><tbody>
      {{#gets.rows}}<tr><th scope="row">{{a}}</th><td>{{b}}</td>{{#c}}<td data-label="{{gets.c3|attr}}">{{c}}</td>{{/c}}</tr>{{/gets.rows}}</tbody></table></div>
    <p>{{gets.end}}</p></section>

  <section class="content-section"><h2>{{uses.h}}</h2><div class="card-grid">{{#uses.rows}}<div class="tip-card"><h3>{{a}}</h3><p>{{b}}</p></div>{{/uses.rows}}</div>
    <p class="uses-end">{{uses.end}}</p></section>

  <section class="content-section"><h2>{{limits.h}}</h2><div class="two">
    <div class="tip-card"><h3>{{limits.a_h}}</h3><ul class="ticks">{{#limits.a}}<li>{{.}}</li>{{/limits.a}}</ul></div>
    <div class="tip-card"><h3>{{limits.b_h}}</h3><ul class="plain">{{#limits.b}}<li>{{.}}</li>{{/limits.b}}</ul></div></div>
    {{#limits.note}}<p class="fine">{{limits.note}}</p>{{/limits.note}}</section>

  {{shared_author}}
  {{shared_services}}
  {{shared_more}}
  {{shared_faq}}
</div>
