/* TikTok Ads Preview. Needs core.js (window.XL). Page strings come from XL.t(), labels inside the ad from AD below. */
(function () {
  'use strict';
  var $ = XL.$, $$ = XL.$$, el = XL.el, t = XL.t, id = function (x) { return document.getElementById(x); };
  var CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- TikTok's rules. Checked December 2026 ----------
     [feed]  ads.tiktok.com/help/article/tiktok-auction-in-feed-ads (TikTok updated it June 2026)
     [text]  ads.tiktok.com/help/article/tiktok-reservation-in-feed-ads-reach-frequency (July 2025)
     [cards] ads.tiktok.com/resources/help/article/specifications-for-carousel-ads (September 2026)
     [spark] ads.tiktok.com/help/article/spark-ads (June 2026) */
  var CONFIG = {
    name: { max: 20 },                              // [feed][text] 10 for Chinese, Japanese and Korean, which count double. One line, no emoji, no { }
    caption: { rec: 100, spark: 150, lines: 4 },    // [text] full-width characters count as 2, spaces at both ends do not count
    video: { mb: 500, sec: 600, kbps: 516,          // [feed]
      min: { tall: [540, 960], square: [640, 640], wide: [960, 540] },
      types: /mp4|quicktime|mpeg|3gpp|avi|msvideo/ },   // MP4, MOV, MPEG, 3GP, AVI
    photo: { kb: 50 },                              // [feed] 98 x 98, keep the main part inside the centre 66 x 66
    cards: { min: 2, max: 35, kb: 100,              // [cards] one caption, one button and one URL for all images, music is required
      size: { tall: [720, 1280], square: [640, 640], wide: [1200, 628] } },
    /* TikTok's own safe-area files, linked on [feed], opened and measured on 23 December 2026. All values here are for 1080 x 1920.
       "In-Feed Standard" (720 x 1280): 160 at the top, 440 at the bottom, 80 on each side, and 200 at the icons from 720 above the bottom edge.
       That file shows one caption length. "In-Feed with Anchor" has one drawing per caption length: the bottom edge moves up 33 to 34 px per line
       at 540 x 960. Its drawings for 1:1 and 16:9 show the same area on the screen, so other shapes simply cover less of it. */
    safe: { w: 1080, h: 1920, top: 240, bottom: 660, side: 120, icons: 300, iconsUp: 1080, line: 67 },
    /* From the site owner's brief, based on a third-party list (tikadsuite.com/blog/tiktok-ad-cta.md). Check it in Ads Manager. */
    cta: 'learn_more shop_now sign_up download contact_us apply_now book_now order_now subscribe watch_more get_quote visit_store install_now view_now listen_now play_game'.split(' '),
    oldCta: 'watch_now experience_now get_app get_coupon try_now register_now discover_more'.split(' ')   // offered before December 2026, still in old links
  };

  /* Labels inside the ad, by "Ad language". Feed labels: tiktok.com in that language. Buttons: TikTok's own translations on [text], except
     watch_more and some of the old ones, which are ours. "Sponsored" and its place in the ad could not be checked in a live ad. */
  var UI = 'sponsored more less following foryou home friends inbox profile promo sound'.split(' ');
  var AD = {
    en: ['English', 'Sponsored|See more|See less|Following|For You|Home|Friends|Inbox|Profile|Promoted Music|original sound',
      'Learn more|Shop now|Sign up|Download|Contact us|Apply now|Book now|Order now|Subscribe|Watch more|Get quote|Visit store|Install now|View now|Listen now|Play game|Watch now|Experience now|Get app|Get coupon|Try now|Register now|Discover more'],
    de: ['Deutsch', 'Gesponsert|Mehr anzeigen|Weniger anzeigen|Gefolgt|Für dich|Startseite|Freunde|Posteingang|Profil|Werbemusik|Originalton',
      'Mehr erfahren|Jetzt kaufen|Registrieren|Herunterladen|Kontakt|Jetzt anfragen|Jetzt buchen|Jetzt bestellen|Abonnieren|Mehr ansehen|Angebot anfordern|Shop besuchen|Jetzt installieren|Jetzt ansehen|Jetzt anhören|Jetzt spielen|Jetzt anschauen|Jetzt erleben|App holen|Gutschein holen|Jetzt testen|Jetzt registrieren|Mehr entdecken'],
    es: ['Español', 'Publicidad|Ver más|Ver menos|Siguiendo|Para ti|Inicio|Amigos|Mensajes|Perfil|Música promocionada|sonido original',
      'Más información|Comprar ahora|Registrarse|Descargar|Contáctanos|Solicitar ahora|Reservar ahora|Hacer pedido|Suscribirse|Seguir viendo|Obtener presupuesto|Visitar la tienda|Instalar ahora|Ver ahora|Escuchar ahora|Jugar|Mirar ahora|Probar ahora|Obtener la app|Obtener cupón|Pruébalo ahora|Regístrate ahora|Descubrir más'],
    fr: ['Français', "Sponsorisé|Voir plus|Voir moins|Suivis|Pour toi|Accueil|Amis|Messages|Profil|Musique promue|son original",
      "En savoir plus|Acheter|S'inscrire|Télécharger|Nous contacter|Postuler|Réserver|Commander maintenant|S'abonner|Voir la suite|Obtenir un devis|Visiter la boutique|Installer maintenant|Afficher|Écouter maintenant|Jouer|Regarder|Découvrir|Obtenir l'appli|Obtenir le coupon|Essayer maintenant|S'inscrire maintenant|En découvrir plus"],
    pt: ['Português', 'Patrocinado|Ver mais|Ver menos|Seguindo|Para você|Início|Amigos|Mensagens|Perfil|Música promovida|som original',
      'Saber mais|Comprar agora|Inscrever-se|Fazer download|Entre em contato conosco|Inscrever-se agora|Reservar agora|Pedir agora|Inscrever|Assistir mais|Obter cotação|Visitar loja|Instalar agora|Ver agora|Ouvir agora|Jogar um jogo|Assistir agora|Experimentar agora|Baixar o app|Pegar cupom|Testar agora|Cadastre-se agora|Descobrir mais'],
    ru: ['Русский', 'Реклама|Развернуть|Скрыть|Подписки|Рекомендации|Главная|Друзья|Входящие|Профиль|Рекламная музыка|оригинальный звук',
      'Подробнее|Купить|Регистрация|Загрузить|Связаться с нами|Подать заявку|Забронировать|Заказать|Подписаться|Смотреть ещё|Узнать цену|В магазин|Установить|Смотреть|Слушать|Играть|Смотреть сейчас|Попробовать|Скачать приложение|Получить купон|Попробовать сейчас|Зарегистрироваться|Узнать больше'],
    ar: ['العربية', 'مُموَّل|عرض المزيد|عرض أقل|أتابعه|لك|الرئيسية|الأصدقاء|الوارد|الملف الشخصي|موسيقى ترويجية|الصوت الأصلي',
      'اعرف المزيد|تسوَّق الآن|إنشاء حساب جديد|تنزيل|تواصل معنا|التقديم الآن|احجز الآن|اطلب الآن|اشترك|شاهد المزيد|اطلب عرض أسعار|زيارة المتجر|التثبيت الآن|العرض الآن|استمع الآن|تشغيل اللعبة|شاهد الآن|جرِّب الآن|احصل على التطبيق|احصل على القسيمة|جرِّبه الآن|سجِّل الآن|اكتشف المزيد'],
    zh: ['中文', '广告|查看更多|收起|已关注|推荐|首页|好友|收件箱|主页|推广音乐|原声',
      '查看详情|去逛逛|立即注册|立即下载|联系我们|立即申请|立即预约|立即下单|订阅|观看更多|查看价格|去附近店铺看看|立即安装|立即查看|马上去听|去玩游戏|立即观看|立即体验|获取应用|领取优惠券|立即试用|马上注册|发现更多'],
    ja: ['日本語', '広告|もっと見る|折りたたむ|フォロー中|おすすめ|ホーム|友達|メッセージ|プロフィール|プロモーション用楽曲|オリジナル楽曲',
      'もっと見る|今すぐ購入|新規登録|ダウンロード|お問い合わせ|今すぐ申込|今すぐ予約する|今すぐ注文する|購読|続きを見る|見積もりを取る|店に行く|今すぐインストールする|今すぐ見る|今すぐ聞く|お試しプレイ|今すぐ視聴|今すぐやってみる|アプリを入手|クーポンを入手|今すぐ試す|今すぐ登録|詳しく見る'],
    ko: ['한국어', '광고|더 보기|간단히|팔로잉|추천|홈|친구|알림|프로필|프로모션 음악|오리지널 사운드',
      '더 알아보기|지금 쇼핑하기|가입하기|다운로드|문의하기|지금 신청하기|지금 예약하기|지금 주문하기|구독하기|더 시청하기|견적 받기|스토어 방문하기|지금 설치하기|지금 보기|지금 듣기|게임하기|지금 시청하기|지금 사용해 보기|앱 받기|쿠폰 받기|지금 체험하기|지금 등록하기|더 살펴보기']
  };
  var ALL_CTA = CONFIG.cta.concat(CONFIG.oldCta);
  Object.keys(AD).forEach(function (k) {
    var row = AD[k], a = { name: row[0], cta: {} };
    row[1].split('|').forEach(function (s, i) { a[UI[i]] = s; });
    row[2].split('|').forEach(function (s, i) { a.cta[ALL_CTA[i]] = s; });
    AD[k] = a;
  });
  var hasLang = function (k) { return Object.prototype.hasOwnProperty.call(AD, k); };
  var PAGE_LANG = hasLang(XL.lang) ? XL.lang : 'en';

  /* ---------- state ---------- */
  var SAVED = ['format', 'type', 'caption', 'cta', 'url', 'name', 'lang', 'music', 'nums', 'likes', 'comments', 'saves', 'shares', 'safe'];
  function blank() {
    return { format: 'single', type: 'standard', caption: '', cta: 'learn_more', url: '', name: '', lang: PAGE_LANG, music: '',
      nums: false, likes: '12400', comments: '318', saves: '1050', shares: '476', safe: true,
      creative: null, cards: [], photo: null,   // files: only in this browser, never in a link or draft
      ghost: null,                              // size of files that did not travel with a link or draft
      open: false, at: 0 };                     // caption unfolded, image in view
  }
  var S = blank(), nextId = 0;

  /* everything that goes into a link or a draft */
  function data() {
    var o = {}, m = S.format === 'carousel' ? S.cards : S.creative ? [S.creative] : [];
    SAVED.forEach(function (k) { o[k] = S[k]; });
    if (m.length && m.every(function (x) { return x.sample; })) o.media = { k: 'sample' };
    else if (m.length) o.media = { k: S.format === 'carousel' ? 'cards' : m[0].kind, s: m.map(function (x) { return [x.w, x.h]; }) };
    else if (S.ghost) o.media = S.ghost;
    return o;
  }
  function fromData(o) {
    var s = blank();
    SAVED.forEach(function (k) { if (typeof o[k] === typeof s[k]) s[k] = o[k]; });
    if (!hasLang(s.lang)) s.lang = PAGE_LANG;
    if (s.format !== 'carousel') s.format = 'single';
    if (s.type !== 'spark') s.type = 'standard';
    if (s.cta !== 'none' && ALL_CTA.indexOf(s.cta) < 0) s.cta = 'learn_more';
    var m = o.media || {};
    if (m.k === 'sample') { if (s.format === 'carousel') s.cards = sampleCards(); else s.creative = sampleVideo(); }
    else if (/^(video|image|cards)$/.test(m.k) && (m.k === 'cards') === (s.format === 'carousel') && Array.isArray(m.s)) {
      var sizes = m.s.slice(0, CONFIG.cards.max).filter(function (x) { return Array.isArray(x) && x[0] > 0 && x[1] > 0 && x[0] < 2e4 && x[1] < 2e4; }).map(function (x) { return [+x[0], +x[1]]; });
      if (sizes.length) s.ghost = { k: m.k, s: sizes };
    }
    return s;
  }
  /* links made before December 2026: ?acc=&cap=&cta=&url=&lang= and #v2: with ct (format) and at (ad type) as well */
  function fromOld(o) {
    var s = blank(), str = function (v) { return typeof v === 'string' ? v : ''; }, label = str(o.cta).trim().toLowerCase();
    s.name = str(o.acc); s.caption = str(o.cap); s.url = str(o.url);
    s.cta = ALL_CTA.filter(function (k) { return AD.en.cta[k].toLowerCase() === label; })[0] || s.cta;
    if (hasLang(o.lang)) s.lang = o.lang;
    if (o.ct === 'carousel') s.format = 'carousel';
    if (o.at === 'spark') s.type = 'spark';
    s.ghost = { k: s.format === 'carousel' ? 'cards' : 'video', s: [[1080, 1920]] };   // the size was not part of these links
    return s;
  }
  function set(next) { S = Object.assign(blank(), next); render(); }
  function client() { return document.body.classList.contains('client-view'); }

  /* ---------- sizes and lengths ---------- */
  var SHAPES = { '9:16': 9 / 16, '1:1': 1, '16:9': 16 / 9, '4:5': .8, '3:4': .75, '2:3': 2 / 3, '4:3': 4 / 3, '3:2': 1.5, '1.91:1': 1.91 };
  function shape(m) {
    var r = m.w / m.h, hit = Object.keys(SHAPES).filter(function (k) { return Math.abs(r / SHAPES[k] - 1) < .015; })[0];
    return hit || (r > 1 ? r.toFixed(2) + ':1' : '1:' + (1 / r).toFixed(2));
  }
  function side(m) { var r = m.w / m.h; return r > 1.015 ? 'wide' : r < .985 ? 'tall' : 'square'; }
  /* TikTok keeps the whole creative in view and fills the rest of the screen with black */
  function place(m) {
    var k = Math.min(360 / m.w, 640 / m.h), w = m.w * k, h = m.h * k;
    if (shape(m) === '9:16') { w = 360; h = 640; }
    return { x: (360 - w) / 2, y: (640 - h) / 2, w: w, h: h };
  }
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function number(n, digits) { return n.toLocaleString(XL.lang, { maximumFractionDigits: digits || 0 }); }
  function weight(m) { return m.mb >= 1 ? number(m.mb, 1) + ' ' + t('u.mb') : number(Math.max(1, m.mb * 1024)) + ' ' + t('u.kb'); }
  function sampleCount(v) { v = v.trim(); return !/^\d+$/.test(v) || +v < 1e4 ? v : +v < 1e6 ? +(v / 1e3).toFixed(1) + 'K' : +(v / 1e6).toFixed(1) + 'M'; }

  /* ---------- creative ---------- */
  /* what the ad shows: files, the outline of files that are not here, or nothing */
  function items() {
    var real = S.format === 'carousel' ? S.cards : S.creative ? [S.creative] : [], g = S.ghost;
    if (real.length || !g || (g.k === 'cards') !== (S.format === 'carousel')) return real;
    return g.s.map(function (x) { return { kind: 'ghost', of: g.k, w: x[0], h: x[1] }; });
  }
  /* a rejected file: the message stays at the field and in the checks until a good file arrives */
  function fail(box, key, vars) { id(box).textContent = key ? t('e.' + key, vars) : ''; if (key) XL.checks(id('checks'), checks()); }
  function drop(m) { if (m && m !== S.creative && m !== S.photo && S.cards.indexOf(m) < 0) XL.free(m); }
  function dropLater(old) { setTimeout(function () { [old.creative, old.photo].concat(old.cards).forEach(drop); }, 9000); }   // after "Undo" is gone

  function addFiles(list) {
    var files = Array.prototype.slice.call(list), images = files.filter(function (f) { return /^image\//.test(f.type); });
    if (!files.length) return;
    if (S.format === 'single' && images.length > 1) S.format = 'carousel';
    if (S.format === 'carousel') addCards(files); else addCreative(files[0]);
  }
  var job = 0;
  function addCreative(file) {
    var mine = ++job, video = /^video\//.test(file.type) || /\.(mp4|m4v|mov|webm|mpe?g|3gp|avi)$/i.test(file.name);
    var typed = video && !/^video\//.test(file.type) ? new File([file], file.name, { type: 'video/mp4' }) : file;   // some systems send .mov files without a type
    (video ? XL.video(typed) : XL.image(typed)).then(function (m) {
      if (mine !== job || S.format !== 'single') return XL.free(m);
      var old = S.creative;
      S.creative = Object.assign(m, { id: ++nextId, kind: video ? 'video' : 'image' });
      S.ghost = null; fail('creative-err'); render(); drop(old);
      XL.track('creative_added', { kind: m.kind });
    }, function (why) {
      if (mine === job) fail('creative-err', !video ? (why === 'read' ? 'image' : 'type') : CONFIG.video.types.test(typed.type) ? 'play' : 'type');
    });
  }
  function addCards(files) {
    Promise.all(files.map(function (f) { return XL.image(f).catch(function () { return null; }); })).then(function (all) {
      var good = all.filter(Boolean), extra = good.splice(CONFIG.cards.max - S.cards.length);
      extra.forEach(XL.free);
      good.forEach(function (m) { Object.assign(m, { id: ++nextId, kind: 'image' }); });
      if (good.length) { S.at = S.cards.length; S.cards = S.cards.concat(good); S.ghost = null; XL.track('creative_added', { kind: 'carousel' }); }
      if (extra.length) fail('cards-err', 'max', { n: extra.length }); else fail('cards-err', good.length < all.length ? 'cards' : '');
      render();
    });
  }
  function moveCard(from, to) {
    var a = document.activeElement, byButton = a && a.closest && a.closest('.tt-card'), list = S.cards.slice();
    if (!XL.move(list, from, to)) return;
    S.cards = list; S.at = to; render();
    if (byButton) { var b = $$('.move button', id('cards').children[to]), dir = to > from ? 1 : 0; (b[dir].disabled ? b[1 - dir] : b[dir]).focus(); }
    XL.say(t('p.count', { i: to + 1, n: list.length }));
  }
  function removeCard(i) {
    var old = S.cards[i];
    S.cards = S.cards.filter(function (c) { return c !== old; }); S.at = Math.max(0, Math.min(S.at, S.cards.length - 1));
    render(); drop(old);
    (S.cards.length ? $$('.tt-card > .icon-btn', id('cards'))[Math.min(i, S.cards.length - 1)] : id('cards-upload')).focus();
  }

  /* ---------- our own example: drawn, so there is no file to load or to license ---------- */
  function drawSample(x, W, H, s) {
    var ease = function (a, b) { var p = Math.max(0, Math.min(1, (s - a) / (b - a))); return p * p * (3 - 2 * p); };
    var dot = function (cx, cy, r, c) { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
    var fill = ease(.5, 3), g, i;
    x.save(); x.scale(W / 540, H / 960);
    g = x.createLinearGradient(0, 0, 0, 660); g.addColorStop(0, '#ffe2b8'); g.addColorStop(.55, '#ffb27c'); g.addColorStop(1, '#ef7d5b');
    x.fillStyle = g; x.fillRect(0, 0, 540, 960);
    dot(270, 520 - 70 * ease(0, 8), 200, 'rgba(255, 244, 214, .6)');
    x.fillStyle = '#7a3340'; x.fillRect(0, 610, 540, 350); x.fillStyle = '#8c3e4a'; x.fillRect(0, 610, 540, 10);
    x.fillStyle = 'rgba(50, 14, 24, .35)'; x.beginPath(); x.ellipse(285, 622, 120, 14, 0, 0, 7); x.fill();
    x.strokeStyle = '#2f8f83'; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.moveTo(262, 570); x.lineTo(338, 248); x.stroke();   // straw
    var glass = new Path2D('M178 300H362L344 604Q343 616 331 616H209Q197 616 196 604Z');
    x.save(); x.clip(glass);
    x.fillStyle = 'rgba(255, 255, 255, .22)'; x.fillRect(170, 300, 200, 320);
    var top = 612 - 262 * fill;
    g = x.createLinearGradient(0, top, 0, 616); g.addColorStop(0, '#a5673f'); g.addColorStop(.35, '#5c2f1c'); g.addColorStop(1, '#2c130b');
    x.fillStyle = g; x.beginPath(); x.moveTo(170, 620);
    for (i = 0; i <= 20; i++) x.lineTo(170 + i * 10, top + 4 * Math.sin(i * .7 + s * 3) * (1 - .6 * ease(3, 5)));
    x.lineTo(370, 620); x.fill();
    for (i = 0; i < 6; i++) {                                                             // milk
      x.fillStyle = 'rgba(255, 236, 214, ' + .3 * ease(3.1 + i * .22, 4.6 + i * .3) + ')';
      x.beginPath(); x.ellipse(232 + i * 16 + 12 * Math.sin(s + i * 1.7), top + 34 + i * 27 * ease(3, 7), 40 - i * 3, 17, .5 * Math.sin(s * .8 + i), 0, 7); x.fill();
    }
    for (i = 0; i < 3; i++) {                                                             // ice
      x.save(); x.translate(222 + i * 47, top + 24 + 5 * Math.sin(s * 1.6 + i * 2) - 150 * (1 - ease(1.5 + i * .25, 2.3 + i * .25))); x.rotate(.35 * Math.sin(s * .7 + i * 2.1));
      x.globalAlpha = ease(1.5 + i * .25, 1.8 + i * .25); x.fillStyle = 'rgba(255, 255, 255, .5)'; x.strokeStyle = 'rgba(255, 255, 255, .85)'; x.lineWidth = 2.5; x.beginPath(); x.rect(-20, -20, 40, 40); x.fill(); x.stroke(); x.restore();
    }
    x.restore();
    x.strokeStyle = 'rgba(255, 255, 255, .9)'; x.lineWidth = 5; x.stroke(glass);
    x.strokeStyle = 'rgba(255, 255, 255, .45)'; x.lineWidth = 9; x.beginPath(); x.moveTo(204, 340); x.lineTo(216, 560); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    [['x.a', .2, 3.9], ['x.b', 4, 7.9]].forEach(function (l) {                            // two headlines, both inside the safe area
      var a = ease(l[1], l[1] + .5) * (1 - ease(l[2] - .3, l[2])), size = 50, text = t(l[0]);
      x.font = '800 50px system-ui, Arial, sans-serif'; size = Math.min(50, 50 * 400 / x.measureText(text).width);
      x.font = '800 ' + size + 'px system-ui, Arial, sans-serif'; x.fillStyle = 'rgba(74, 22, 34, ' + a + ')'; x.fillText(text, 270, 204 + 14 * (1 - ease(l[1], l[1] + .5)));
    });
    x.restore();
  }
  function sampleVideo() { return { id: ++nextId, kind: 'video', sample: true, w: 1080, h: 1920, dur: 8 }; }
  function sampleCards() {
    return [1.9, 3.95, 6.8].map(function (s) {
      var c = el('canvas', { width: 720, height: 1280 });
      drawSample(c.getContext('2d'), 720, 1280, s);
      var url = c.toDataURL('image/jpeg', .8);
      return { id: ++nextId, kind: 'image', sample: true, url: url, w: 720, h: 1280, mb: url.length * .75 / 1048576 };
    });
  }
  /* the example answers to the same calls as a <video>, so one player drives both */
  function sampleClip(canvas) {
    var at = CALM ? 3.4 : 0, from = 0, drawn = 0, me = { duration: 8, paused: true, silent: true,
      get currentTime() { return at; }, set currentTime(v) { at = Math.max(0, Math.min(7.99, v)); from = performance.now() - at * 1000; paint(); },
      play: function () { me.paused = false; from = performance.now() - at * 1000; step(performance.now()); player(); }, pause: function () { me.paused = true; player(); } };
    function paint() { drawSample(canvas.getContext('2d'), canvas.width, canvas.height, at); }
    function step(now) { if (me.paused || clip !== me) return; at = Math.max(0, now - from) / 1000 % 8; if (canvas.offsetParent && now - drawn > 30) { drawn = now; paint(); } requestAnimationFrame(step); }
    paint();
    return me;
  }

  /* ---------- the picture in the ad and its player ---------- */
  var clip = null, mounted = '', stage = id('tt-creative'), frame = id('tt-frame');
  function slide(m) {
    var b = place(m), n, box = { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' };
    if (m.sample && m.kind === 'video') { n = el('canvas', { class: 'tt-media', width: 720, height: 1280, style: box }); clip = sampleClip(n); }
    else if (m.kind === 'video') {
      n = clip = el('video', { class: 'tt-media', playsinline: '', loop: '', preload: 'auto', style: box });
      n.defaultMuted = n.muted = true; n.src = m.url + '#t=0.001';                          // iOS needs both to start muted and to show a first frame
      ['play', 'pause', 'seeked', 'volumechange', 'durationchange'].forEach(function (e) { n.addEventListener(e, player); });
      n.addEventListener('loadeddata', function () { button(); player(); });
      n.addEventListener('timeupdate', function () { m.looks = (m.looks || 0) + 1; if (!m.tint && m.looks < 12) { m.tint = undefined; button(); } });   // many videos start black
      n.addEventListener('error', function () { if (clip === n) fail('creative-err', 'play'); });
      n.addEventListener('loadedmetadata', function () {
        if (isFinite(n.duration)) return;                                                 // screen recordings hide their length until the end was read
        n.addEventListener('timeupdate', function () { n.currentTime = 0; m.dur = n.duration; render(); }, { once: true }); n.currentTime = 1e7;
      });
    } else if (m.kind === 'image') n = el('div', { class: 'tt-media', style: Object.assign(box, { backgroundImage: 'url("' + m.url + '")' }) });
    else n = el('div', { class: 'tt-media tt-ghost', style: box }, el('span', { text: t('p.' + m.of) }));
    return el('div', { class: 'tt-slide' }, n);
  }
  function mount(list) {
    var key = list.map(function (m) { return m.id || [m.of, m.w, m.h].join(); }).join('|') || (client() ? 'missing' : 'none'), old = clip;
    if (key !== mounted) {
      mounted = key; clip = null;
      if (old) { old.pause(); if (old.nodeName) { old.removeAttribute('src'); old.load(); } }
      XL.fill(stage, el('div', { class: 'tt-track', dir: 'ltr' }, list.length ? list.map(slide) : el('div', { class: 'tt-empty' }, el('svg', { width: 34, height: 34, viewBox: '0 0 24 24', fill: 'none', stroke: '#d7dbe2', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, el('rect', { x: 3, y: 3, width: 18, height: 18, rx: 4 }), el('path', { d: 'M10 8.5v7l5.5-3.5z' })), el('span', { text: t(client() ? 'p.video' : 'p.empty') }))));
      if (clip && !CALM) { var p = clip.play(); if (p) p.catch(player); }
      list.forEach(function (m) { if (m.url && m.kind === 'image' && !m.img) { m.img = new Image(); m.img.onload = button; m.img.src = m.url; } });
    }
    stage.firstChild.style.transform = S.at ? 'translateX(' + -360 * S.at + 'px)' : 'none';
    var many = list.length > 1;
    if (many) { stage.tabIndex = 0; stage.setAttribute('role', 'group'); stage.setAttribute('aria-label', t('p.swipe') + '. ' + t('p.count', { i: S.at + 1, n: list.length })); }
    else ['tabindex', 'role', 'aria-label'].forEach(function (a) { stage.removeAttribute(a); });
    id('tt-steps').hidden = !many; id('tt-dots').hidden = !many;
    id('tt-count').textContent = many ? t('p.count', { i: S.at + 1, n: list.length }) : '';
    id('tt-prev').disabled = S.at === 0; id('tt-next').disabled = S.at >= list.length - 1;
    id('tt-dots').className = 'tt-dots' + (list.length > 16 ? ' tt-many' : '');
    XL.fill(id('tt-dots'), many && list.map(function (m, i) { return el('i', { class: i === S.at ? 'tt-on' : null }); }));
  }
  var ticking = 0;
  function player() {                                                                     // on every change of the clip
    id('tt-player').hidden = !clip;
    frame.toggleAttribute('data-playing', !!clip && !clip.paused);
    if (!clip) return;
    var play = id('tt-play'), mute = id('tt-mute'), d = isFinite(clip.duration) ? clip.duration : 0;
    play.setAttribute('aria-label', t(clip.paused ? 'p.play' : 'p.pause')); play.toggleAttribute('data-on', !clip.paused);
    mute.disabled = !!clip.silent; mute.toggleAttribute('data-on', !clip.muted && !clip.silent);
    mute.setAttribute('aria-label', t(clip.silent ? 'p.silent' : clip.muted ? 'p.unmute' : 'p.mute')); mute.title = clip.silent ? t('p.silent') : '';
    id('tt-time').max = d || 1; id('tt-time').step = Math.max(.01, d / 200);
    cancelAnimationFrame(ticking); tick();
  }
  function tick() {                                                                       // on every frame while it plays
    if (!clip) return;
    var d = isFinite(clip.duration) ? clip.duration : 0, now = d ? clip.currentTime : 0, text = clock(now) + ' / ' + clock(Math.round(d));
    id('tt-time').value = now;
    if (id('tt-clock').textContent !== text) { id('tt-clock').textContent = text; id('tt-time').setAttribute('aria-valuetext', text); }
    if (!clip.paused) ticking = requestAnimationFrame(tick);
  }
  function go(i) { var n = items().length; if (i < 0 || i >= n || i === S.at) return; S.at = i; render(); XL.say(t('p.count', { i: i + 1, n: n })); }

  /* paints the frame that is on screen now, for the PNG and for the button colour */
  function paintFrame(x, W, H, m) {
    var b = place(m), k = W / 360, pic = m.kind === 'video' ? clip : m.img;
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    if (m.sample && m.kind === 'video') drawSample(x, W, H, clip.currentTime);
    else if (pic) x.drawImage(pic, b.x * k, b.y * k, b.w * k, b.h * k);
  }
  /* TikTok picks the button colour from the creative. This is our estimate: the strongest colour, dark enough for white text. */
  function button() {
    var m = items()[0], colour = '';
    if (m && m.kind !== 'ghost' && m.tint === undefined && (m.kind === 'image' ? m.img && m.img.complete : m.sample || clip.readyState > 1)) {
      var c = el('canvas', { width: 36, height: 64 }), x = c.getContext('2d', { willReadFrequently: true }), hues = [], best = null;
      if (m.sample && m.kind === 'video') drawSample(x, 36, 64, 3); else paintFrame(x, 36, 64, m);
      for (var d = x.getImageData(0, 0, 36, 64).data, i = 0; i < d.length; i += 4) {
        var r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), sat = hi - Math.min(r, g, b);
        if (sat < 40) continue;
        var h = Math.floor(2 * (hi === r ? ((g - b) / sat + 6) % 6 : hi === g ? (b - r) / sat + 2 : (r - g) / sat + 4)), q = hues[h] = hues[h] || [0, 0, 0, 0];
        q[0] += sat; q[1] += r * sat; q[2] += g * sat; q[3] += b * sat;
      }
      hues.forEach(function (v) { if (!best || v[0] > best[0]) best = v; });
      m.tint = '';
      if (best && best[0] > 6000) {
        var rgb = best.slice(1).map(function (v) { return v / best[0]; }), top = Math.max.apply(null, rgb), low = Math.min.apply(null, rgb), light = function (v) { v /= 255; return v <= .04 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
        rgb = rgb.map(function (v) { return .3 * v + .7 * top * (v - low) / (top - low); });                             // a button is stronger than the average of its colour
        while (1.05 / (.2126 * light(rgb[0]) + .7152 * light(rgb[1]) + .0722 * light(rgb[2]) + .05) < 4.7) rgb = rgb.map(function (v) { return v * .95; });
        m.tint = 'rgb(' + rgb.map(Math.round).join(', ') + ')';
      }
    }
    if (m) colour = m.tint || '';
    if (colour) frame.style.setProperty('--cta', colour); else frame.style.removeProperty('--cta');
  }

  /* ---------- text in the ad ---------- */
  var ruler = document.body.appendChild(el('div', { class: 'tt-ad tt-ruler', 'aria-hidden': 'true' }));
  /* whole letters and emoji, so a cut never leaves half of one */
  function letters(s) { return window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(s), function (x) { return x.segment; }) : XL.chars(s); }
  /* Cuts a text where the ad cuts it. Done here and not in CSS, because the PNG export ignores line-clamp and text-overflow. */
  function fold(cls, text, maxHeight, build) {
    var box = el('p', { class: cls, dir: 'auto' }), all = letters(text), lo = 0, hi = all.length, mid;
    var fits = function (n) { XL.fill(box, build(all.slice(0, n).join('').replace(/\s+$/, ''), n < all.length)); return box.offsetHeight <= maxHeight && box.scrollWidth <= box.clientWidth + 1; };
    ruler.lang = S.lang; XL.fill(ruler, box);
    if (!fits(hi)) { while (hi - lo > 1) { mid = lo + hi >> 1; if (fits(mid)) lo = mid; else hi = mid; } return { text: all.slice(0, lo).join('').replace(/\s+$/, ''), cut: true }; }
    return { text: text, cut: false };
  }
  function oneLine(node, cls, text) { var f = fold(cls, text, 99, function (s, cut) { return s + (cut ? '…' : ''); }); node.textContent = f.text + (f.cut ? '…' : ''); }
  /* @ is only clickable in a Spark Ad */
  function captionParts(s) { return S.type !== 'spark' ? [s] : s.split(/(@\w+(?:\.\w+)*)/).map(function (p, i) { return i % 2 ? el('span', { class: 'tt-at', text: p }) : p; }); }

  function ad() {
    var L = AD[S.lang], spark = S.type === 'spark', name = S.name.trim(), cap = S.caption.trim(), list = items(), box = id('tt-cap');
    frame.lang = S.lang; frame.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; frame.setAttribute('data-type', S.type);
    $$('[data-ad]', frame).forEach(function (n) { n.textContent = L[n.getAttribute('data-ad')]; });
    S.at = Math.max(0, Math.min(S.at, list.length - 1));
    mount(list); player(); button();

    if (name) oneLine(id('tt-name'), 'tt-name', name); else XL.fill(id('tt-name'), el('span', { class: 'tt-ph', text: t('p.name') }));
    var f = fold('tt-cap', cap, CONFIG.caption.lines * 20, function (s, cut) { return captionParts(s).concat(cut ? ['… ', el('b', { text: L.more })] : []); });
    if (!f.cut) S.open = false;
    if (!cap) XL.fill(box, spark ? null : el('span', { class: 'tt-ph', text: t('p.caption') }));
    else XL.fill(box, captionParts(S.open ? cap : f.text), f.cut && [S.open ? ' ' : '… ', el('button', { type: 'button', class: 'tt-more', 'aria-expanded': String(S.open), text: S.open ? L.less : L.more, onclick: function () { S.open = !S.open; render(); $('.tt-more', box).focus({ preventScroll: true }); } })]);
    box.toggleAttribute('data-open', S.open);

    oneLine(id('tt-sound'), 'tt-sound', S.music.trim() || (spark ? L.sound + (name ? ' - ' + name : '') : L.promo));
    id('tt-cta').hidden = S.cta === 'none'; id('tt-cta-text').textContent = S.cta === 'none' ? '' : L.cta[S.cta];
    $$('[data-n]', frame).forEach(function (n) { n.textContent = S.nums ? sampleCount(S[n.getAttribute('data-n')]) : ''; });
    $$('.tt-face', frame).concat(id('photo-view')).forEach(function (n) { n.style.backgroundImage = S.photo ? 'url("' + S.photo.url + '")' : ''; });
    safeArea();
  }

  /* The reported 9:16 margins, plus what this mock-up really covers: the bottom edge follows the caption block, the side makes room for the icons. */
  function safeArea() {
    var svg = id('tt-safe'), tag = id('tt-safe-tag'), info = id('tt-info'), rail = id('tt-rail'), note = '', c = CONFIG.safe, k = 360 / c.w, m = items()[S.at];
    frame.toggleAttribute('data-safe', S.safe);
    if (S.safe && !info.offsetParent) return;                                             // preview tab is closed, fit() calls again
    if (S.safe) {
      var lines = Math.max(1, Math.round(id('tt-cap').scrollHeight / 20)), b = place(m || { w: 9, h: 16 }), up = Math.max((c.bottom + c.line * (lines - 1)) * k, 640 - info.offsetTop), rtl = frame.dir === 'rtl';
      var l = Math.max(b.x, c.side * k), r = Math.min(b.x + b.w, 360 - c.side * k), top = Math.max(b.y, c.top * k), low = Math.max(top, Math.min(b.y + b.h, 640 - up));
      var iy = Math.min(low, Math.max(top, Math.min(640 - c.iconsUp * k, rail.offsetTop - 5))), ix = rtl ? Math.max(l, c.icons * k, rail.offsetLeft + rail.offsetWidth + 5) : Math.min(r, 360 - c.icons * k, rail.offsetLeft - 5), clear = low - top > 6;
      if (!clear) low = top;
      if (iy - top < 16) { iy = top; if (rtl) l = ix; else r = ix; }                      // no sliver above the icons
      [['top', b.x, b.y, b.w, top - b.y], ['bottom', b.x, low, b.w, b.y + b.h - low], ['left', b.x, top, l - b.x, low - top], ['right', r, top, b.x + b.w - r, low - top],
        ['icons', rtl ? l : ix, iy, rtl ? ix - l : r - ix, low - iy]].forEach(function (q) {
        ['x', 'y', 'width', 'height'].forEach(function (a, i) { $('.tt-safe-' + q[0], svg).setAttribute(a, Math.max(0, q[i + 1]).toFixed(1)); });
      });
      $('.tt-safe-line', svg).setAttribute('d', !clear ? '' : rtl ? ['M', l, top, 'H', r, 'V', low, 'H', ix, 'V', iy, 'H', l, 'Z'].join(' ') : ['M', l, top, 'H', r, 'V', iy, 'H', ix, 'V', low, 'H', l, 'Z'].join(' '));
      svg.setAttribute('data-bottom', Math.round(up / k)); svg.firstElementChild.setAttribute('fill-opacity', m && m.kind !== 'ghost' ? .2 : .08);
      tag.hidden = !clear; tag.style.left = l + 'px'; tag.style.top = top + 'px';
      if (!clear) note = t('p.covered');
      else if (m && shape(m) !== '9:16') note = t('p.other', { shape: XL.dec(shape(m)) });
      else {
        note = t('p.tall', { top: c.top, bottom: Math.round(up / k), side: c.side, icons: c.icons }) + (lines > 1 ? ' ' + t('p.grown', { n: lines }) : '');
      }
    }
    id('safe-note').textContent = note; id('safe-ref').hidden = !S.safe;
  }

  /* ---------- checks ---------- */
  var LINK = /https?:\/\/|\bwww\.\S/i, DOMAIN = /(^|[\s(])[^\s.@#]+(\.[^\s.@]+)*\.(com|net|org|io|app|shop|store|dev|info|biz|xyz|eu|uk|de|fr|es|pt|br|ru|pl|nl|ch|jp|kr|cn|au|ca|sg|рф)(?=[\/\s).,!?:;]|$)/;
  var EMOJI = /[\uFE0F\u20E3]|(?![0-9#*©®™])\p{Emoji}/u;
  function nameProblems() { var n = S.name.trim(); return [XL.len(n) > CONFIG.name.max && 'nameLong', EMOJI.test(n) && 'nameEmoji', /[{}]/.test(n) && 'nameBrace'].filter(Boolean); }
  function captionProblems() { var c = S.caption.trim(); return [(LINK.test(c) || DOMAIN.test(c)) && 'link', S.type !== 'spark' && /[{}]/.test(c) && 'capBrace', S.type === 'spark' && XL.len(c) > CONFIG.caption.spark && 'capMax'].filter(Boolean); }
  function urlProblem() { return S.url.trim() && !XL.url(S.url) ? 'badUrl' : ''; }

  function checks() {
    var out = [], spark = S.type === 'spark', m = S.creative, cap = S.caption.trim(), capLen = XL.len(cap), v = CONFIG.video;
    var add = function (level, key, field, vars) { out.push({ level: level, msg: t('c.' + key, vars), field: field }); };
    [[S.format === 'carousel' ? 'cards' : 'creative', S.format === 'carousel' ? 'cards-upload' : m ? 'creative-replace' : 'tt-creative-upload'], ['photo', 'tt-logo-upload']].forEach(function (f) {
      var bad = id(f[0] + '-err').textContent; if (bad) out.push({ level: 'error', msg: bad, field: f[1] });
    });
    if (S.format === 'carousel') {
      var n = S.cards.length, c = CONFIG.cards, pick = function (test) { return S.cards.map(function (x, i) { return test(x) ? i + 1 : 0; }).filter(Boolean).join(', '); };
      if (n < c.min) add('error', 'cards', 'cards-upload', { n: n });
      S.cards.forEach(function (x, i) { var s = c.size[side(x)]; if (x.w < s[0] || x.h < s[1]) add('error', 'cardSmall', 'cards-upload', { i: i + 1, w: x.w, h: x.h, mw: s[0], mh: s[1] }); });
      var heavy = pick(function (x) { return x.mb * 1024 > c.kb; }), odd = pick(function (x) { return shape(x) !== '9:16'; });
      if (heavy) add('tip', 'cardKb', 'cards-upload', { list: heavy });
      if (odd) add('tip', 'cardShape', 'cards-upload', { list: odd });
      if (!S.music.trim()) add('tip', 'music', 'tt-music');
    } else if (!m) add('tip', 'none', 'tt-creative-upload');
    else {
      var small = v.min[side(m)], video = m.kind === 'video' && !m.sample, at = 'creative-replace';
      /* a Spark Ad uses a post that is already on TikTok, so only the length limit applies [spark] */
      if (video && isFinite(m.dur) && m.dur > v.sec) add('error', 'long', at, { time: clock(m.dur) });
      if (video && !spark && !v.types.test(m.type)) add('error', 'fileType', at);
      if (video && !spark && m.mb > v.mb) add('error', 'fileSize', at, { mb: number(m.mb) });
      if (!spark && (m.w < small[0] || m.h < small[1])) add('error', 'small', at, { w: m.w, h: m.h, mw: small[0], mh: small[1] });
      if (video && !spark && isFinite(m.dur) && m.mb * 8388.608 / m.dur < v.kbps) add('warn', 'kbps', at, { n: number(m.mb * 8388.608 / m.dur) });
      if (shape(m) !== '9:16') add('tip', /^(1:1|16:9)$/.test(shape(m)) ? 'shape' : 'shapeOther', at, { shape: XL.dec(shape(m)) });
    }
    nameProblems().forEach(function (k) { add('error', k, 'tt-account', { n: XL.len(S.name.trim()) }); });
    captionProblems().forEach(function (k) { add('error', k, 'tt-caption', { n: capLen }); });
    if (capLen > CONFIG.caption.rec && !(spark && capLen > CONFIG.caption.spark)) add('tip', 'capLong', 'tt-caption', { n: capLen });
    if (!spark && /(^|\s)[@#][^\s@#]/.test(cap)) add('tip', 'tags', 'tt-caption');
    if (spark) add('tip', 'spark', 'tt-caption');
    if (urlProblem()) add('error', 'badUrl', 'tt-dest-url'); else if (!S.url.trim()) add('tip', 'noUrl', 'tt-dest-url');
    if (S.cta === 'none') add('tip', 'noCta', 'tt-cta-select');
    if (S.photo && S.photo.mb * 1024 > CONFIG.photo.kb) add('error', 'photoKb', 'tt-logo-upload', { kb: number(S.photo.mb * 1024) });
    if (S.photo && side(S.photo) !== 'square') add('tip', 'photoShape', 'tt-logo-upload');
    if (items().length) add('tip', 'eye');
    return out;
  }

  /* ---------- form ---------- */
  var TEXT = { 'tt-caption': 'caption', 'tt-cta-select': 'cta', 'opt-adlang': 'lang', 'tt-dest-url': 'url', 'tt-account': 'name', 'tt-music': 'music', 'n-likes': 'likes', 'n-comments': 'comments', 'n-saves': 'saves', 'n-shares': 'shares' };
  var CHECK = { 'opt-engagement': 'nums', 'opt-safe': 'safe' }, drawnCards = null;
  function form() {
    var spark = S.type === 'spark', L = AD[S.lang], sel = id('tt-cta-select'), m = S.creative;
    if (!$('option[value=' + S.cta + ']', sel)) sel.appendChild(el('option', { value: S.cta, text: AD[PAGE_LANG].cta[S.cta] }));
    Object.keys(TEXT).forEach(function (k) { var n = id(k); if (n.value !== S[TEXT[k]]) n.value = S[TEXT[k]]; });
    Object.keys(CHECK).forEach(function (k) { id(k).checked = S[CHECK[k]]; });
    $$('input[name=tt-format]').forEach(function (n) { n.checked = n.value === S.format; });
    $$('input[name=tt-type]').forEach(function (n) { n.checked = n.value === S.type; });
    id('single-box').hidden = S.format !== 'single'; id('carousel-box').hidden = S.format === 'single';
    id('tt-drop-zone').hidden = !!m; id('creative-bar').hidden = !m;
    if (m) {
      id('creative-name').textContent = m.name || t('x.file');
      id('creative-info').textContent = [m.sample ? '' : weight(m), m.kind === 'video' && isFinite(m.dur) ? clock(Math.round(m.dur)) : '', m.w + ' × ' + m.h + ' px', XL.dec(shape(m))].filter(Boolean).join(' · ');
    }
    id('cards-drop').hidden = S.cards.length >= CONFIG.cards.max;
    if (drawnCards !== S.cards) {
      drawnCards = S.cards;
      XL.fill(id('cards'), S.cards.map(function (c, i) {
        var label = t('p.card', { i: i + 1 });
        return el('li', { class: 'tt-card' }, el('span', { class: 'tt-thumb', style: { backgroundImage: 'url("' + c.url + '")' } }),
          el('span', { class: 'tt-card-info' }, el('b', { text: label }), el('span', { text: c.w + ' × ' + c.h + ' · ' + weight(c) })),
          XL.moveButtons(i, S.cards.length, label, moveCard),
          el('button', { type: 'button', class: 'icon-btn', 'aria-label': XL.pair(t('remove'), label), text: '×', onclick: function () { removeCard(i); } }));
      }));
    }
    id('type-hint').textContent = t(spark ? 'f.sparkHint' : 'f.standardHint');
    id('caption-hint').textContent = t(spark ? 'f.captionSpark' : 'f.captionHint') + (XL.isWide(S.caption) ? ' ' + t('f.wide') : '');
    id('music-hint').textContent = t('f.musicHint', { label: spark ? L.sound : L.promo });
    id('nums-box').hidden = id('nums-note').hidden = !S.nums;
    id('photo-remove').hidden = !S.photo;
    XL.counter(id('tt-cap-count'), XL.len(S.caption.trim()), { rec: CONFIG.caption.rec, max: spark ? CONFIG.caption.spark : 0 });
    XL.counter(id('tt-name-count'), XL.len(S.name.trim()), { max: CONFIG.name.max });
    [['tt-account', 'name-err', nameProblems()[0], XL.len(S.name.trim())], ['tt-caption', 'caption-err', captionProblems()[0], XL.len(S.caption.trim())], ['tt-dest-url', 'url-err', urlProblem()]].forEach(function (f) {
      id(f[1]).textContent = f[2] ? t('c.' + f[2], { n: f[3] }) : '';
      if (f[2]) id(f[0]).setAttribute('aria-invalid', 'true'); else id(f[0]).removeAttribute('aria-invalid');
    });
    var goes = S.cta !== 'none' && XL.url(S.url);
    id('opens').hidden = !goes; id('opens-url').textContent = goes ? goes.href : '';
  }

  var draft = XL.draft('tiktok', function () { var d = JSON.stringify(data()); return d === EMPTY ? null : JSON.parse(d); }, function (d) { set(fromData(d)); });
  var EMPTY = JSON.stringify(data()), ready = false;
  function render() {
    form(); ad(); XL.checks(id('checks'), checks());
    if (ready && !client()) draft.save();
  }

  /* ---------- example, share, text, PNG ---------- */
  function example() {
    var old = S, next = Object.assign(blank(), { format: S.format, type: S.type, lang: S.lang, safe: S.safe, name: t('x.name'), caption: t(S.type === 'spark' ? 'x.capSpark' : 'x.cap'), cta: 'order_now', url: 'https://www.example.com/cold-brew' });
    if (S.format === 'carousel') next.cards = sampleCards(); else next.creative = sampleVideo();
    fail('creative-err'); fail('cards-err'); set(next); dropLater(old);
    XL.toast(t('p.example'), t('undo'), function () { set(old); });
  }
  function reset() {
    var old = S;
    fail('creative-err'); fail('cards-err'); fail('photo-err');
    XL.reset(function () { return old; }, set, blank()); dropLater(old);
  }
  function copyText() {
    var L = AD[S.lang], text = [['f.type', t('f.' + S.type)], ['f.name', S.name.trim()], ['f.caption', S.caption.trim()], ['f.cta', S.cta === 'none' ? '' : L.cta[S.cta]], ['f.url', S.url.trim()], ['f.music', S.music.trim()]]
      .filter(function (r) { return r[1]; }).map(function (r) { return XL.pair(t(r[0]), r[1]); }).join('\n');
    XL.copy(text).then(function () { XL.toast(t('p.copied')); }, function () { XL.save('tiktok-ad.txt', text); });
  }
  function png() {
    var m = items()[S.at], wait = clip && clip.seeking ? new Promise(function (ok) { clip.addEventListener('seeked', ok, { once: true }); }) : m && m.img ? m.img.decode() : Promise.resolve();
    wait.catch(function () { /* drawn without the picture */ }).then(function () {
      var copy = id('tt-phone').cloneNode(true), c = el('canvas', { width: 720, height: 1280, class: 'tt-media', style: { left: 0, top: 0, width: '360px', height: '640px' } });
      if (m && m.kind !== 'ghost') { paintFrame(c.getContext('2d'), 720, 1280, m); XL.fill($('.tt-creative', copy), c); }
      else if (m) XL.fill($('.tt-creative', copy), $$('.tt-slide', copy)[S.at]);
      $$('.tt-ph, .tt-empty > *', copy).forEach(function (n) { n.remove(); });         // no hints for the editor in the picture
      $$('[id]', copy).concat(copy).forEach(function (n) { n.removeAttribute('id'); });
      var host = document.body.appendChild(el('div', { class: 'tt-export', 'aria-hidden': 'true' }, copy, S.nums && el('p', { class: 'tt-export-note', text: t('p.nums') })));
      XL.png(host, 'tiktok-ad-preview.png').then(function () { host.remove(); });
    });
  }

  /* ---------- events ---------- */
  function on(x, type, fn) { (typeof x === 'string' ? id(x) : x).addEventListener(type, fn); }
  id('tt-cta-select').append.apply(id('tt-cta-select'), CONFIG.cta.map(function (k) { return el('option', { value: k, text: AD[PAGE_LANG].cta[k] }); }).concat(el('option', { value: 'none', text: t('f.noCta') })));
  id('opt-adlang').append.apply(id('opt-adlang'), Object.keys(AD).map(function (k) { return el('option', { value: k, text: AD[k].name, lang: k }); }));
  Object.keys(TEXT).forEach(function (k) { on(k, id(k).nodeName === 'SELECT' ? 'change' : 'input', function () { S[TEXT[k]] = id(k).value; render(); }); });
  Object.keys(CHECK).forEach(function (k) { on(k, 'change', function () { S[CHECK[k]] = id(k).checked; render(); if (k === 'opt-safe') XL.track('safe_area_toggle', { on: S.safe }); }); });
  $$('input[name=tt-format]').forEach(function (n) { on(n, 'change', function () { S.format = n.value; S.at = 0; render(); }); });
  $$('input[name=tt-type]').forEach(function (n) { on(n, 'change', function () { S.type = n.value; render(); XL.track('ad_type_view', { type: S.type }); }); });

  XL.dropzone(id('tt-drop-zone'), id('tt-creative-upload'), function (f, all) { addFiles(all); });
  XL.dropzone(id('cards-drop'), id('cards-upload'), function (f, all) { addFiles(all); });
  XL.dropzone($('.tt-photo'), id('tt-logo-upload'), function (f) {
    XL.image(f).then(function (m) { var old = S.photo; S.photo = m; fail('photo-err'); render(); drop(old); }, function (why) { fail('photo-err', why === 'read' ? 'image' : 'photo'); });
  });
  /* a file that misses the drop zone must not replace the page */
  on($('.tool-section'), 'dragover', function (e) { if (Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0) e.preventDefault(); });
  on($('.tool-section'), 'drop', function (e) { if (e.defaultPrevented || !e.dataTransfer.files.length) return; e.preventDefault(); addFiles(e.dataTransfer.files); });
  on(document, 'paste', function (e) {
    var f = Array.prototype.filter.call((e.clipboardData || {}).files || [], function (x) { return /^(image|video)\//.test(x.type); });
    if (f.length && !client() && !e.clipboardData.getData('text/plain')) { e.preventDefault(); addFiles(f); }
  });
  on('creative-replace', 'click', function () { id('tt-creative-upload').click(); });
  on('creative-remove', 'click', function () { var old = S.creative; S.creative = null; render(); drop(old); id('tt-creative-upload').focus(); });
  on('photo-remove', 'click', function () { var old = S.photo; S.photo = null; render(); drop(old); id('tt-logo-upload').focus(); });
  XL.sortable(id('cards'), '.tt-card', moveCard);

  on('tt-play', 'click', function () { if (!clip) return; if (clip.paused) { var p = clip.play(); if (p) p.catch(player); } else clip.pause(); });
  on('tt-mute', 'click', function () { if (clip) { clip.muted = !clip.muted; player(); } });
  on('tt-time', 'input', function () { if (clip) { clip.currentTime = +this.value; player(); } });
  on('tt-prev', 'click', function () { go(S.at - 1); });
  on('tt-next', 'click', function () { go(S.at + 1); });
  on(stage, 'keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && items().length > 1) { e.preventDefault(); go(S.at + d); } });
  var from = null;
  on(stage, 'pointerdown', function (e) { if (items().length > 1 && e.button === 0) { from = e.clientX; stage.setPointerCapture(e.pointerId); stage.firstChild.classList.add('tt-drag'); } });
  on(stage, 'pointermove', function (e) { if (from !== null) stage.firstChild.style.transform = 'translateX(' + (-360 * S.at + (e.clientX - from) / scale) + 'px)'; });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    on(stage, n, function (e) {
      if (from === null) return;
      var d = e.clientX - from; from = null; stage.firstChild.classList.remove('tt-drag');
      stage.firstChild.style.transform = 'translateX(' + -360 * S.at + 'px)';
      if (n === 'pointerup' && Math.abs(d) > 40) go(S.at + (d < 0 ? 1 : -1));
    });
  });

  on('btn-example', 'click', example);
  on('btn-reset', 'click', reset);
  on('btn-share', 'click', function () { XL.shareLink(data(), t('p.linkHint')); });
  on('btn-copy', 'click', copyText);
  on('btn-png-dl', 'click', png);

  /* the ad has a fixed size of 376 x 656 with its frame, this scales it to the space on the page */
  var scale = 1;
  function fit() { var w = id('tt-fit').clientWidth; if (!w) return; scale = w / 376; id('tt-phone').style.setProperty('--s', scale); safeArea(); }
  new ResizeObserver(fit).observe(id('tt-fit'));

  /* ---------- start ---------- */
  render(); fit();
  on(window, 'hashchange', function () { if (/^#v=?2/.test(location.hash)) location.reload(); });   // a shared link pasted into this tab
  XL.shared().then(function (r) {
    var old = r.legacy || (r.data && r.data._old && r.data), shared = r.data && !r.data._old ? fromData(r.data) : old && (old.acc || old.cap || old.url || old.cta || old.ct) ? fromOld(old) : null;
    ready = true;
    if (shared) { XL.clientView(render); set(shared); fit(); return; }
    if (old && hasLang(old.lang)) { S.lang = old.lang; render(); }
    if (r.broken) XL.toast(t('p.broken'), null, null, 6000);
    draft.offer();
  });
})();
