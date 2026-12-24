/* Meta Ads Preview Tool.
   One state object (S) and one render() for typing, shared links, the example, drafts, undo and reset.
   Platform facts sit in CONFIG. They are recommendations: counters turn amber, nothing is cut or blocked. */
(function () {
  'use strict';
  var $ = XL.$, $$ = XL.$$, el = XL.el, t = XL.t;

  /* ---------- platform facts ----------
     src = [who, checked, link]. 'third party' values are not confirmed in Ads Manager.
     minW, maxSec and the tolerance of the Right column come from third-party lists that quote Meta (Strike Social, Sprout Social, Jon Loomer).
     text, head, desc = [from, to] characters. */
  var GUIDE = 'https://www.facebook.com/business/ads-guide/update/', THIRD = ['third party', '2026-12', 'https://madgicx.com/facebook-ad-formats/'];
  var CONFIG = {
    places: {
      'fb-feed': { kind: 'feed', shows: ['brand', 'text', 'head', 'desc', 'cta', 'link'], size: [1440, 1800], text: [50, 150], head: [0, 27], tol: 0.03, minW: 600, maxSec: 14460, lines: 3, src: ['Meta Ads Guide', '2026-12', GUIDE + 'image/facebook-feed/outcome-sales/pixel'] },
      'fb-stories': { kind: 'tall', shape: ['9:16'], shows: ['brand', 'text', 'head', 'cta'], size: [1440, 2560], text: [0, 125], head: [0, 40], tol: 0.01, minW: 500, maxSec: 120, lines: 3, src: THIRD },
      'fb-reels': { kind: 'tall', shape: ['9:16'], shows: ['brand', 'text', 'head', 'cta'], size: [1440, 2560], text: [0, 40], head: [0, 55], tol: 0.01, minW: 500, lines: 1, src: THIRD },
      'fb-right': { kind: 'right', shape: ['1.91:1', '1:1'], shows: ['head', 'link'], size: [1080, 1080], head: [0, 40], tol: 0.03, minW: 254, src: THIRD },
      'ig-feed': { kind: 'feed', shows: ['ig', 'text', 'head', 'cta'], size: [1440, 1800], text: [0, 125], head: [0, 40], tol: 0.01, minW: 500, maxSec: 3600, lines: 3, src: ['Meta Ads Guide', '2026-12', GUIDE + 'image/instagram-feed'] },
      'ig-stories': { kind: 'tall', shape: ['9:16'], shows: ['ig', 'text', 'cta'], size: [1440, 2560], text: [0, 125], tol: 0.01, minW: 500, maxSec: 3600, lines: 3, src: ['Meta Ads Guide', '2026-12', GUIDE + 'image/instagram-story'] },
      'ig-reels': { kind: 'tall', shape: ['9:16'], shows: ['ig', 'text', 'cta'], size: [1440, 2560], text: [0, 44], tol: 0.01, minW: 500, maxSec: 900, lines: 1, src: ['Meta Ads Guide', '2026-12', GUIDE + 'image/instagram-reels'] }
    },
    fields: ['text', 'head', 'desc', 'cta', 'link', 'brand', 'ig'],
    carousel: { min: 2, max: 10, size: [1080, 1080], guides: { 'fb-feed': { text: [0, 80], head: [0, 20], desc: [0, 18] } }, src: ['Meta Ads Guide', '2026-12', GUIDE + 'carousel/facebook-feed'] },
    ratios: { '4:5': 4 / 5, '1:1': 1, '1.91:1': 1.91 },
    safe: { top: 14, bottom: 35, side: 6, disclaimer: 40, src: ['Meta Ads Guide, disclaimer: third party', '2026-12', GUIDE + 'image/instagram-reels'] },   // percent of the 9:16 creative
    image: { types: ['image/jpeg', 'image/png', 'image/webp'], maxMB: 30 },
    video: { types: ['video/mp4', 'video/quicktime', 'video/webm'], maxMB: 500 },
    variations: 5
  };
  var ORDER = Object.keys(CONFIG.places), GROUPS = ['texts', 'heads', 'descs'];
  var GRID = ORDER.filter(function (p) { return p !== 'fb-right'; }).concat('fb-right');   // one row per platform, the small one last
  var FIELD = { texts: ['pt', 'text'], heads: ['hl', 'head'], descs: ['desc', 'desc'] };

  /* ---------- labels inside the ad, in Meta's own terms ---------- */
  var CTA = ['learn_more', 'shop_now', 'sign_up', 'contact_us', 'subscribe', 'get_offer', 'get_quote', 'send_message', 'book_now', 'download', 'apply_now', 'order_now', 'see_menu', 'watch_more', 'listen_now', 'donate_now', 'get_directions', 'play_game'];
  var AD = {
    en: { name: 'English', ad: 'Sponsored', more: ['See more', 'more'], less: ['See less', 'less'], bar: ['Like', 'Comment', 'Share'], stat: ['{n} comments', '{n} shares'],
      cta: 'Learn more|Shop now|Sign up|Contact us|Subscribe|Get offer|Get quote|Send message|Book now|Download|Apply now|Order now|See menu|Watch more|Listen now|Donate now|Get directions|Play game' },
    de: { name: 'Deutsch', ad: 'Gesponsert', more: ['Mehr ansehen', 'mehr'], less: ['Weniger anzeigen', 'weniger'], bar: ['Gefällt mir', 'Kommentieren', 'Teilen'], stat: ['{n} Kommentare', '{n} Mal geteilt'],
      cta: 'Mehr dazu|Jetzt einkaufen|Registrieren|Kontaktiere uns|Abonnieren|Angebot erhalten|Angebot einholen|Nachricht senden|Jetzt buchen|Herunterladen|Jetzt bewerben|Jetzt bestellen|Speisekarte ansehen|Mehr ansehen|Jetzt anhören|Jetzt spenden|Route planen|Spiel spielen' },
    es: { name: 'Español', ad: 'Publicidad', more: ['Ver más', 'más'], less: ['Ver menos', 'menos'], bar: ['Me gusta', 'Comentar', 'Compartir'], stat: ['{n} comentarios', '{n} veces compartido'],
      cta: 'Más información|Comprar|Registrarte|Contactarnos|Suscribirte|Obtener oferta|Obtener presupuesto|Enviar mensaje|Reservar|Descargar|Enviar solicitud|Pedir ahora|Ver menú|Ver más|Escuchar ahora|Donar ahora|Cómo llegar|Jugar' },
    fr: { name: 'Français', ad: 'Sponsorisé', more: ['En voir plus', 'plus'], less: ['Voir moins', 'moins'], bar: ['J’aime', 'Commenter', 'Partager'], stat: ['{n} commentaires', '{n} partages'],
      cta: 'En savoir plus|Acheter|S’inscrire|Nous contacter|S’abonner|Obtenir l’offre|Obtenir un devis|Envoyer un message|Réserver|Télécharger|Postuler|Commander|Voir le menu|Voir plus|Écouter|Faire un don|Itinéraire|Jouer' },
    pt: { name: 'Português', ad: 'Patrocinado', more: ['Ver mais', 'mais'], less: ['Ver menos', 'menos'], bar: ['Curtir', 'Comentar', 'Compartilhar'], stat: ['{n} comentários', '{n} compartilhamentos'],
      cta: 'Saiba mais|Comprar agora|Cadastre-se|Fale conosco|Assinar|Obter oferta|Obter cotação|Enviar mensagem|Reservar agora|Baixar|Inscrever-se agora|Pedir agora|Ver cardápio|Assistir mais|Ouvir agora|Doar agora|Como chegar|Jogar' },
    ru: { name: 'Русский', ad: 'Реклама', more: ['Ещё', 'ещё'], less: ['Свернуть', 'свернуть'], bar: ['Нравится', 'Комментировать', 'Поделиться'], stat: ['Комментарии: {n}', 'Поделились: {n}'],
      cta: 'Подробнее|В магазин|Зарегистрироваться|Связаться с нами|Подписаться|Получить предложение|Узнать цену|Отправить сообщение|Забронировать|Скачать|Подать заявку|Заказать|Посмотреть меню|Смотреть ещё|Слушать|Сделать пожертвование|Проложить маршрут|Играть' },
    ar: { name: 'العربية', ad: 'مُموَّل', more: ['عرض المزيد', 'المزيد'], less: ['عرض أقل', 'أقل'], bar: ['أعجبني', 'تعليق', 'مشاركة'], stat: ['{n} تعليقًا', '{n} مشاركة'],
      cta: 'معرفة المزيد|تسوق الآن|تسجيل|اتصل بنا|اشتراك|الحصول على العرض|الحصول على عرض أسعار|إرسال رسالة|احجز الآن|تنزيل|قدّم الآن|اطلب الآن|عرض القائمة|مشاهدة المزيد|استمع الآن|تبرع الآن|الحصول على الاتجاهات|العب الآن' },
    zh: { name: '中文', ad: '赞助内容', more: ['展开', '更多'], less: ['收起', '收起'], bar: ['赞', '评论', '分享'], stat: ['{n} 条评论', '{n} 次分享'],
      cta: '了解详情|去逛逛|注册|联系我们|订阅|领取优惠|获取报价|发消息|立即预订|下载|立即申请|立即订购|查看菜单|观看更多|立即收听|立即捐款|获取路线|玩游戏' },
    ja: { name: '日本語', ad: '広告', more: ['もっと見る', '続きを読む'], less: ['閉じる', '閉じる'], bar: ['いいね！', 'コメントする', 'シェアする'], stat: ['コメント{n}件', 'シェア{n}件'],
      cta: '詳しくはこちら|購入する|登録する|お問い合わせ|購読する|オファーを入手|見積もりを依頼|メッセージを送信|予約する|ダウンロード|申し込む|注文する|メニューを見る|他の動画を見る|聴く|寄付する|道順を表示|ゲームをプレイ' },
    ko: { name: '한국어', ad: '광고', more: ['더 보기', '더 보기'], less: ['간략히 보기', '접기'], bar: ['좋아요', '댓글 달기', '공유하기'], stat: ['댓글 {n}개', '공유 {n}회'],
      cta: '더 알아보기|지금 구매하기|가입하기|문의하기|구독하기|혜택 받기|견적 받기|메시지 보내기|지금 예약하기|다운로드|지금 신청하기|지금 주문하기|메뉴 보기|동영상 더 보기|지금 듣기|기부하기|길 찾기|게임하기' }
  };
  Object.keys(AD).forEach(function (k) { AD[k].cta = AD[k].cta.split('|'); });
  var SAMPLE = { likes: 1248, comments: 86, shares: 35 };
  var PAGE_LANG = AD[XL.lang] ? XL.lang : 'en';

  /* ---------- state ---------- */
  var seq = 0;
  function mid() { return { x: 50, y: 50 }; }
  function newCard(o) { return Object.assign({ id: ++seq, h: '', d: '', u: '', pos: mid(), img: null }, o); }
  function fresh() {
    return {
      type: 'image', place: 'fb-feed', all: false,
      texts: [''], heads: [''], descs: [''], mix: { texts: 0, heads: 0, descs: 0 },
      cta: 'learn_more', lang: PAGE_LANG, url: '', dlink: '', brand: '', ig: '',
      ratio: '4:5', fit: { feed: 'crop', tall: 'crop', right: 'crop' }, pos: { feed: mid(), tall: mid(), right: mid() },
      dark: false, safe: true, disc: false, nums: false, domain: true,
      cards: [newCard(), newCard()], card: 0,
      image: null, imageTall: null, video: null, videoTall: null, logo: null
    };
  }
  var S = fresh();
  var MEDIA = ['image', 'imageTall', 'video', 'videoTall', 'logo'];
  var ui = { more: false, errs: {}, client: false, safeSent: true };   // what the visitor sees, never shared
  var play = { on: !matchMedia('(prefers-reduced-motion: reduce)').matches, muted: true, at: 0 };

  function snap() {
    var c = Object.assign({}, S, { mix: Object.assign({}, S.mix), fit: Object.assign({}, S.fit), pos: {} });
    GROUPS.forEach(function (g) { c[g] = S[g].slice(); });
    Object.keys(S.pos).forEach(function (k) { c.pos[k] = Object.assign({}, S.pos[k]); });
    c.cards = S.cards.map(function (k) { return Object.assign({}, k, { pos: Object.assign({}, k.pos) }); });
    return c;
  }
  function restore(s) { S = s; ui.more = false; ui.errs = {}; changed(); }
  /* a change that can be taken back from the toast */
  function undoable(msg, change) { var before = snap(); change(); changed(); XL.toast(t(msg), t('undo'), function () { restore(before); }); }

  /* ---------- questions about the state ---------- */
  function kind(p) { return CONFIG.places[p].kind; }
  function isCar() { return S.type === 'carousel'; }
  function inFeedCar(p) { return isCar() && kind(p) === 'feed'; }
  function shows(p, f) { return CONFIG.places[p].shows.indexOf(f) >= 0 && !(f === 'link' && inFeedCar(p)); }
  function guide(p, f) {
    var c = inFeedCar(p) && CONFIG.carousel.guides[p];
    return shows(p, f) ? (c && c[f]) || CONFIG.places[p][f] || null : null;
  }
  /* the recommended width of the placement, in the shape that is selected */
  function sizeOf(p) {
    var z = inFeedCar(p) ? CONFIG.carousel.size : CONFIG.places[p].size;
    return kind(p) === 'feed' && !isCar() ? [z[0], Math.round(z[0] / CONFIG.ratios[S.ratio])] : z;
  }
  function cardOf(id) { return S.cards.filter(function (c) { return c.id === id; })[0]; }
  /* a carousel only lives in the Feeds. Elsewhere card 1 is shown whole. */
  function fitOf(p) { return isCar() && !inFeedCar(p) ? 'fit' : S.fit[kind(p)]; }
  function mediaOf(p, i) {
    var tall = kind(p) === 'tall';
    if (isCar()) return S.cards[inFeedCar(p) ? (i === undefined ? S.card : i) : 0].img;
    if (S.type === 'video') return tall && S.videoTall || S.video;
    return tall && S.imageTall || S.image;
  }
  function posOf(p, i) { return isCar() ? S.cards[inFeedCar(p) ? (i === undefined ? S.card : i) : 0].pos : S.pos[kind(p)]; }
  function ratioOf(p, i) {
    var m;
    if (kind(p) === 'tall') return 9 / 16;
    if (kind(p) === 'right') { m = mediaOf(p, i); return m ? Math.max(1, Math.min(1.91, m.w / m.h)) : 1; }
    return inFeedCar(p) ? 1 : CONFIG.ratios[S.ratio];
  }
  function ratioName(p) {
    if (kind(p) === 'tall') return '9:16';
    var r = ratioOf(p);
    return local(Object.keys(CONFIG.ratios).filter(function (n) { return CONFIG.ratios[n] === r; })[0] || '1:1');
  }
  function local(ratio) { return ratio.replace('.', num(1.5)[1]); }   // 1.91:1 or 1,91:1
  /* part of the picture that a crop removes, and on which sides */
  function loss(m, r) { var k = m.w / m.h / r; return k > 1 ? { part: 1 - 1 / k, side: 'lr' } : { part: 1 - k, side: 'tb' }; }
  function cropped(p, i) {
    var m = mediaOf(p, i);
    if (!m || fitOf(p) !== 'crop') return null;
    var l = loss(m, ratioOf(p, i));
    return l.part > CONFIG.places[p].tol ? l : null;
  }
  function filled(g) { var a = []; S[g].forEach(function (x, i) { if (x.trim()) a.push(i); }); return a.length ? a : [0]; }
  function num(n, d) { return Number(n).toLocaleString(XL.lang, { maximumFractionDigits: d === undefined ? 1 : d }); }
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); return (s >= 3600 ? Math.floor(s / 3600) + ':' + ('0' + Math.floor(s % 3600 / 60)).slice(-2) : Math.floor(s / 60)) + ':' + ('0' + s % 60).slice(-2); }
  function chars(s) { return XL.chars(s).length; }
  function clean(v) { return v.trim().replace(/^https?:\/\//i, ''); }

  /* ---------- icons ---------- */
  var ICON = {
    like: 'M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.4-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3',
    comment: 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z',
    share: 'M15 4l6 6-6 6M21 10H9a6 6 0 0 0-6 6v4',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.7 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.7 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
    save: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
    globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2c3 3 4 6.5 4 10s-1 7-4 10M12 2c-3 3-4 6.5-4 10s1 7 4 10',
    close: 'M19 5 5 19M5 5l14 14',
    dots: 'M5 12h.01M12 12h.01M19 12h.01',
    up: 'M5 15l7-7 7 7', right: 'M9 5l7 7-7 7', left: 'M15 5l-7 7 7 7',
    camera: 'M22 18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3l2-3h6l2 3h3a2 2 0 0 1 2 2zM12 9.5a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
    user: 'M20 21a8 8 0 0 0-16 0M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
    link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
    image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
    video: 'M16 8l6-3v14l-6-3M4 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
    play: 'M7 4l13 8-13 8z', pause: 'M8 5v14M16 5v14',
    sound: 'M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14', mute: 'M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6'
  };
  function icon(name, size, w) {
    return el('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': w || 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, el('path', { d: ICON[name] }));
  }

  /* ---------- the ad cards ----------
     Every card is drawn 360px wide and scaled down, so text breaks at the same place on every screen.
     mode 'live': the open placement. 'thumb': the grid of all placements. 'file': an off-screen twin that
     measures where text folds and becomes the PNG. */
  function make(p, mode) {
    var c = CONFIG.places[p], fb = p.slice(0, 2) === 'fb', live = mode === 'live';
    var r = { p: p, kind: c.kind, fb: fb, mode: mode, n: {}, out: {}, frames: [], cards: [] }, n = r.n;
    function box(cls) { var d = el('div', { class: cls }); for (var i = 1; i < arguments.length; i++) XL.add(d, arguments[i]); return d; }
    function part(key, tag, cls) { return n[key] = el(tag, { class: cls, 'data-field': key }); }

    function top() {
      return box('mp-top', n.ava = el('span', { class: 'mp-ava', 'aria-hidden': 'true' }),
        box('mp-who', part('brand', 'div', 'mp-name'), box('mp-ad', n.ad = el('span'), fb && el('span', { class: 'mp-dot', text: '·' }), fb && icon('globe', 11, 2))),
        box('mp-acts', icon('dots', 20, 3), (fb || c.kind === 'tall') && !/reels/.test(p) && icon('close', 20, 2)));
    }
    function text() {
      n.more = el(live ? 'button' : 'span', { class: 'mp-more', type: live && 'button', onclick: live && function () { ui.more = !ui.more; render(); } });
      return n.text = el('p', { class: 'mp-text', 'data-field': 'text' }, n.user = el('b', { class: 'mp-user' }), n.body = el('span', { class: 'mp-body' }), n.more);
    }
    function counted(name, key) { return box('mp-count', icon(name, 26, 1.7), n[key] = el('span')); }
    function button(extra) { return n.cta = el('span', { class: 'mp-cta', 'data-field': 'cta' }, extra, n.ctaT = el('span')); }

    if (c.kind === 'feed') {
      var creative = isCar() ? strip(r, box, live) : frame(r, 0);
      if (fb) {
        r.root = box('mp-card', top(), text(), creative,
          !isCar() && (n.bar = box('mp-bar', box('mp-bar-t', part('link', 'div', 'mp-link'), part('head', 'div', 'mp-h'), part('desc', 'div', 'mp-d')), button())),
          n.stat = box('mp-stat', box('mp-react', el('i', { class: 'mp-r1' }, icon('like', 9, 3)), el('i', { class: 'mp-r2' }, icon('heart', 9, 3)), n.likes = el('span')), n.stats = el('span')),
          box('mp-row', n.b0 = el('span', {}, icon('like', 19), el('span')), n.b1 = el('span', {}, icon('comment', 19), el('span')), n.b2 = el('span', {}, icon('share', 19), el('span'))));
      } else {
        r.root = box('mp-card', top(), creative,
          n.bar = box('mp-igbar', part('head', 'div', 'mp-h'), button(), icon('right', 18, 2)),
          box('mp-icons', box('mp-count', icon('heart', 24), n.likes = el('span')), box('mp-count', icon('comment', 24), n.com = el('span')), box('mp-count', icon('send', 23), n.sha = el('span')),
            n.dots = box('mp-dots'), box('mp-end', icon('save', 24))),
          text());
      }
    } else if (c.kind === 'right') {
      r.root = box('mp-side', n.ad = box('mp-side-h'), box('mp-side-row', frame(r, 0), box('mp-side-t', part('head', 'div', 'mp-h'), part('link', 'div', 'mp-link'))));
    } else {
      var reels = /reels/.test(p), foot;
      n.safe = box('mp-safe', ['top', 'bottom', 'left', 'right'].map(function (s) { return n['safe-' + s] = el('div', { class: 'safe-' + s }, el('span')); }));
      if (!reels) foot = box('mp-foot', fb && part('head', 'div', 'mp-h'), text(), !fb && box('mp-chev', icon('up', 20, 2.4)), button(!fb && icon('link', 15, 2.2)));
      else if (fb) foot = box('mp-foot', top(), text(), n.panel = box('mp-panel', part('head', 'div', 'mp-h'), button()));
      else foot = box('mp-foot', top(), text(), button(icon('right', 16, 2.4)));
      r.root = box('mp-screen', frame(r, 0), box('mp-shade mp-shade-a'), box('mp-shade mp-shade-b'), n.safe,
        reels ? box('mp-reel-h', el('span', { text: 'Reels' }), icon(fb ? 'search' : 'camera', 24, 2)) : box('mp-prog', el('i')),
        !reels && top(), reels && box('mp-rail', counted(fb ? 'like' : 'heart', 'likes'), counted('comment', 'com'), counted(fb ? 'share' : 'send', 'sha'), icon('dots', 24, 3)),
        foot);
    }
    r.root.className += ' mp ' + (fb ? 'mp-fb ' : 'mp-ig ') + p;
    r.root.setAttribute('data-place', p);
    if (live) r.root.id = 'mock-' + p;
    return r;
  }

  /* one creative box: picture or video, empty state, crop by drag and arrow keys */
  function frame(r, i) {
    var b = { i: i, box: el('div', { class: 'mp-media' }), img: el(r.mode === 'file' ? 'canvas' : 'div', { class: 'mp-img' }) };
    b.w = r.kind === 'right' ? 136 : inFeedCar(r.p) && r.fb ? 268 : 360;
    b.box.appendChild(b.img);
    if (r.mode !== 'file') {
      b.empty = el(r.mode === 'live' ? 'button' : 'span', { class: 'mp-empty', type: r.mode === 'live' && 'button', onclick: r.mode === 'live' && function () { pickFor(r.p, i); } },
        b.eIcon = el('span'), b.eText = el('span'), b.eSize = el('small'));
      b.glyph = el('span', { class: 'mp-glyph', 'aria-hidden': 'true' }, icon('play', 30, 2));
      XL.add(b.box, [b.empty, b.glyph]);
    }
    if (r.mode === 'live') cropper(b, r);
    r.frames.push(b);
    return b.box;
  }

  function strip(r, box, live) {
    var view = box('mp-view'), line = r.n.line = box('mp-line');
    S.cards.forEach(function (k, i) {
      var c = { h: el('div', { class: 'mp-h', 'data-field': 'head' }), d: el('div', { class: 'mp-d', 'data-field': 'desc' }), cta: el('span', { class: 'mp-cta', 'data-field': 'cta' }) };
      r.cards.push(c);
      line.appendChild(box('mp-slide', frame(r, i), r.fb && box('mp-bar', box('mp-bar-t', c.h, c.d), c.cta)));
    });
    view.appendChild(line);
    if (!r.fb) view.appendChild(r.n.page = el('span', { class: 'mp-page' }));
    if (live) {
      r.n.view = view; view.setAttribute('role', 'group');
      r.n.prev = el('button', { type: 'button', class: 'mp-arrow mp-arrow-a', 'aria-label': t('card.prev'), onclick: function () { slide(S.card - 1); } }, icon('left', 18, 2.4));
      r.n.next = el('button', { type: 'button', class: 'mp-arrow mp-arrow-b', 'aria-label': t('card.next'), onclick: function () { slide(S.card + 1); } }, icon('right', 18, 2.4));
      XL.add(view, [r.n.prev, r.n.next]);
      swipe(view);
    }
    return view;
  }
  function slide(i) {
    i = Math.max(0, Math.min(S.cards.length - 1, i));
    if (i === S.card) return;
    S.card = i; changed();
    XL.say(t('card.n', { n: i + 1 }));
  }
  function swipe(view) {
    var x0 = null, moved = 0, rtl = function () { return S.lang === 'ar' ? -1 : 1; };
    view.addEventListener('pointerdown', function (e) { x0 = e.target.closest('.mp-arrow') ? null : e.clientX; });
    view.addEventListener('pointermove', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 8 && !view.hasPointerCapture(e.pointerId)) view.setPointerCapture(e.pointerId); });
    view.addEventListener('pointercancel', function () { x0 = null; });
    view.addEventListener('pointerup', function (e) {
      var d = x0 === null ? 0 : e.clientX - x0; x0 = null;
      if (Math.abs(d) > 30) { moved = Date.now(); slide(S.card - Math.sign(d) * rtl()); }
    });
    view.addEventListener('click', function (e) { if (Date.now() - moved < 300) { e.preventDefault(); e.stopPropagation(); } }, true);
    view.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d) { e.preventDefault(); slide(S.card + d * rtl()); }
    });
  }

  function cropper(b, r) {
    var s = null, clamp = function (v) { return Math.max(0, Math.min(100, v)); };
    b.box.addEventListener('pointerdown', function (e) {
      var axis = b.box.getAttribute('data-crop');
      if (!axis || isCar() || e.button || e.target.closest('button') || (e.pointerType === 'touch' && axis === 'y')) return;
      var m = mediaOf(r.p, b.i), q = b.box.getBoundingClientRect(), k = Math.max(q.width / m.w, q.height / m.h), p = posOf(r.p, b.i);
      s = { x: e.clientX, y: e.clientY, px: p.x, py: p.y, ox: m.w * k - q.width, oy: m.h * k - q.height };   // the picture follows the pointer 1:1
      b.box.setPointerCapture(e.pointerId);
    });
    b.box.addEventListener('pointermove', function (e) {
      if (!s) return;
      var p = posOf(r.p, b.i);
      if (s.ox > 1) p.x = clamp(s.px - (e.clientX - s.x) / s.ox * 100);
      if (s.oy > 1) p.y = clamp(s.py - (e.clientY - s.y) / s.oy * 100);
      changed();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { b.box.addEventListener(n, function () { s = null; }); });
    b.box.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: ['x', -5], ArrowRight: ['x', 5], ArrowUp: ['y', -5], ArrowDown: ['y', 5] }[e.key];
      if (!d || !b.box.getAttribute('data-crop') || isCar() || e.target !== b.box) return;
      e.preventDefault();
      var p = posOf(r.p, b.i); p[d[0]] = clamp(p[d[0]] + d[1]); changed();
    });
  }

  /* ---------- filling a card ---------- */
  function lineHeight(n) { return n._lh || (n._lh = parseFloat(getComputedStyle(n).lineHeight)); }
  function tidy(s) { return s.replace(/[\s.,;:\u2026]+$/, ''); }   // no "Friday...." in front of the dots
  /* Longest start of the text that still fits. set(s) puts a trial into the off-screen twin, ok() measures it. */
  function longest(text, most, set, ok) {
    var ch = XL.chars(text), lo = 0, hi = Math.min(ch.length, most), m;
    while (lo < hi) { m = Math.ceil((lo + hi) / 2); set(tidy(ch.slice(0, m).join(''))); if (ok()) lo = m; else hi = m - 1; }
    var s = ch.slice(0, lo).join(''), w = s.search(/\s\S*$/);
    if (ch[lo] && !/\s/.test(ch[lo]) && w > 0 && lo - w < 16) s = s.slice(0, w);   // end on a whole word when one is close
    return tidy(s);
  }
  function fitText(n, text, lines) {
    var max = lineHeight(n) * lines + 2, ok = function () { return n.offsetHeight <= max; }, set = function (s) { n.textContent = s + '…'; };
    n.hidden = false; n.textContent = text;
    return ok() ? text : longest(text, lines * 120, set, ok) + '…';
  }
  function foldText(r, text, lines, more) {
    var n = r.n, max = lineHeight(n.text) * lines + 2, ok = function () { return n.text.offsetHeight <= max; }, set = function (s) { n.body.textContent = s + '… '; };
    n.text.hidden = n.body.hidden = false; n.more.hidden = true; n.body.textContent = text;
    if (ok()) return null;
    n.more.hidden = false; n.more.textContent = more;
    return longest(text, lines * 140, set, ok);
  }

  function put(node, value, ph) {
    node.textContent = value || ph || '';
    node.classList.toggle('ph', !value && !!ph);
    node.hidden = !value && !ph;
  }

  /* src: the twin whose measured strings an on-screen card copies */
  function fill(r, src) {
    var p = r.p, n = r.n, L = AD[S.lang], file = r.mode === 'file', o = src ? src.out : r.out, car = inFeedCar(p);
    var one = isCar() ? S.cards[car ? S.card : 0] : null, ph = function (k) { return file ? '' : t('ph.' + k); }, side = r.fb ? 0 : 1;
    r.root.classList.toggle('dark', S.dark);
    r.root.setAttribute('dir', S.lang === 'ar' ? 'rtl' : 'ltr'); r.root.setAttribute('lang', S.lang);
    n.ad.textContent = L.ad;
    [n.bar, n.panel].forEach(function (x) { if (x) x.hidden = false; });   // hidden nodes cannot be measured

    if (n.cta) { n.ctaT.textContent = S.cta === 'none' ? '' : L.cta[CTA.indexOf(S.cta)]; n.cta.hidden = S.cta === 'none'; }
    if (n.brand) {
      var ig = S.ig.trim().replace(/^@/, ''), who = r.fb ? S.brand.trim() : ig || S.brand.trim();
      if (!src) o.who = who && fitText(n.brand, who, 1);
      put(n.brand, o.who, ph(r.fb ? 'brand' : 'ig'));
      if (n.user) put(n.user, r.fb || r.kind !== 'feed' ? '' : who || ph('ig'));
      avatar(n.ava, S.brand.trim() || ig);
    }
    if (n.text) {
      var full = S.texts[S.mix.texts] || '';
      if (!src) o.cut = full.trim() ? foldText(r, full, CONFIG.places[p].lines, L.more[side]) : null;
      var cut = o.cut !== null && o.cut !== undefined, open = ui.more && r.mode !== 'thumb';
      put(n.body, cut && !open ? o.cut + '… ' : full.trim() ? full + (cut ? ' ' : '') : '', ph('text'));
      n.more.hidden = !cut; n.more.textContent = cut ? (open ? L.less : L.more)[side] : '';
      if (n.more.tagName === 'BUTTON') n.more.setAttribute('aria-expanded', open);
      n.text.hidden = !full.trim() && file;
      n.text.classList.toggle('open', cut && open); r.root.classList.toggle('dim', cut && open);
    }
    if (n.head) {
      var head = (one ? one.h : S.heads[S.mix.heads] || '').trim();
      if (!src) o.head = head && fitText(n.head, head, r.kind === 'right' ? 3 : 2);
      put(n.head, o.head, ph('head'));
    }
    if (n.desc) {
      var desc = (S.descs[S.mix.descs] || '').trim();
      if (!src) o.desc = desc && fitText(n.desc, desc, 1);
      put(n.desc, o.desc, ph('desc'));
    }
    if (n.link) {
      var link = p === 'fb-feed' && !S.domain ? '' : clean(S.dlink) || XL.domain(S.url);
      if (!src) o.link = link && fitText(n.link, link, 1);
      put(n.link, o.link, p === 'fb-feed' && !S.domain ? '' : ph('link'));
    }
    if (n.panel) n.panel.hidden = n.head.hidden && n.cta.hidden;
    if (n.bar) n.bar.hidden = r.fb ? n.head.hidden && n.desc.hidden && n.link.hidden && n.cta.hidden : n.head.hidden && n.cta.hidden;
    if (p === 'ig-feed') n.bar.classList.toggle('solo', n.head.hidden);

    var show = function (v) { return S.nums ? Number(v).toLocaleString(S.lang) : ''; };
    if (n.likes) n.likes.textContent = show(SAMPLE.likes);
    if (n.com) { n.com.textContent = show(SAMPLE.comments); n.sha.textContent = show(SAMPLE.shares); }
    if (n.stat) {
      n.stat.hidden = !S.nums;
      n.stats.textContent = L.stat[0].replace('{n}', SAMPLE.comments) + '  ' + L.stat[1].replace('{n}', SAMPLE.shares);
      [0, 1, 2].forEach(function (i) { n['b' + i].lastChild.textContent = L.bar[i]; });
    }
    if (n.safe) safeZones(r);
    if (car) {
      r.cards.forEach(function (c, i) {
        var k = S.cards[i];
        if (!r.fb) return;
        c.cta.textContent = S.cta === 'none' ? '' : L.cta[CTA.indexOf(S.cta)]; c.cta.hidden = S.cta === 'none';
        if (!src) { o['h' + i] = k.h.trim() && fitText(c.h, k.h.trim(), 2); o['d' + i] = k.d.trim() && fitText(c.d, k.d.trim(), 1); }
        put(c.h, o['h' + i], ph('head')); put(c.d, o['d' + i], ph('desc'));
      });
      var w = r.fb ? 270 : 360, gap = r.fb ? 8 : 0, max = r.fb ? 24 + S.cards.length * (w + gap) - gap - 360 : 1e6;
      n.line.style.transform = 'translateX(' + (S.lang === 'ar' ? 1 : -1) * Math.min(max, S.card * (w + gap)) + 'px)';
      if (n.view) n.view.setAttribute('aria-label', t('card.n', { n: S.card + 1 }) + ' / ' + S.cards.length);
      if (n.page) n.page.textContent = (S.card + 1) + '/' + S.cards.length;
      if (n.prev) { n.prev.hidden = S.card === 0; n.next.hidden = S.card === S.cards.length - 1; }
    }
    if (n.dots) XL.fill(n.dots, car ? S.cards.map(function (k, i) { return el('i', { class: i === S.card ? 'on' : '' }); }) : null);
    r.frames.forEach(function (b) { fillFrame(r, b); });
  }

  function avatar(n, name) {
    n.style.backgroundImage = S.logo ? 'url("' + S.logo.url + '")' : '';
    if (S.logo || !name) XL.fill(n, S.logo ? null : icon('user', 20, 2)); else n.textContent = XL.chars(name)[0].toUpperCase();
  }

  function safeZones(r) {
    var z = CONFIG.safe, low = S.disc && /reels/.test(r.p) ? z.disclaimer : z.bottom, m = mediaOf(r.p), own = m && loss(m, 9 / 16).part <= 0.01;
    var W = own ? m.w : 1440, H = own ? m.h : 2560, n = r.n;
    n.safe.hidden = !S.safe; n.safe.setAttribute('dir', 'ltr');
    n['safe-top'].style.height = z.top + '%'; n['safe-bottom'].style.height = low + '%';
    ['left', 'right'].forEach(function (s) { var d = n['safe-' + s]; d.style.width = z.side + '%'; d.style.top = z.top + '%'; d.style.bottom = low + '%'; d.firstChild.textContent = z.side + '% · ' + Math.round(W * z.side / 100) + ' px'; });
    n['safe-top'].firstChild.textContent = z.top + '% · ' + Math.round(H * z.top / 100) + ' px';
    n['safe-bottom'].firstChild.textContent = low + '% · ' + Math.round(H * low / 100) + ' px';
  }

  function fillFrame(r, b) {
    var m = mediaOf(r.p, b.i), fit = fitOf(r.p), pos = posOf(r.p, b.i), ratio = ratioOf(r.p, b.i), at = pos.x + '% ' + pos.y + '%';
    b.h = r.kind === 'tall' ? 640 : Math.round(b.w / ratio);
    if (r.kind !== 'tall') b.box.style.height = b.h + 'px';
    if (r.mode === 'file') return;   // painted right before the export, see expose()
    b.box.style.background = m && fit === 'fit' ? (m.kind === 'video' ? '#000' : 'linear-gradient(' + m.top + ',' + m.bottom + ')') : '';
    b.img.style.backgroundImage = m && m.kind === 'image' ? 'url("' + m.url + '")' : '';
    b.img.style.backgroundSize = fit === 'fit' ? 'contain' : 'cover'; b.img.style.backgroundPosition = at;
    video(r, b, m && m.kind === 'video' ? m : null);
    if (b.v) { b.v.style.objectFit = fit === 'fit' ? 'contain' : 'cover'; b.v.style.objectPosition = at; }
    b.empty.hidden = !!m;
    if (!m) {
      var isVid = S.type === 'video';
      XL.fill(b.eIcon, icon(isVid ? 'video' : 'image', 30, 1.5)); b.eText.textContent = ui.client ? t('addReceived') : t(isVid ? 'addVideo' : 'addImage'); b.eSize.textContent = sizeOf(r.p).join(' × ');
    }
    if (r.mode !== 'live') return;
    var l = m && fit === 'crop' && loss(m, ratio), axis = l && l.part > 0.004 && !isCar() ? (l.side === 'lr' ? 'x' : 'y') : '';
    if (axis && !ui.client) { b.box.setAttribute('data-crop', axis); b.box.tabIndex = 0; b.box.setAttribute('role', 'group'); b.box.setAttribute('aria-label', t('cropKeys')); }
    else ['data-crop', 'tabindex', 'role', 'aria-label'].forEach(function (a) { b.box.removeAttribute(a); });
  }
  /* The PNG library draws CSS backgrounds at 1x and ignores object-fit. So the twin gets a 2x canvas with the same geometry as the screen. */
  function expose(r, pics) {
    function onto(c, w, h, src, fit, pos, top, bottom) {
      var x, g, k, W, H; c.width = w * 2; c.height = h * 2; x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      if (!src) return;
      if (fit === 'fit') { g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, top || '#000'); g.addColorStop(1, bottom || '#000'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); }
      k = Math[fit === 'fit' ? 'min' : 'max'](c.width / src.width, c.height / src.height); W = src.width * k; H = src.height * k;
      x.drawImage(src, (c.width - W) * pos.x / 100, (c.height - H) * pos.y / 100, W, H);
    }
    r.frames.forEach(function (b) { var m = mediaOf(r.p, b.i); onto(b.img, b.w, b.h, m && pics[m.url], fitOf(r.p), posOf(r.p, b.i), m && m.top, m && m.bottom); });
    if (r.n.ava && S.logo && pics[S.logo.url]) { var c = el('canvas', { class: 'mp-img' }), d = r.fb ? 40 : 34; onto(c, d, d, pics[S.logo.url], 'crop', mid()); r.n.ava.style.backgroundImage = ''; XL.fill(r.n.ava, c); }
  }

  /* ---------- video ---------- */
  function startAt(v) { return Math.min(play.at || 0.01, isFinite(v.duration) ? Math.max(0, v.duration - 0.05) : 1e9); }
  function drop(v) { if (!v) return; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }
  function video(r, b, m) {
    if (b.v && (!m || b.v._url !== m.url)) { drop(b.v); b.v = null; }
    if (m && !b.v) {
      var v = b.v = el('video', { class: 'mp-video', playsinline: true, loop: true, preload: 'auto', tabindex: '-1', 'aria-hidden': 'true' });
      v.muted = true; v._url = m.url; v.src = m.url;
      v.addEventListener('loadedmetadata', function () { v.currentTime = startAt(v); go(v); });
      v.addEventListener('timeupdate', function () { if (v === videos()[0]) { play.at = v.currentTime; $('#v-time').textContent = clock(v.currentTime) + ' / ' + clock(v.duration); } });
      b.box.insertBefore(v, b.empty);
    }
    if (b.v) { b.v.muted = play.muted || r.mode !== 'live'; }
    b.glyph.hidden = !b.v || play.on;
  }
  function videos() { return $$('video', stage); }
  function go(v) {
    if (!play.on) return v.pause();
    var w = v.play();
    if (w) w.catch(function (e) { if (e && e.name === 'NotAllowedError') { play.on = false; videoBar(); } });
  }
  function videoBar() {
    var on = S.type === 'video' && shown.some(function (r) { return r.frames[0].v; });
    $('#video-bar').hidden = !on;
    XL.fill($('#v-play'), icon(play.on ? 'pause' : 'play', 15, 2.2), t(play.on ? 'video.pause' : 'video.play'));
    XL.fill($('#v-mute'), icon(play.muted ? 'mute' : 'sound', 16, 2), t(play.muted ? 'video.unmute' : 'video.mute'));
    shown.forEach(function (r) { r.frames.forEach(function (b) { if (b.glyph) b.glyph.hidden = !b.v || play.on; }); });
  }
  /* a file as something a canvas can paint: the picture, or the video frame on screen right now */
  function source(m) {
    if (m.kind === 'image') return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = m.url; });
    return new Promise(function (ok) {
      var v = videos().filter(function (x) { return x._url === m.url && x.readyState > 1; })[0], own = !v, done = false;
      function shot() {
        if (done) return; done = true;
        var k = Math.min(1, 1440 / v.videoWidth), c = el('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
        if (own) drop(v);
        ok(c);
      }
      if (!own) return shot();
      v = document.createElement('video'); v.muted = true; v.preload = 'auto';
      v.onloadeddata = function () { v.onseeked = shot; v.currentTime = startAt(v); };
      v.onerror = function () { done = true; ok(null); };
      setTimeout(function () { if (!done && v.videoWidth) shot(); else if (!done) { done = true; ok(null); } }, 4000);
      v.src = m.url;
    });
  }

  /* ---------- drawing the stage ---------- */
  var stage = $('#stage'), wide = matchMedia('(min-width: 861px)'), shown = [], twins = {}, drawn = '';
  var sheet = el('div', { class: 'mp-sheet', 'aria-hidden': 'true' }, el('p', { class: 'mp-mock', text: t('mockup') }));
  document.body.appendChild(sheet);
  function shapeKey() { return S.type === 'carousel' ? 'c' + S.cards.map(function (k) { return k.id; }).join() : 'one'; }
  function twin(p) {
    var r = twins[p], k = shapeKey();
    if (!r || r.key !== k) {
      var cell = r ? r.cell : el('div', { class: 'mp-cell', 'data-place': p }, el('p', { class: 'mp-cap', text: t('place')[p] }));
      if (r) r.root.remove(); else sheet.insertBefore(cell, sheet.lastChild);
      r = twins[p] = make(p, 'file'); r.key = k; r.cell = cell; cell.style.order = ORDER.indexOf(p); cell.appendChild(r.root);
    }
    return r;
  }
  function draw() {
    var key = (S.all ? 'all' : S.place) + shapeKey(), list = S.all ? GRID : [S.place];
    if (key !== drawn) {
      shown.forEach(function (r) { r.frames.forEach(function (b) { drop(b.v); }); });
      stage.classList.toggle('all', S.all);
      XL.fill(stage);
      shown = list.map(function (p) {
        var r = make(p, S.all ? 'thumb' : 'live');
        r.holder = el('div', { class: 'mp-holder' }, r.root);
        if (S.all) { r.holder.inert = true; r.holder.setAttribute('aria-hidden', 'true'); }
        stage.appendChild(S.all ? el('div', { class: 'mt-thumb' }, r.holder, el('button', { type: 'button', class: 'mt-open', 'data-place': p, text: t('place')[p], onclick: function () { openPlace(p); $('#tab-' + p).focus({ preventScroll: true }); } }), r.chips = el('span', { class: 'mt-chips' })) : r.holder);
        return r;
      });
      drawn = key;
    }
    shown.forEach(function (r) { var tw = twin(r.p); fill(tw); fill(r, tw); });
    videoBar();
    size();
  }
  /* scale the 360px cards to the room there is */
  function size() {
    var room = stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft || 0);
    if (room <= 0) return;
    shown.forEach(function (r) {
      var h = r.root.offsetHeight, s;
      if (S.all) s = r.holder.clientWidth / 360;
      else {
        s = Math.min(room / 360, r.kind === 'tall' ? 0.95 : 1);
        if (wide.matches && !ui.client && r.kind !== 'right') s = Math.min(s, Math.max(r.kind === 'tall' ? 0.72 : 0.8, (window.innerHeight - 250 - stage.offsetTop) / h));   // the pane sticks: ad, notes and buttons fit one screen
        r.holder.style.width = 360 * s + 'px';
      }
      r.root.style.transform = 'scale(' + s + ')';
      r.holder.style.height = h * s + 'px';
    });
  }

  /* ---------- form ---------- */
  function read(k) {
    var a = k.split('.');
    if (a[0] === 'cards') return (cardOf(+a[1]) || {})[a[2]];
    return a.length > 1 ? S[a[0]][a[1] - 1] : S[k];
  }
  function write(k, v) {
    var a = k.split('.');
    if (a[0] === 'cards') { var c = cardOf(+a[1]); c[a[2]] = v; S.card = S.cards.indexOf(c); }
    else if (a.length > 1) { S[a[0]][a[1] - 1] = v; S.mix[a[0]] = a[1] - 1; }
    else S[k] = v;
  }
  function form() {
    var car = isCar(), tallSlot = car ? '' : S.type + 'Tall', p = S.place;
    cardEditor();
    $$('[data-k]').forEach(function (f) {
      var v = read(f.getAttribute('data-k'));
      if (f.type === 'checkbox') f.checked = !!v;
      else if (f.type === 'radio') f.checked = f.value === v;
      else if (f.value !== (v || '')) f.value = v || '';
    });
    GROUPS.forEach(function (g) {
      for (var i = 1; i <= CONFIG.variations; i++) {
        var box = $('#' + FIELD[g][0] + '-group-' + i);
        box.hidden = i > S[g].length;
        $('.num', box).hidden = S[g].length < 2; $('.mt-x', box).hidden = S[g].length < 2;
      }
      $('#add-' + g).hidden = S[g].length >= CONFIG.variations;
      $('#vars-' + g).hidden = car && g !== 'texts';
    });
    $('#car-copy').hidden = !car;
    $('#slot-image').hidden = S.type !== 'image'; $('#slot-video').hidden = S.type !== 'video'; $('#slot-carousel').hidden = !car;
    $('#tall-panel').hidden = car; $('#slot-imageTall').hidden = tallSlot !== 'imageTall'; $('#slot-videoTall').hidden = tallSlot !== 'videoTall';
    MEDIA.forEach(function (k) { slot($('#slot-' + k), S[k], ui.errs[k], function () { undoable('removed', function () { S[k] = null; }); }); });
    var bad = S.url.trim() && !XL.url(S.url), url = $('#dest-url');
    $('#url-err').textContent = bad ? t('check.badUrl') : '';
    if (bad) url.setAttribute('aria-invalid', 'true'); else url.removeAttribute('aria-invalid');

    platformTabs.set(S.all ? 'all' : p.slice(0, 2), true);
    ['fb', 'ig'].forEach(function (x) { $('#tabs-' + x).hidden = S.all || p.slice(0, 2) !== x; if (p.slice(0, 2) === x) placeTabs[x].set(p, true); });
    stage.setAttribute('aria-labelledby', S.all ? 'tab-all' : 'tab-' + p);
    stage.classList.toggle('dark', S.dark);

    var tall = S.all || kind(p) === 'tall', pos = !S.all && cropAxis();
    $('#opt-ratio').hidden = S.all || kind(p) !== 'feed' || car;
    $('#opt-fit').hidden = S.all || !mediaOf(p) || (car && !inFeedCar(p));
    $$('#opt-fit input').forEach(function (f) { f.checked = f.value === S.fit[kind(p)]; });
    $('#row-pos').hidden = !pos;
    if (pos) $('#opt-pos').value = Math.round(posOf(p)[pos]);
    $('#row-safe').hidden = !tall; $('#row-disc').hidden = !(S.safe && (S.all || /reels/.test(p)));
    $('#png-safe').hidden = !(tall && S.safe);
    counters(); mixBar(); notes();
  }
  function cropAxis() {
    var m = mediaOf(S.place), l = m && fitOf(S.place) === 'crop' && loss(m, ratioOf(S.place));
    return l && l.part > 0.004 ? (l.side === 'lr' ? 'x' : 'y') : '';
  }

  function count(node, text, g) {
    var n = chars(text), over = !!g && n > g[1];
    node.textContent = g ? t('count.rec', { n: n, max: g[1] }) : t('count.only', { n: n });
    node.classList.toggle('warn', over);
  }
  function guideText(p, f) {
    var g = guide(p, f), v = { place: t('place')[p] };
    if (!shows(p, f)) return t('guide.hidden', v);
    return g ? t(g[0] ? 'guide.range' : 'guide.max', { place: v.place, min: g[0], max: g[1] }) : t('guide.none', v);
  }
  function counters() {
    GROUPS.forEach(function (g) {
      var f = FIELD[g];
      for (var i = 1; i <= CONFIG.variations; i++) {
        $('#' + f[0] + '-hint-' + i).textContent = guideText(S.place, f[1]);
        count($('#' + f[0] + '-count-' + i), S[g][i - 1] || '', guide(S.place, f[1]));
      }
    });
    S.cards.forEach(function (c) {
      var li = $('#card-' + c.id);
      if (li) { count($('.c-h', li), c.h, guide(S.place, 'head')); count($('.c-d', li), c.d, guide(S.place, 'desc')); }
    });
  }

  /* ---------- text combinations ---------- */
  function mixGroups() { return isCar() ? ['texts'] : GROUPS; }
  function mixSize() { return mixGroups().reduce(function (n, g) { return n * filled(g).length; }, 1); }
  function mixIndex() { var k = 1, i = 0; mixGroups().forEach(function (g) { var f = filled(g); i += Math.max(0, f.indexOf(S.mix[g])) * k; k *= f.length; }); return i; }
  function mixTo(i) {
    var n = mixSize(); i = (i % n + n) % n;
    mixGroups().forEach(function (g) { var f = filled(g); S.mix[g] = f[i % f.length]; i = Math.floor(i / f.length); });
    ui.more = false; changed(); XL.say(mixLabel());
  }
  function mixLabel() { return t(isCar() ? 'mixCar' : 'mix', { t: S.mix.texts + 1, h: S.mix.heads + 1, d: S.mix.descs + 1 }); }
  function mixBar() { $('#mix').hidden = mixSize() < 2; $('#mix-label').textContent = mixLabel(); }

  function notes() {
    var p = S.place, name = t('place')[p], list = CONFIG.fields.filter(function (f) { return !shows(p, f); }).map(function (f) { return t('field')[f]; });
    $('#hidden-note').textContent = S.all ? t('openOne') : t('hidden', { place: name, list: list.join(', ') }) + (isCar() && !inFeedCar(p) ? ' ' + t('hiddenCar') : '');
    $('#hidden-note').hidden = ui.client && !S.all;
    $('#size-hint').textContent = t('size', { place: name, size: sizeOf(p).join(' × '), ratio: (inFeedCar(p) ? ['1:1'] : kind(p) === 'feed' ? [S.ratio] : CONFIG.places[p].shape).map(local).join(' – ') });
  }

  /* ---------- files ---------- */
  function bytes(m) { return num(Math.max(0.01, m.mb), m.mb < 1 ? 2 : 1); }
  function info(m) { return t(m.kind === 'video' ? 'fileVideo' : 'file', { w: m.w, h: m.h, mb: bytes(m), s: clock(m.dur) }); }
  function slot(box, m, err, onremove) {
    var zone = $('.dropzone', box), bar = $('.filebar', box), key = (m && m.url) || '';
    zone.hidden = !!m; bar.hidden = !m;
    $('.err', box).textContent = err || '';
    if (bar._key === key) return;
    bar._key = key;
    XL.fill(bar, m && [
      el('span', { class: 'mt-file' }, el('span', { class: 'mt-pic', style: m.kind === 'image' ? { backgroundImage: 'url("' + m.url + '")' } : {} }, m.kind === 'video' && icon('video', 18)),
        el('span', { class: 'mt-meta' }, el('b', { text: m.name }), el('span', { text: info(m) }))),
      el('button', { type: 'button', class: 'btn-quiet', text: t('replace'), onclick: function () { $('input', zone).click(); } }),
      el('button', { type: 'button', class: 'btn-quiet', text: t('remove'), onclick: function () { onremove(); $('input', zone).focus(); } })]);
  }
  /* big photos get a smaller copy for the preview; the checks keep the real size */
  function prepare(m) {
    return new Promise(function (ok) {
      var im = new Image(), k = Math.min(1, 1600 / Math.min(m.w, m.h));
      im.onload = function () {
        var s = el('canvas'), x = s.getContext('2d', { willReadFrequently: true }); s.width = 4; s.height = 8;
        x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 8); x.drawImage(im, 0, 0, 4, 8);
        var tone = function (y) { var d = x.getImageData(0, y, 4, 1).data, a = [0, 0, 0]; for (var i = 0; i < 16; i++) if (i % 4 < 3) a[i % 4] += d[i] / 4; return 'rgb(' + a.map(Math.round).join(',') + ')'; };
        m.top = tone(0); m.bottom = tone(7);
        if (k === 1) return ok(m);
        var c = el('canvas'); c.width = Math.round(m.w * k); c.height = Math.round(m.h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        XL.blob(c, m.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.9).then(function (b) { URL.revokeObjectURL(m.url); m.url = URL.createObjectURL(b); ok(m); }, function () { ok(m); });
      };
      im.onerror = function () { m.top = m.bottom = '#e4e6eb'; ok(m); };
      im.src = m.url;
    });
  }
  function animated(file) { return file.type !== 'image/webp' ? Promise.resolve(false) : file.slice(0, 32).arrayBuffer().then(function (b) { var a = new Uint8Array(b); return a[15] === 88 && !!(a[20] & 2); }); }   // VP8X header, animation flag
  function openFile(file) {
    var vid = /^video\//.test(file.type) || /\.mov$/i.test(file.name || ''), o = CONFIG[vid ? 'video' : 'image'];
    if (vid && !file.type) file = new File([file], file.name, { type: 'video/quicktime' });
    return (vid ? XL.video(file, o) : XL.image(file, o)).then(function (m) {
      m.kind = vid ? 'video' : 'image';
      if (vid) return m;
      return animated(file).then(function (a) { if (a) { XL.free(m); throw 'anim'; } return prepare(m); });
    }).catch(function (e) { throw t('err.' + (vid ? 'v' : '') + (typeof e === 'string' ? e : 'read'), { mb: num(file.size / 1048576) }); });
  }
  var opened = [];
  /* object URLs are released once nothing can bring the file back, undo included */
  var sweep = XL.debounce(function () {
    var used = MEDIA.map(function (k) { return S[k]; }).concat(S.cards.map(function (c) { return c.img; }));
    opened = opened.filter(function (m) { if (used.indexOf(m) >= 0) return true; XL.free(m); return false; });
  }, 12000);
  /* key: a slot name, or the id of a carousel card */
  function add(file, key) {
    if (!file) return;
    var still = key === 'logo' || typeof key === 'number', slotKey = typeof key === 'number' ? 'card' + key : key;
    return openFile(file).then(function (m) {
      opened.push(m);
      if (still && m.kind === 'video') throw t('err.type');
      delete ui.errs[slotKey];
      if (key === 'logo') S.logo = m;
      else if (still) { var card = cardOf(key); if (card) { card.img = m; card.pos = mid(); S.card = S.cards.indexOf(card); } }
      else {   // a video dropped on the image slot switches the format, and the other way round
        var tall = /Tall$/.test(key); S.type = m.kind; S[m.kind + (tall ? 'Tall' : '')] = m;
        S.pos.tall = mid(); if (!tall) { S.pos.feed = mid(); S.pos.right = mid(); }
        if (m.kind === 'video') play.at = 0;
      }
      if (key !== 'logo') XL.track('creative_added', { type: m.kind });
      changed();
    }).catch(function (msg) { ui.errs[slotKey] = msg = String(msg); changed(); if ($('.pane-edit').offsetParent) XL.say(msg); else XL.toast(msg, null, null, 7000); });
  }
  function pickFor(p, i) {
    var input = $('#stage-upload'), tall = kind(p) === 'tall';
    input.onchange = function () {
      var f = input.files[0]; input.value = '';
      add(f, isCar() ? S.cards[inFeedCar(p) ? i : 0].id : S.type + (tall && S[S.type] ? 'Tall' : ''));
    };
    input.click();
  }

  /* ---------- carousel cards ---------- */
  function cardEditor() {
    var list = $('#cards'), key = S.cards.map(function (c) { return c.id; }).join(), n = S.cards.length;
    if (list._key !== key) {
      list._key = key;
      XL.fill(list, S.cards.map(function (c, i) {
        var label = t('card.n', { n: i + 1 }), id = 'card-' + c.id;
        var input = el('input', { type: 'file', accept: CONFIG.image.types.join(), 'aria-label': XL.pair(label, t('card.img')) });
        var zone = el('div', { class: 'dropzone' }, el('strong', { text: t('card.img') }), input);
        var box = el('div', { class: 'mt-slot' }, zone, el('div', { class: 'filebar', hidden: true }), el('p', { class: 'err', role: 'status' }));
        XL.dropzone(box, input, function (f) { add(f, c.id); });
        function field(k, name, cls) { return el('div', { class: 'field' }, el('label', { for: id + '-' + k, text: name }), el('input', { type: 'text', id: id + '-' + k, 'data-k': 'cards.' + c.id + '.' + k, autocomplete: 'off', inputmode: k === 'u' && 'url', placeholder: k === 'u' && 'https://www.example.com/shop', 'aria-describedby': cls && id + '-' + k + '-n' }), cls && el('div', { class: 'hint-row' }, el('span', { class: 'counter ' + cls, id: id + '-' + k + '-n' }))); }
        return el('li', { class: 'mt-card', id: id },
          el('div', { class: 'mt-card-h' }, XL.moveButtons(i, n, label, moveCard), el('strong', { text: label }),
            el('button', { type: 'button', class: 'mt-x', 'aria-label': XL.pair(t('duplicate'), label), text: t('duplicate'), disabled: n >= CONFIG.carousel.max, onclick: function () { copyCard(c); } }),
            el('button', { type: 'button', class: 'mt-x', 'aria-label': XL.pair(t('remove'), label), text: t('remove'), disabled: n <= CONFIG.carousel.min, onclick: function () { cutCard(c); } })),
          box, el('div', { class: 'row-2' }, field('h', t('field.head'), 'c-h'), field('d', t('field.desc'), 'c-d')), field('u', t('card.url')));
      }));
    }
    S.cards.forEach(function (c) { slotFor(c); });
    $('#btn-add-card').disabled = n >= CONFIG.carousel.max;
  }
  function slotFor(c) { slot($('#card-' + c.id + ' .mt-slot'), c.img, ui.errs['card' + c.id], function () { undoable('removed', function () { cardOf(c.id).img = null; }); }); }
  function moveCard(from, to) {
    var id = S.cards[from].id;
    if (!XL.move(S.cards, from, to)) return;
    S.card = to; changed();
    var b = $$('#card-' + id + ' .icon-btn'), k = to > from ? 1 : 0;
    (b[k].disabled ? b[1 - k] : b[k]).focus();
    XL.say(t('card.n', { n: to + 1 }));
  }
  function copyCard(c) {
    if (S.cards.length >= CONFIG.carousel.max) return;
    c = cardOf(c.id);
    var i = S.cards.indexOf(c) + 1, n = newCard({ h: c.h, d: c.d, u: c.u, img: c.img, pos: Object.assign({}, c.pos) });
    S.cards.splice(i, 0, n); S.card = i; changed(); $('#card-' + n.id + '-h').focus();
  }
  function cutCard(c) {
    undoable('removed', function () { delete ui.errs['card' + c.id]; S.cards = S.cards.filter(function (x) { return x.id !== c.id; }); S.card = Math.min(S.card, S.cards.length - 1); });
    $('#btn-add-card').focus();
  }

  /* ---------- checks for the open placement ---------- */
  function checks(only) {
    var out = [], car = isCar(), more = AD[S.lang].more, once = {}, places = only ? [only] : S.all ? ORDER : [S.place];
    function push(level, msg, field, own) { if (!once[msg]) { once[msg] = 1; out.push({ level: level, msg: msg, field: field, own: own }); } }
    function slotOf(box) { return box && $($('.dropzone', box).hidden ? '.filebar button' : 'input', box); }
    function cardSlot(c) { return slotOf($('#card-' + c.id + ' .mt-slot')); }
    Object.keys(ui.errs).forEach(function (k) {
      var card = /^card/.test(k), here = k === 'logo' || (card ? car : k.replace('Tall', '') === S.type);
      if (here) push('error', ui.errs[k], slotOf($(card ? '#card-' + k.slice(4) + ' .mt-slot' : '#slot-' + k)));
    });

    places.forEach(function (p) {
      var c = CONFIG.places[p], name = t('place')[p], frames = inFeedCar(p) ? S.cards.map(function (x, i) { return i; }) : [0];
      var any = frames.some(function (i) { return mediaOf(p, i); }), tall = c.kind === 'tall';
      if (!any) push('tip', t('check.noMedia'), car ? cardSlot(S.cards[0]) : slotOf($('#slot-' + S.type)));
      frames.forEach(function (i) {
        var m = mediaOf(p, i), l = cropped(p, i), size = sizeOf(p), at = !m ? '' : car ? cardSlot(S.cards[i]) : slotOf($('#slot-' + S.type + (tall && S[S.type + 'Tall'] ? 'Tall' : '')));
        if (!m) return;
        var name = t('place')[p] + (inFeedCar(p) ? ', ' + t('card.n', { n: i + 1 }) : '');
        if (l) push('warn', t(c.kind === 'feed' && !car ? 'check.cropFeed' : 'check.crop', { place: name, p: Math.round(l.part * 100), side: t('side')[l.side], ratio: ratioName(p) }), at, true);
        if (m.w < c.minW) push('warn', t('check.narrow', { place: name, w: m.w, min: c.minW }), at, true);
        else if (m.w < size[0]) push('tip', t('check.small', { place: name, w: m.w, h: m.h, size: size.join(' × ') }), at);
        if (m.kind === 'video' && c.maxSec && isFinite(m.dur) && m.dur > c.maxSec + 0.5) push('warn', t('check.long', { place: name, s: clock(m.dur), max: clock(c.maxSec) }), at, true);
        if (m.type === 'image/webp') push('tip', t('check.webp'), at);
        if (m.type === 'video/webm') push('tip', t('check.webm'), at);
      });
      if (tall && !car && S[S.type] && !S[S.type + 'Tall'] && loss(S[S.type], 9 / 16).part > c.tol) push('tip', t('check.noTall'), slotOf($('#slot-' + S.type + 'Tall')));

      GROUPS.forEach(function (g) {
        var f = FIELD[g][1], lim = guide(p, f), id = FIELD[g][0];
        if (!lim || (car && g !== 'texts')) return;
        S[g].forEach(function (x, i) { var n = chars(x); if (n > lim[1]) push('tip', t('check.over', { place: name, name: t('field')[f] + (S[g].length > 1 ? ' ' + (i + 1) : ''), n: n, max: lim[1] }), id + '-' + (i + 1)); });
      });
      if (inFeedCar(p)) S.cards.forEach(function (k, i) {
        [['h', 'head'], ['d', 'desc']].forEach(function (f) { var lim = guide(p, f[1]), n = chars(k[f[0]]); if (lim && n > lim[1]) push('tip', t('check.over', { place: name, name: t('card.n', { n: i + 1 }) + ', ' + t('field')[f[1]], n: n, max: lim[1] }), 'card-' + k.id + '-' + f[0]); });
      });

      if (shows(p, 'text')) {
        var text = S.texts[S.mix.texts] || '', cut = twin(p).out.cut, word = more[p.slice(0, 2) === 'fb' ? 0 : 1], where = 'pt-' + (S.mix.texts + 1);
        if (cut !== null && cut !== undefined && text.trim()) {
          var OFFER = /\d+(?:[.,]\d+)?\s?[%€£₽]|[$€£¥₽]\s?\d+(?:[.,]\d+)?/, late = OFFER.exec(text.slice(cut.length));
          if (late && !OFFER.test(cut)) push('tip', t('check.offer', { place: name, offer: late[0], more: word }), where);
          else push('tip', t('check.fold', { place: name, n: chars(cut), more: word }), where);
        }
      }
      if (shows(p, 'head') && !car && !S.heads.some(function (x) { return x.trim(); })) push('tip', t('check.noHead'), 'hl-1');
      if (shows(p, 'cta') && S.cta === 'none') push('tip', t('check.noCta'), 'cta-select');
    });

    if (car) {
      var pics = S.cards.map(function (k) { return k.img; }), have = pics.filter(Boolean), list = function (bad) { return S.cards.map(function (k, i) { return bad(k) ? i + 1 : 0; }).filter(Boolean); };
      var noPic = list(function (k) { return !k.img; }), noUrl = list(function (k) { return !XL.url(k.u); });
      if (have.length && noPic.length) push('tip', t('check.cardImg', { list: noPic.join(', ') }), cardSlot(S.cards[noPic[0] - 1]));
      if (have.length > 1 && have.some(function (m) { return loss(m, have[0].w / have[0].h).part > 0.03; })) push('warn', t('check.shapes'), cardSlot(S.cards[0]));
      if (noUrl.length && noUrl.length < S.cards.length) push('tip', t('check.cardUrl', { list: noUrl.join(', ') }), 'card-' + S.cards[noUrl[0] - 1].id + '-u');
      if (noUrl.length === S.cards.length && !S.url.trim()) push('tip', t('check.noUrl'), 'dest-url');
    } else if (!S.url.trim()) push('tip', t('check.noUrl'), 'dest-url');
    if (S.url.trim() && !XL.url(S.url)) push('warn', t('check.badUrl'), 'dest-url');
    mixGroups().forEach(function (g) {
      S[g].forEach(function (x, i) { var j = S[g].findIndex(function (y) { return y.trim().toLowerCase() === x.trim().toLowerCase(); }); if (x.trim() && j < i) push('tip', t('check.dup', { name: t('field')[FIELD[g][1]], a: j + 1, b: i + 1 }), FIELD[g][0] + '-' + (i + 1)); });
    });
    return out;
  }
  function runChecks() {
    XL.checks($('#checks'), checks());
    if (S.all) shown.forEach(function (r) {
      var n = checks(r.p).filter(function (x) { return x.own; }).length;
      XL.fill(r.chips, n ? el('span', { class: 'chip chip-warn', text: XL.pair(t('level.warn'), n) }) : null);
    });
  }
  var checkSoon = XL.debounce(runChecks, 250);

  /* ---------- one way to draw everything ---------- */
  function render() { form(); draw(); checkSoon(); }
  function changed() { render(); sweep(); if (!ui.client) draft.save(); }

  /* ---------- links and drafts: plain data in, plain data out ---------- */
  function pack() {
    var base = fresh(), o = { v: 2, lang: S.lang }, s = Object.assign({}, S, { safe: ui.client ? ui.safeSent : S.safe });
    ['type', 'place', 'all', 'texts', 'heads', 'descs', 'mix', 'cta', 'url', 'dlink', 'brand', 'ig', 'ratio', 'fit', 'pos', 'dark', 'safe', 'disc', 'nums', 'domain', 'card'].forEach(function (k) { if (JSON.stringify(s[k]) !== JSON.stringify(base[k])) o[k] = s[k]; });
    if (isCar() || S.cards.some(function (c) { return c.h || c.d || c.u; })) o.cards = S.cards.map(function (c) { return { h: c.h, d: c.d, u: c.u, x: Math.round(c.pos.x), y: Math.round(c.pos.y) }; });
    return o;
  }
  /* nothing in a link is trusted: every value is checked against what the tool knows */
  function unpack(o) {
    var s = fresh(), str = function (v) { return typeof v === 'string' ? v : ''; }, one = function (v, list, d) { return list.indexOf(v) >= 0 ? v : d; };
    var pct = function (v) { v = Number(v); return v >= 0 && v <= 100 ? v : 50; }, obj = function (v) { return v && typeof v === 'object' ? v : {}; };
    s.type = one(o.type, ['image', 'video', 'carousel'], s.type); s.place = one(o.place, ORDER, s.place); s.all = o.all === true;
    GROUPS.forEach(function (g) {
      var a = (Array.isArray(o[g]) ? o[g] : []).slice(0, CONFIG.variations).map(str);
      while (a.length > 1 && !a[a.length - 1].trim()) a.pop();
      if (a.length) s[g] = a;
      s.mix[g] = Math.min(s[g].length - 1, Math.max(0, parseInt(obj(o.mix)[g], 10) || 0));
    });
    s.cta = one(o.cta, CTA.concat('none'), s.cta); s.lang = one(o.lang, Object.keys(AD), s.lang); s.ratio = one(o.ratio, Object.keys(CONFIG.ratios), s.ratio);
    ['url', 'dlink', 'brand', 'ig'].forEach(function (k) { s[k] = str(o[k]); });
    ['dark', 'safe', 'disc', 'nums', 'domain'].forEach(function (k) { if (typeof o[k] === 'boolean') s[k] = o[k]; });
    ['feed', 'tall', 'right'].forEach(function (k) { s.fit[k] = one(obj(o.fit)[k], ['crop', 'fit'], 'crop'); var p = obj(o.pos)[k]; if (p) s.pos[k] = { x: pct(obj(p).x), y: pct(obj(p).y) }; });
    if (Array.isArray(o.cards)) {
      var cards = o.cards.slice(0, CONFIG.carousel.max).map(function (c) { c = obj(c); return newCard({ h: str(c.h), d: str(c.d), u: str(c.u), pos: { x: pct(c.x), y: pct(c.y) } }); });
      while (cards.length < CONFIG.carousel.min) cards.push(newCard());
      s.cards = cards;
    }
    s.card = Math.min(s.cards.length - 1, Math.max(0, parseInt(o.card, 10) || 0));
    return s;
  }
  /* links made before this version: "#v2:" objects, and query links with brand, primary, hl, desc, cta, pt1 ... */
  function fromOld(o) {
    var v = o.varIdx || {}, place = { feed: 'feed', stories: 'stories', reels: 'reels', rhs: 'right' }[o.placement] || 'feed', p = (o.platform === 'instagram' ? 'ig-' : 'fb-') + place;
    return {
      type: o.creativeType, place: CONFIG.places[p] ? p : p.slice(0, 3) + 'feed', texts: o.pts, heads: o.hls, descs: o.descs, mix: { texts: v.pt, heads: v.hl, descs: v.desc },
      cta: typeof o.cta === 'string' ? o.cta.trim().toLowerCase().replace(/\s+/g, '_') : '', url: o.url, dlink: o.dlink, brand: o.brand, ig: o.iguser, lang: o.lang, dark: o.dark, nums: o.eng, safe: o.safe
    };
  }
  function fromQuery(q) {
    var list = function (k, first) { return [1, 2, 3, 4, 5].map(function (i) { return q[k + i] || (i === 1 && q[first]) || ''; }); };
    return fromOld(Object.assign({}, q, { pts: list('pt', 'primary'), hls: list('hl', 'hl'), descs: list('d', 'desc') }));
  }
  var draft = XL.draft('meta', function () { return hasCopy() ? pack() : null; }, function (d) {
    var s = unpack(d); MEDIA.forEach(function (k) { s[k] = S[k]; });
    restore(s);
  });
  function hasCopy() {
    return GROUPS.some(function (g) { return S[g].some(function (x) { return x.trim(); }); }) || ['url', 'dlink', 'brand', 'ig'].some(function (k) { return S[k].trim(); }) || S.cards.some(function (c) { return c.h || c.d || c.u; });
  }

  function share() {
    var dlg = $('#share-dialog'), field = $('#share-link'), status = $('#share-status');
    return XL.encode(pack()).then(function (h) {
      var link = location.origin + location.pathname + h, long = link.length > 6000 ? ' ' + t('longLink') : '';
      field.value = link; status.textContent = '';
      if (!dlg.open) dlg.showModal();
      XL.track('share_link');
      return copyLink(long);
    });
  }
  function copyLink(extra) {   // the button in the dialog copies at once: Safari refuses a copy that waits for anything else first
    var field = $('#share-link'), status = $('#share-status');
    return XL.copy(field.value).then(function () { status.textContent = t('copied') + (extra || ''); }, function () { field.focus(); field.select(); status.textContent = t('copyByHand') + (extra || ''); });
  }

  /* ---------- downloads ---------- */
  var busy = false;
  function png(all) {
    if (busy) return;
    busy = true;
    var list = all ? ORDER : [S.place], files = {}, pics = {};
    XL.toast(t('working'), null, null, 20000);
    list.forEach(function (p) { twin(p).frames.forEach(function (b) { var m = mediaOf(p, b.i); if (m) files[m.url] = m; }); });
    if (S.logo) files[S.logo.url] = S.logo;
    return Promise.all(Object.keys(files).map(function (u) { return source(files[u]).then(function (x) { pics[u] = x; }); })).then(function () {
      list.forEach(function (p) { fill(twin(p)); expose(twin(p), pics); });
      sheet.className = 'mp-sheet on' + (all ? ' all' : '') + (S.dark ? ' dark' : '');
      Object.keys(twins).forEach(function (p) { twins[p].cell.hidden = list.indexOf(p) < 0; });
      return XL.script('/assets/vendor/html2canvas-1.4.1.min.js');
    }).then(function () { return window.html2canvas(sheet, { scale: 2, backgroundColor: S.dark ? '#18191a' : '#f0f2f5', logging: false }); })
      .then(function (c) { return XL.blob(c); })
      .then(function (b) { XL.save('meta-ad-' + (all ? 'all-placements' : S.place) + '.png', b); XL.toast(t('saved')); XL.track('png_download', { placement: all ? 'all' : S.place }); })
      .catch(function () { XL.toast(t('exportFail')); })
      .then(function () {
        sheet.className = 'mp-sheet'; busy = false;
        Object.keys(twins).forEach(function (p) { twins[p].cell.hidden = false; twins[p].frames.forEach(function (b) { b.img.width = b.img.height = 1; }); });
      });
  }
  /* every variation: [field, number, text] */
  function rows() {
    var out = [], F = t('field');
    GROUPS.forEach(function (g) { if (!isCar() || g === 'texts') S[g].forEach(function (x, i) { if (x.trim()) out.push([F[FIELD[g][1]], i + 1, x]); }); });
    if (isCar()) S.cards.forEach(function (c, i) { [['h', F.head], ['d', F.desc], ['u', t('card.url')]].forEach(function (f) { if (c[f[0]].trim()) out.push([t('card.n', { n: i + 1 }) + ', ' + f[1], '', c[f[0]]]); }); });
    if (S.cta !== 'none') out.push([F.cta, '', AD[S.lang].cta[CTA.indexOf(S.cta)]]);
    [['link', 'url'], ['dlink', 'dlink'], ['brand', 'brand'], ['ig', 'ig']].forEach(function (f) { if (S[f[1]].trim()) out.push([F[f[0]], '', S[f[1]].trim()]); });
    return out;
  }
  function saveCsv() { XL.save('meta-ad-copy.csv', XL.csv([[t('csv.field'), t('csv.n'), t('csv.text'), t('csv.chars')]].concat(rows().map(function (r) { return r.concat(chars(r[2])); }))), 'text/csv;charset=utf-8'); }
  function saveTxt() { XL.save('meta-ad-copy.txt', rows().map(function (r) { return r[0] + (r[1] ? ' ' + r[1] : '') + '\n' + r[2]; }).join('\n\n') + '\n'); }

  /* ---------- example: our own brand, drawn here, nothing to download ---------- */
  function paint(w, h, tint) {
    var c = el('canvas'), x = c.getContext('2d'), u = Math.min(w, h) / 1000, cx = w / 2, base = h * (h > w * 1.5 ? 0.6 : 0.8), g;
    c.width = w; c.height = h;
    x = c.getContext('2d');
    var P = [['#fbe6cf', '#f1b98b', '#7b3f25', '#c4683f'], ['#f6dfc8', '#dd9a6c', '#5d2c19', '#9a4a2b'], ['#e9d5c5', '#b9785a', '#3e1c10', '#6d3320']][tint || 0];
    g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(cx, base - 330 * u, 390 * u, 0, 7); x.fill();
    x.fillStyle = P[2]; x.fillRect(0, base, w, h - base); x.fillStyle = 'rgba(255,255,255,.09)'; x.fillRect(0, base, w, 22 * u);
    function at(dx, dy, fn) { x.save(); x.translate(cx + dx * u, base + dy * u); x.scale(u, u); fn(); x.restore(); }
    at(-215, 40, function () {   // bag
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(0, 8, 185, 20, 0, 0, 7); x.fill();
      x.fillStyle = P[3]; x.beginPath(); x.moveTo(-160, 0); x.lineTo(-146, -470); x.lineTo(146, -470); x.lineTo(160, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.moveTo(-146, -470); x.lineTo(146, -470); x.lineTo(143, -405); x.lineTo(-143, -405); x.closePath(); x.fill();
      x.fillStyle = '#fff7ec'; x.beginPath(); if (x.roundRect) x.roundRect(-104, -335, 208, 236, 18); else x.rect(-104, -335, 208, 236); x.fill();
      x.fillStyle = P[2]; x.beginPath(); x.ellipse(0, -248, 40, 56, 0.5, 0, 7); x.fill();
      x.strokeStyle = '#fff7ec'; x.lineWidth = 9; x.beginPath(); x.moveTo(22, -294); x.bezierCurveTo(-24, -268, 26, -232, -22, -202); x.stroke();
      x.fillStyle = P[3]; x.fillRect(-62, -160, 124, 13); x.fillRect(-40, -134, 80, 10);
    });
    at(190, 62, function () {   // mug and steam
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(10, 8, 190, 20, 0, 0, 7); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 34; x.beginPath(); x.ellipse(150, -128, 62, 66, 0, -1.5, 1.7); x.stroke();
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-150, -240); x.lineTo(150, -240); x.lineTo(136, -46); x.quadraticCurveTo(130, 0, 88, 0); x.lineTo(-88, 0); x.quadraticCurveTo(-130, 0, -136, -46); x.closePath(); x.fill();
      x.fillStyle = '#efe4d8'; x.beginPath(); x.ellipse(0, -240, 150, 32, 0, 0, 7); x.fill();
      x.fillStyle = P[2]; x.beginPath(); x.ellipse(0, -236, 130, 23, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 13; x.lineCap = 'round';
      [-62, 0, 62].forEach(function (d) { x.beginPath(); x.moveTo(d, -292); x.bezierCurveTo(d - 34, -340, d + 34, -378, d, -430); x.stroke(); });
    });
    return XL.blob(c, 'image/jpeg', 0.9).then(function (b) { return new File([b], 'example-' + w + 'x' + h + '.jpg', { type: 'image/jpeg' }); }).then(openFile).then(function (m) { opened.push(m); return m; });
  }
  function paintLogo() {
    var c = el('canvas'), x = c.getContext('2d'); c.width = c.height = 200;
    x.fillStyle = '#7b3f25'; x.fillRect(0, 0, 200, 200); x.fillStyle = '#fff7ec'; x.strokeStyle = '#fff7ec'; x.lineWidth = 11; x.lineCap = 'round';
    x.beginPath(); x.moveTo(52, 86); x.lineTo(130, 86); x.lineTo(124, 142); x.quadraticCurveTo(122, 152, 112, 152); x.lineTo(70, 152); x.quadraticCurveTo(60, 152, 58, 142); x.closePath(); x.fill();
    x.beginPath(); x.arc(134, 112, 15, -1.3, 1.5); x.stroke(); [76, 104].forEach(function (d) { x.beginPath(); x.moveTo(d, 70); x.quadraticCurveTo(d - 9, 58, d, 46); x.stroke(); });
    return XL.blob(c).then(function (b) { return new File([b], 'example-logo.png', { type: 'image/png' }); }).then(openFile).then(function (m) { opened.push(m); return m; });
  }
  function example() {
    var ex = t('ex'), car = isCar(), jobs = car ? [0, 1, 2].map(function (i) { return paint(1080, 1080, i); }) : [paint(1440, 1800), paint(1440, 2560)];
    return Promise.all(jobs.concat(paintLogo())).then(function (m) {
      undoable('exampleDone', function () {
        var s = Object.assign(fresh(), { place: S.place, all: S.all, dark: S.dark, lang: S.lang, safe: S.safe, texts: ex.texts.slice(), heads: ex.heads.slice(), descs: ex.descs.slice(), brand: ex.brand, ig: ex.ig, url: 'https://www.example.com/coffee', cta: 'shop_now', logo: m.pop() });
        if (car) { s.type = 'carousel'; s.cards = ex.cards.map(function (k, i) { return newCard({ h: k.h, d: k.d, u: 'https://www.example.com/coffee/' + (i + 1), img: m[i] }); }); }
        else { s.image = m[0]; s.imageTall = m[1]; }
        S = s; ui.errs = {}; ui.more = false;
      });
    });
  }

  /* ---------- wiring ---------- */
  function openPlace(p) { S.place = p; S.all = false; ui.more = false; changed(); XL.track('placement_view', { placement: p }); }
  var platformTabs = XL.tabs($('#tabs-platform'), function (v) {
    if (v === 'all') { S.all = true; ui.more = false; changed(); return XL.track('placement_view', { placement: 'all' }); }
    var same = v + S.place.slice(2);
    openPlace(CONFIG.places[same] ? same : v + '-feed');
  });
  var placeTabs = { fb: XL.tabs($('#tabs-fb'), openPlace), ig: XL.tabs($('#tabs-ig'), openPlace) };

  XL.fill($('#cta-select'), el('option', { value: 'none', text: t('ctaNone') }), CTA.map(function (k, i) { return el('option', { value: k, text: AD[PAGE_LANG].cta[i] }); }));
  XL.fill($('#opt-adlang'), Object.keys(AD).map(function (k) { return el('option', { value: k, text: AD[k].name }); }));

  $('.tool-grid').addEventListener('input', function (e) {
    var f = e.target, k = f.getAttribute('data-k');
    if (f.name === 'fit') S.fit[kind(S.place)] = f.value;
    else if (f.id === 'opt-pos') posOf(S.place)[cropAxis() || 'x'] = Number(f.value);
    else if (k) {
      write(k, f.type === 'checkbox' ? f.checked : f.value);
      if (k === 'type' && isCar()) XL.trackOnce('carousel_started');
    } else return;
    changed();
  });
  /* the preview shows the variation or card that is being edited */
  $('.pane-edit').addEventListener('focusin', function (e) {
    var a = (e.target.getAttribute('data-k') || '').split('.'), i;
    if (GROUPS.indexOf(a[0]) >= 0 && e.target.value.trim() && S.mix[a[0]] !== a[1] - 1) { S.mix[a[0]] = a[1] - 1; render(); }
    if (a[0] === 'cards') { i = S.cards.indexOf(cardOf(+a[1])); if (i >= 0 && i !== S.card) { S.card = i; render(); } }
  });
  $('.pane-edit').addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-add'), d = e.target.getAttribute('data-del');
    if (a && S[a].length < CONFIG.variations) {
      S[a].push(''); changed(); $('#' + FIELD[a][0] + '-' + S[a].length).focus(); XL.track('variation_added', { field: FIELD[a][1] });
    }
    if (d) {
      d = d.split('.');
      undoable('removed', function () { S[d[0]].splice(d[1] - 1, 1); S.mix[d[0]] = Math.min(S.mix[d[0]], S[d[0]].length - 1); });
      $('#add-' + d[0]).focus();
    }
  });
  $('#btn-add-card').addEventListener('click', function () { if (S.cards.length >= CONFIG.carousel.max) return; var c = newCard(); S.cards.push(c); S.card = S.cards.length - 1; changed(); $('#card-' + c.id + '-h').focus(); });
  XL.sortable($('#cards'), '.mt-card', moveCard);

  MEDIA.forEach(function (k) { var box = $('#slot-' + k); XL.dropzone(box, $('input', box), function (f) { add(f, k); }); });
  function mainKey() { return isCar() ? (S.cards[S.card] || S.cards[0]).id : S.type + (!S.all && kind(S.place) === 'tall' && S[S.type] ? 'Tall' : ''); }
  document.addEventListener('paste', function (e) {
    var d = e.clipboardData, f = d && Array.prototype.filter.call(d.files, function (x) { return /^image\//.test(x.type); })[0];
    if (!f || (d.getData('text/plain') && e.target.closest('input, textarea'))) return;   // Excel and Word put a picture next to the copied text
    e.preventDefault(); add(f, isCar() ? mainKey() : 'image');
  });
  ['dragover', 'drop'].forEach(function (n) {   // a file dropped anywhere lands in the preview, the browser never opens it
    document.addEventListener(n, function (e) {
      if (!e.dataTransfer || Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') < 0 || e.defaultPrevented) return;
      e.preventDefault();
      if (n === 'drop' && e.dataTransfer.files[0] && e.target.closest('.pane-preview')) add(e.dataTransfer.files[0], mainKey());
    });
  });

  $('#mix-prev').addEventListener('click', function () { mixTo(mixIndex() - 1); });
  $('#mix-next').addEventListener('click', function () { mixTo(mixIndex() + 1); });
  $('#mix-shuffle').addEventListener('click', function () { var n = mixSize(), i = mixIndex(); mixTo(i + 1 + Math.floor(Math.random() * (n - 1))); });
  $('#v-play').addEventListener('click', function () { play.on = !play.on; videos().forEach(function (v) { if (play.on) v.currentTime = play.at; go(v); }); videoBar(); });
  $('#v-mute').addEventListener('click', function () { play.muted = !play.muted; shown.forEach(function (r) { r.frames.forEach(function (b) { if (b.v) b.v.muted = play.muted || r.mode !== 'live'; }); }); videoBar(); });

  $('#btn-example').addEventListener('click', example);
  $('#btn-reset').addEventListener('click', function () { XL.reset(snap, restore, Object.assign(fresh(), { place: S.place, all: S.all })); });
  $('#btn-share').addEventListener('click', share);
  $('#share-copy').addEventListener('click', function () { copyLink(); });
  $('#share-close').addEventListener('click', function () { $('#share-dialog').close(); });
  $('#share-png').addEventListener('click', function () { $('#share-dialog').close(); png(S.all); });
  $('#btn-png-dl').addEventListener('click', function () { png(S.all); });
  $('#btn-png-all').addEventListener('click', function () { png(true); });
  $('#btn-txt').addEventListener('click', saveTxt);
  $('#btn-csv').addEventListener('click', saveCsv);
  new ResizeObserver(size).observe($('.mt-tabs'));   // same width as the stage, but it does not grow with the card
  window.addEventListener('resize', size);
  window.addEventListener('hashchange', function () { if (/^#v=?2/.test(location.hash)) location.reload(); });   // a second shared link in the same tab

  render();
  XL.shared().then(function (r) {
    var d = r.data ? (r.data._old ? fromOld(r.data) : r.data) : r.legacy ? fromQuery(r.legacy) : null;
    if (!d || typeof d !== 'object') { if (r.broken) XL.toast(t('badLink'), null, null, 8000); return draft.offer(); }
    S = unpack(d); ui.client = true; ui.safeSent = S.safe; S.safe = false;   // the client sees the ad first, without guides
    render();
    XL.clientView(function () { ui.client = false; S.safe = ui.safeSent; changed(); });
    render();
  });
})();
