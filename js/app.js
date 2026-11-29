/* BullDogsStory mockups: one engine, two concepts (A «Бутик», B «Магазин»).
   Static, no dependencies. Data: js/data.js. */
(() => {
  'use strict';

  // ---------- utils ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const NB = ' ';
  const num = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, NB);
  const rub = n => num(n) + NB + '₽';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  const things = n => n + NB + plural(n, 'вещь', 'вещи', 'вещей');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('bds:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bds:' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const reduced = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  // ---------- state ----------
  const S = {
    c: 'a',
    cart: store.get('cart', []).filter(it => P[it.id]),
    code: store.get('code', null),
    fav: new Set(store.get('fav', [])),
    measure: store.get('measure', null),
    order: store.get('order', null),
    filter: { sizes: [], stock: false, sort: 'pop' },
  };
  const save = () => { store.set('cart', S.cart); store.set('code', S.code); store.set('fav', [...S.fav]); store.set('measure', S.measure); store.set('order', S.order); };

  // ---------- icons ----------
  const ICONS = {
    bag: '<path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>',
    menu: '<path d="M3.5 8h17M3.5 16h11"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    heart: '<path d="M12 19.5s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7a4.1 4.1 0 0 1 7.5 2.3c0 5.6-7.5 10.2-7.5 10.2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    ruler: '<path d="M3.5 15.5l12-12 5 5-12 12z"/><path d="M7.5 11.5l2 2M10 9l1.5 1.5M12.5 6.5l2 2"/>',
    truck: '<path d="M2.5 6.5h11v9.5h-11zM13.5 9.5h4l3 3.2v3.3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    store: '<path d="M4 9.5V20h16V9.5"/><path d="M3 9.5l2-5h14l2 5c0 1.4-1.1 2.3-2.5 2.3S16 10.9 16 9.5c0 1.4-1.1 2.3-2.5 2.3S11 10.9 11 9.5c0 1.4-1.1 2.3-2.5 2.3S6 10.9 6 9.5c0 1.4-1.1 2.3-2.5 2.3"/><path d="M10 20v-5h4v5"/>',
    right: '<path d="M9.5 6l6 6-6 6"/>',
    left: '<path d="M14.5 6l-6 6 6 6"/>',
    down: '<path d="M6 9.5l6 6 6-6"/>',
    arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>',
    tg: '<path d="M20.5 4.5L3.5 11l5.5 2 2 6 3.2-3.8 4.8 3.6z"/><path d="M9 13l8.5-6.5"/>',
    pin: '<path d="M12 21s-6.5-5.8-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
    home: '<path d="M4 10.5L12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    filter: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5V20h14v-7.5M12 8.5V20"/><path d="M12 8.5C10.5 5 7 4.5 7 6.6 7 8.5 12 8.5 12 8.5zM12 8.5c1.5-3.5 5-4 5-1.9 0 1.9-5 1.9-5 1.9z"/>',
    spark: '<path d="M12 3.5l1.7 5.3 5.3 1.7-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7z"/><path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    shield: '<path d="M12 3.5l7 2.8V12c0 4.2-3 7.2-7 8.5-4-1.3-7-4.3-7-8.5V6.3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    video: '<rect x="3.5" y="6.5" width="12" height="11" rx="2"/><path d="M15.5 10.5l5-3v9l-5-3"/>',
    swap: '<path d="M7 4.5L4 7.5l3 3M4 7.5h12M17 13.5l3 3-3 3M20 16.5H8"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    paw: '<g class="f"><ellipse cx="7" cy="9" rx="1.9" ry="2.4"/><ellipse cx="11" cy="6.6" rx="1.9" ry="2.4"/><ellipse cx="15.4" cy="7.2" rx="1.9" ry="2.4"/><ellipse cx="18.4" cy="11" rx="1.8" ry="2.2"/><path d="M12.6 11.2c2.6 0 5.4 3.4 5.4 5.9 0 2-1.7 2.6-3 2.3-1.1-.2-1.8-.8-2.6-.8-.8 0-1.5.6-2.6.8-1.4.3-3.2-.3-3.2-2.3 0-2.6 3.2-5.9 6-5.9z"/></g>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 18.5h1.5M18.5 14H20"/>',
    vk: '<path d="M3.5 7.5h3.2c.4 3.4 1.8 5.4 3.3 5.8V7.5h3v3.4c1.4-.2 2.8-1.8 3.4-3.4h3c-.5 2.3-2.2 4-3.4 4.7 1.2.6 3.2 2.1 3.9 4.8h-3.3c-.6-1.8-2-3.1-3.6-3.3V17h-.4C7.3 17 3.8 14.1 3.5 7.5z"/>',
  };
  const ic = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  const pic = (src, alt, o = {}) =>
    `<img src="${IMG}${src}" alt="${esc(alt)}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}${o.pos ? ` style="object-position:${o.pos}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}>`;

  // ---------- product helpers ----------
  const minPrice = p => p.variants ? Math.min(...p.variants.map(v => v.price)) : p.price;
  const range = p => p.sizes ? (p.sizes.length > 1 ? `${p.sizes[0].s}–${p.sizes[p.sizes.length - 1].s}` : p.sizes[0].s) : '';
  const stockTotal = p => p.sizes ? p.sizes.reduce((a, s) => a + s.stock, 0) : 9;
  const isLast = p => p.status === 'in' && p.sizes && stockTotal(p) === 1;
  const hasSize = (p, s) => p.sizes && p.sizes.some(x => x.s === s && (x.stock > 0 || p.status === 'pre'));
  function badges(p) {
    const b = [];
    if (p.status === 'pre') b.push(['Предзаказ', 'pre']);
    if (p.promo) b.push(['Акция 1·2·4', 'promo']);
    if (p.old) b.push(['−' + Math.round((1 - p.price / p.old) * 100) + '%', 'sale']);
    if (isLast(p)) b.push(['Последний', 'last']);
    if (p.tags.includes('new') && b.length < 2) b.push(['Новинка', 'new']);
    if (p.tags.includes('big') && b.length < 2) b.push(['До 8XL', 'big']);
    return b.slice(0, 2);
  }
  const badgeHtml = (p, cls) => { const b = badges(p); return b.length ? `<div class="${cls}">${b.map(([t, k]) => `<span class="bdg bdg--${k}">${t}</span>`).join('')}</div>` : ''; };
  function priceHtml(p, cls = 'pr') {
    if (p.status === 'pre') return `<span class="${cls}"><b>${rub(p.price)}</b><s>${rub(p.retail)}</s></span>`;
    if (p.old) return `<span class="${cls} ${cls}--sale"><b>${rub(p.price)}</b><s>${rub(p.old)}</s></span>`;
    if (p.variants) return `<span class="${cls}"><b>от ${rub(minPrice(p))}</b></span>`;
    if (p.promo) return `<span class="${cls}"><b>${rub(p.price)}</b><em>до −35%</em></span>`;
    return `<span class="${cls}"><b>${rub(p.price)}</b></span>`;
  }
  const mineHtml = (p, cls) => S.measure && p.sizes && hasSize(p, S.measure.s) ? `<p class="${cls}">${ic('check', 'xs')}есть ваш ${S.measure.s}</p>` : '';

  // ---------- size finder ----------
  function recommend(back, chest) {
    const need = chest + 2; // ease: the garment must not sit tight on a bulldog's wide chest
    const iC = GRID.findIndex(g => g.chest >= need);
    const iB = GRID.findIndex(g => g.back >= back - 1);
    if (iC < 0 || iB < 0) return { none: true };
    const i = Math.max(iC, iB);
    return { s: GRID[i].s, g: GRID[i], byBack: GRID[iB].s, byChest: GRID[iC].s, why: iC > iB ? 'chest' : iB > iC ? 'back' : 'both' };
  }
  function finderResult(r, back, chest, pid) {
    if (r.none) {
      return `<div class="fres fres--none">
        <p class="fres__t">Таких мерок нет в нашей сетке</p>
        <p>Спинка ${back} см, грудь ${chest} см — напишите нам, подберём модель или привезём под заказ.</p>
        <a class="btn btn--ghost" href="${SHOP.tg}" target="_blank" rel="noopener">${ic('tg', 's')}Написать в Telegram</a></div>`;
    }
    const msg = r.why === 'chest'
      ? `По спинке — <b>${r.byBack}</b>, но по груди рекомендуем <b>${r.s}</b>: у бульдогов широкая грудь, так вещь не будет тянуть.`
      : r.why === 'back'
        ? `По груди подошёл бы <b>${r.byChest}</b>, но берите <b>${r.s}</b> — чтобы вещь закрывала спинку целиком.`
        : `Подходит и по спинке, и по груди.`;
    const p = pid && P[pid];
    let cta;
    if (p && p.sizes) {
      const inGrid = p.sizes.find(x => x.s === r.s);
      if (!inGrid) cta = `<p class="fres__warn">В этой модели нет размера ${r.s}.</p><a class="btn btn--ghost" href="#/catalog?size=${r.s}" data-act="close">Вещи в размере ${r.s} ${ic('arrow', 's')}</a>`;
      else if (!inGrid.stock && p.status !== 'pre') cta = `<p class="fres__warn">Размер ${r.s} в этой модели закончился — можем привезти под заказ.</p><a class="btn btn--ghost" href="#/catalog?size=${r.s}" data-act="close">Похожие в размере ${r.s} ${ic('arrow', 's')}</a>`;
      else cta = `<button class="btn btn--main" data-act="pick" data-s="${r.s}">Выбрать ${r.s}</button>`;
    } else {
      const n = PRODUCTS.filter(x => hasSize(x, r.s) && x.status !== 'pre').length;
      cta = `<a class="btn btn--main" href="#/catalog?size=${r.s}" data-act="close">Смотреть ${n} ${plural(n, 'модель', 'модели', 'моделей')} в ${r.s} ${ic('arrow', 's')}</a>`;
    }
    return `<div class="fres">
      <div class="fres__size"><span>Ваш размер</span><b>${r.s}</b></div>
      <p class="fres__msg">${msg}</p>
      <p class="fres__g">В изделии ${r.s}: спинка ${r.g.back} см · грудь ${r.g.chest} см · шея ${r.g.neck} см</p>
      ${cta}</div>`;
  }
  const dogSvg = () => `<svg class="dog" viewBox="0 0 250 165" aria-hidden="true">
    <ellipse class="dog__sh" cx="128" cy="138" rx="66" ry="5.5"/>
    <path class="dog__sd" d="M44 43C36 27 36 12 45 10c9-2 16 11 17 25z"/>
    <path class="dog__e" d="M45 39C40 28 40 16 46 15c5-1 10 9 11 19z" opacity=".7"/>
    <path class="dog__sd" d="M99 95c-1 14 0 27 2 37h12c1-10 1-23 0-37zM159 92c-2 12 0 27 3 40h12c1-12 2-26 3-40z"/>
    <ellipse class="dog__sd" cx="105" cy="133" rx="8.5" ry="3.8"/><ellipse class="dog__sd" cx="166" cy="133" rx="8.5" ry="3.8"/>
    <path class="dog__sd dog__tail" d="M188 65c6-4 12-1 11 5-1 5-6 6-12 4z"/>
    <path class="dog__b" d="M74 63C88 54 116 52 148 54c20 1 35 3 42 13 6 9 5 23-2 33-6 8-14 10-24 7-14-4-25-4-37 2-12 6-29 8-42 1-11-6-17-19-15-32 1-6 2-11 4-15z"/>
    <path class="dog__bl" d="M71 80c0 12 4 21 10 26 2-8 2-17 2-26-4-2-8-2-12 0z"/>
    <path class="dog__b" d="M80 86c-3 16-3 32 0 47h15c1-14 3-28 4-44zM164 76c14 1 25 8 27 21 1 11-1 23-1 36h-14c0-11 2-22 0-32-1-6-5-10-12-12z"/>
    <ellipse class="dog__b" cx="86.5" cy="134" rx="10" ry="4.3"/><ellipse class="dog__b" cx="182" cy="134" rx="9.5" ry="4.3"/>
    <path class="dog__ln" d="M98 90c-1 8-2 16-2.5 23M165 82c7 4 11 11 11.5 20M81 135v-3M85 136v-3M177 135v-3M181 136v-3"/>
    <path class="dog__chest-bg" d="M123 53A10 29 0 0 0 123 111"/>
    <path class="dog__b" d="M47 41c7-9 20-10 31-4 10 5 14 16 12 28-2 12-11 20-24 21-10 1-19-2-26-7-6-5-7-12-5-19 1-4 4-6 8-7 1-4 2-8 4-12z"/>
    <path class="dog__b" d="M44 54c-6 0-11 4.5-11 11.5 0 7.5 5.5 13 14 13 7 0 12-3 15-7.5l-4-16z"/>
    <path class="dog__mk" d="M45 54c-6 0-12 4.5-12 11.5 0 7 5.5 12 13 12 6 0 10.5-2 12.5-5.5-4-3-7-9-8-17z"/>
    <path class="dog__col" d="M90 56c-6 10-14 20-24 27"/><circle class="dog__tag" cx="64" cy="86" r="3.4"/><circle class="dog__gl" cx="63" cy="85" r=".9" opacity=".7"/>
    <path class="dog__b" d="M60 42c2-15 10-30 20-29 10 1 11 16 5 31-3 7-9 11-16 10z"/>
    <path class="dog__e" d="M65 42c2-11 8-22 14-21 5 1 6 12 2 22-2 5-6 8-11 7z"/>
    <path class="dog__ln" d="M62 49c4 2.5 9.5 2.5 13 0M47 47c3-2 7-2 9 0M52 64c2 2.5 2 6 0 8"/>
    <circle class="dog__i" cx="51" cy="54" r="3.6"/><circle class="dog__gl" cx="49.8" cy="52.7" r="1.2"/>
    <path class="dog__i" d="M33 59c0-2.4 2.2-3.8 4.8-3.4 2.1.3 3.2 2 2.8 3.9-.4 2.1-2.5 3.3-4.8 3-1.9-.3-2.8-1.6-2.8-3.5z"/>
    <path class="dog__m" d="M36 69c3.5 3.8 9.2 4.2 13.5 1"/>
    <g class="dog__back"><path class="dog__back-line" d="M94 45c29-9 64-8 94 4" stroke-dasharray="4 4"/><path d="M94 39v12M188 43v12"/><circle class="dog__back-dot" cx="94" cy="45" r="2.2"/><circle class="dog__back-dot" cx="188" cy="49" r="2.2"/></g>
    <g class="dog__chest"><path class="dog__chest-fg" d="M123 53A10 29 0 0 1 123 111"/><circle class="dog__chest-dot" cx="123" cy="53" r="2"/><circle class="dog__chest-dot" cx="123" cy="111" r="2"/></g>
    <text class="dog__tb" x="141" y="28" text-anchor="middle">спинка</text><text class="dog__tc" x="123" y="156" text-anchor="middle">грудь</text></svg>`;
  function finderForm(pid = '', cls = '') {
    const m = S.measure || {};
    return `<form class="finder ${cls}" data-form="finder" data-id="${pid}" novalidate>
      <div class="finder__how">${dogSvg()}
        <ol class="finder__steps">
          <li><span><b class="t-back">Спинка</b> — от основания шеи (где ошейник) до основания хвоста</span></li>
          <li><span><b class="t-chest">Грудь</b> — обхват по самой широкой части, сразу за передними лапами</span></li></ol></div>
      <div class="inp-row">
        <label class="field"><span>Спинка</span><div class="unit"><input class="inp" name="back" inputmode="decimal" autocomplete="off" placeholder="например, 36" value="${m.back || ''}"></div></label>
        <label class="field"><span>Грудь</span><div class="unit"><input class="inp" name="chest" inputmode="decimal" autocomplete="off" placeholder="например, 60" value="${m.chest || ''}"></div></label>
      </div>
      <p class="err-msg" hidden></p>
      <button class="btn btn--main finder__go" type="submit">${ic('ruler', 's')}Подобрать размер</button>
      <div class="finder__res" aria-live="polite">${m.s ? finderResult(recommend(m.back, m.chest), m.back, m.chest, pid) : ''}</div>
    </form>`;
  }

  // ---------- pricing: ladder 1·2·4 + promo code, non-stacking ----------
  const unit = it => { const p = P[it.id]; const v = p.variants && p.variants.find(x => x.id === it.v); return v ? v.price : p.price; };
  const ladderRate = n => n >= 4 ? 35 : n >= 2 ? 30 : n >= 1 ? 20 : 0;
  function calc(deliveryPrice = 0) {
    const promoN = S.cart.reduce((a, it) => a + (P[it.id].promo ? it.q : 0), 0);
    const lr = ladderRate(promoN);
    const cr = S.code ? (PROMO_CODES[S.code] || 0) : 0;
    let sub = 0, ladder = 0, code = 0, codeBeaten = false;
    const lines = S.cart.map(it => {
      const p = P[it.id], base = unit(it) * it.q;
      let rate = 0, src = '';
      if (p.promo) { rate = lr; src = 'ladder'; if (cr && cr < lr) codeBeaten = true; }
      const codeOk = cr && !p.old && p.cat !== 'box' && p.status !== 'pre';
      if (codeOk && cr > rate) { rate = cr; src = 'code'; }
      const d = Math.round(base * rate / 100);
      sub += base; if (src === 'ladder') ladder += d; else if (src === 'code') code += d;
      return { it, p, base, d, rate, src, final: base - d };
    });
    const disc = ladder + code;
    const codeIdle = !!cr && !code && !codeBeaten;
    return { lines, sub, ladder, code, disc, promoN, lr, cr, codeBeaten, codeIdle, count: S.cart.reduce((a, it) => a + it.q, 0), total: sub - disc + deliveryPrice };
  }
  const cartCount = () => S.cart.reduce((a, it) => a + it.q, 0);
  function addToCart(id, s = null, v = null, q = 1) {
    const k = [id, s, v].join('|');
    const ex = S.cart.find(it => it.k === k);
    if (ex) ex.q += q; else S.cart.push({ k, id, s, v, q });
    save(); updateCount(true);
  }
  function updateCount(bump) {
    const n = cartCount();
    $$('.cnt').forEach(el => { el.textContent = n; el.hidden = !n; if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
  }

  // ---------- router ----------
  const app = $('#app');
  let route = { name: 'home', q: new URLSearchParams() };
  const scrollMem = {};
  let freshNav = false;
  let PS = {}; // product page state

  function parse() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    return { name: parts[0] || 'home', id: parts[1] ? decodeURIComponent(parts[1]) : null, q: new URLSearchParams(qs || ''), key: h };
  }
  function render(keepScroll) {
    route = parse();
    const c = S.c;
    let page;
    switch (route.name) {
      case 'catalog': page = catalogPage(); break;
      case 'product': page = P[route.id] ? productPage(P[route.id]) : notFound(); break;
      case 'checkout': page = checkoutPage(); break;
      case 'done': page = donePage(); break;
      default: route.name = 'home'; page = c === 'a' ? aHome() : bHome();
    }
    const focusPage = ['product', 'checkout', 'done'].includes(route.name);
    const header = c === 'a' ? aHeader() : bHeader();
    const footer = route.name === 'checkout' || route.name === 'done' ? miniFooter() : (c === 'a' ? aFooter() : bFooter());
    const tabs = c === 'b' && !focusPage ? bTabs() : '';
    app.innerHTML = `${header}<main id="main" class="pg pg--${route.name}">${page}</main>${footer}${tabs}`;
    document.body.classList.toggle('has-tabs', !!tabs);
    document.body.classList.toggle('has-cta', route.name === 'product' || route.name === 'checkout');
    updateCount();
    afterRender();
    if (!keepScroll) {
      const y = !freshNav && scrollMem[route.key];
      window.scrollTo(0, y || 0);
    }
    freshNav = false;
  }
  window.addEventListener('scroll', () => {
    scrollMem[route.key] = window.scrollY;
    const hdr = $('.hdr', app); if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });
  // In-app history depth, kept in history.state so Back never leaves the site.
  let navDepth = 0;
  const navState = () => Object.assign({}, history.state, { d: navDepth });
  try { if (history.state && typeof history.state.d === 'number') navDepth = history.state.d; else history.replaceState(navState(), ''); } catch (e) { /* ignore */ }
  window.addEventListener('hashchange', () => {
    try { if (history.state && typeof history.state.d === 'number') navDepth = history.state.d; else { navDepth++; history.replaceState(navState(), ''); } } catch (e) { /* ignore */ }
    closeSheet(true); render();
  });

  function afterRender() {
    // reveal on scroll
    const els = $$('.rv', app);
    if (reduced || !('IntersectionObserver' in window)) els.forEach(e => e.classList.add('in'));
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      els.forEach(e => io.observe(e));
    }
    // gallery controls (arrows, dots, thumbs, mouse drag)
    const gal = $('.gal', app);
    if (gal) {
      const dots = $$('.gal__dots button', app);
      const thumbs = $$('.gal__thumbs button', app);
      const navL = $('.gal__nav--l', app), navR = $('.gal__nav--r', app);
      const total = gal.children.length;
      const syncGal = () => {
        const i = gal.clientWidth ? Math.min(total - 1, Math.max(0, Math.round(gal.scrollLeft / gal.clientWidth))) : 0;
        dots.forEach((d, j) => d.classList.toggle('on', i === j));
        thumbs.forEach((t, j) => t.classList.toggle('on', i === j));
        if (navL) navL.classList.toggle('off', i <= 0);
        if (navR) navR.classList.toggle('off', i >= total - 1);
        const cap = $('.gal__cap', app); if (cap) cap.textContent = gal.children[i] ? gal.children[i].dataset.cap : '';
      };
      const goSlide = idx => {
        const i = Math.min(total - 1, Math.max(0, idx));
        gal.scrollTo({ left: i * gal.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
      };
      gal.addEventListener('scroll', syncGal, { passive: true });
      if (navL) navL.addEventListener('click', () => goSlide(Math.round(gal.scrollLeft / gal.clientWidth) - 1));
      if (navR) navR.addEventListener('click', () => goSlide(Math.round(gal.scrollLeft / gal.clientWidth) + 1));
      [...dots, ...thumbs].forEach(b => b.addEventListener('click', () => goSlide(+b.dataset.gali)));
      if (total > 1) enableDrag(gal);
      syncGal();
    }
    // horizontal carousels: desktop arrows + mouse drag-to-scroll
    setupScrollers();
    // sticky header shadow
    const hdr = $('.hdr', app);
    if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8);
    if (route.name === 'done' && S.order && !S.order.pushed) {
      S.order.pushed = true; save();
      setTimeout(() => push({ title: `🛍 Новый заказ №${S.order.no} · ${rub(S.order.total)}`, text: `Оплачен ${S.order.pay === 'sbp' ? 'по СБП' : 'картой'} · ${things(S.order.count)} · ${S.order.delivery.short}`, go: 'Открыть карточку заказа' }), 1800);
    }
    if (route.name === 'home') maybeCoach();
  }

  // ---------- scrollers & drag-to-scroll (desktop mouse ergonomics) ----------
  function enableDrag(el) {
    el.classList.add('can-drag');
    let down = false, dragged = false, x0 = 0, s0 = 0;
    const onMove = e => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!dragged && Math.abs(dx) > 6) { dragged = true; el.classList.add('dragging'); }
      if (dragged) el.scrollLeft = s0 - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.classList.remove('dragging');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      if (dragged) setTimeout(() => { dragged = false; }, 0);
    };
    el.addEventListener('mousedown', e => {
      if (e.button !== 0 || e.target.closest('button, input, select, textarea')) return;
      down = true; dragged = false; x0 = e.clientX; s0 = el.scrollLeft;
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  }
  function setupScrollers() {
    $$('.scroller', app).forEach(sc => {
      if (sc.parentElement && sc.parentElement.classList.contains('sc-wrap')) return;
      const wrap = document.createElement('div');
      const compact = sc.classList.contains('b-chips') || sc.classList.contains('cat__tabs') || sc.classList.contains('b-circles');
      wrap.className = 'sc-wrap' + (compact ? ' sc-wrap--compact' : '');
      sc.parentNode.insertBefore(wrap, sc);
      wrap.appendChild(sc);
      const btnL = document.createElement('button');
      btnL.type = 'button'; btnL.className = 'sc-nav sc-nav--l off'; btnL.setAttribute('aria-label', 'Прокрутить влево');
      btnL.innerHTML = ic('left', compact ? 'xs' : 's');
      const btnR = document.createElement('button');
      btnR.type = 'button'; btnR.className = 'sc-nav sc-nav--r off'; btnR.setAttribute('aria-label', 'Прокрутить вправо');
      btnR.innerHTML = ic('right', compact ? 'xs' : 's');
      wrap.append(btnL, btnR);
      const sync = () => {
        const max = sc.scrollWidth - sc.clientWidth;
        const can = max > 4;
        sc.classList.toggle('can-drag', can);
        btnL.classList.toggle('off', !can || sc.scrollLeft <= 2);
        btnR.classList.toggle('off', !can || sc.scrollLeft >= max - 2);
      };
      const step = () => Math.max(240, Math.round(sc.clientWidth * 0.72));
      btnL.addEventListener('click', () => sc.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
      btnR.addEventListener('click', () => sc.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
      sc.addEventListener('scroll', sync, { passive: true });
      enableDrag(sc);
      if ('ResizeObserver' in window) new ResizeObserver(sync).observe(sc);
      requestAnimationFrame(sync);
    });
  }

  // ---------- shared chrome ----------
  const logoImg = (cls) => `<img class="${cls}" src="${IMG}avatar.webp" alt="" width="640" height="640" decoding="async">`;

  // ====================== CONCEPT A — «Бутик» ======================
  function aHeader() {
    return `<div class="a-strip"><span>Акция 1 · 2 · 4 — до −35%</span><i></i><span class="hide-s">Примерка в шоуруме</span><i class="hide-s"></i><span>Доставка по России</span></div>
    <header class="hdr ah">
      <div class="ah__bar wrap">
        <button class="ah__btn" data-act="menu" aria-label="Меню">${ic('menu')}</button>
        <nav class="ah__nav ah__nav--l"><a href="#/catalog?cat=new">Новинки</a><a href="#/catalog?cat=family">Family look</a><a href="#/catalog?cat=big">До 8XL</a></nav>
        <a class="ah__logo" href="#/" aria-label="BullDogsStory — на главную">${logoImg('ah__ava')}<span class="ah__wm"><b>BullDogsStory</b><i>История бульдогов</i></span></a>
        <nav class="ah__nav ah__nav--r"><a href="#/catalog?cat=toy">Игрушки</a><a href="#/catalog?cat=promo">Акция</a><a href="#/#showroom" data-act="scroll" data-to="showroom">Шоурум</a></nav>
        <button class="ah__btn ah__bag" data-act="cart" aria-label="Корзина">${ic('bag')}<span class="cnt" hidden>0</span></button>
      </div>
    </header>`;
  }
  function aCard(p, o = {}) {
    const img = p.imgs[0];
    return `<article class="ac rv" style="--d:${o.i || 0}">
      <a class="ac__img ph" href="#/product/${p.id}">${pic(img.src, p.name, { pos: img.pos })}${badgeHtml(p, 'ac__bdg')}</a>
      <button class="ac__fav${S.fav.has(p.id) ? ' on' : ''}" data-act="fav" data-id="${p.id}" aria-label="В избранное">${ic('heart', 's')}</button>
      <a class="ac__body" href="#/product/${p.id}">
        <span class="ac__k">${esc(p.kicker)}</span>
        <h3 class="ac__n">${esc(p.name)}</h3>
        ${priceHtml(p, 'ac__pr')}
        ${p.sizes ? `<span class="ac__sz">${range(p)}</span>` : ''}
        ${mineHtml(p, 'ac__mine')}
      </a></article>`;
  }
  function aSeal() {
    return `<svg class="a-seal" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="sealp" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs>
      <circle cx="60" cy="60" r="58" class="a-seal__bg"/><circle cx="60" cy="60" r="33" class="a-seal__in"/>
      <text class="a-seal__t"><textPath href="#sealp" textLength="279" lengthAdjust="spacing">РАЗМЕРЫ XS — 8XL · ПРИМЕРКА В БЕЛГОРОДЕ ·</textPath></text>
      <g transform="translate(46 45) scale(1.15)" class="a-seal__paw">${ICONS.paw}</g></svg>`;
  }
  function aHome() {
    const news = ['flowers', 'teddy', 'sherpa', 'corduroy', 'zigzag', 'college', 'fjord'].map(id => P[id]);
    const cats = [
      ['family', 'Family look', 'p-teddy.webp', '35% 55%', 'Одинаковые образы — для вас и хвостика'],
      ['big', 'До 8XL', 'p-sherpa.webp', '50% 60%', 'Для больших мальчиков и девочек'],
      ['vest', 'Жилеты', 'p-fjord.webp', '50% 55%'],
      ['jacket', 'Куртки', 'p-emerald.webp', '45% 75%'],
      ['sweater', 'Кофты', 'p-zigzag.webp', '30% 55%'],
      ['toy', 'Игрушки', 't-octopus.webp', '50% 60%'],
    ];
    return `
    <section class="a-hero">
      <img class="a-wc a-wc--1" src="${IMG}wc-rose.webp" alt="" aria-hidden="true">
      <img class="a-wc a-wc--2" src="${IMG}wc-mint.webp" alt="" aria-hidden="true">
      <svg class="a-curve" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="M380 20C250 90 330 220 200 280S20 360 60 520"/><path d="M400 70C300 120 360 240 240 300S60 400 100 590"/></svg>
      <div class="a-hero__in wrap">
        <div class="a-hero__txt">
          <p class="a-script a-hero__eye hi">История бульдогов</p>
          <h1 class="a-hero__h hi" style="--d:1">Наряды для бульдогов <em>и других хвостиков</em></h1>
          <p class="a-hero__sub hi" style="--d:2">Шоурум с примеркой в Белгороде и доставка по всей России. Размеры от XS до 8XL.</p>
          <div class="a-hero__cta hi" style="--d:3">
            <a class="btn btn--main" href="#/catalog">Смотреть коллекцию</a>
            <button class="a-link" data-act="finder">Подобрать размер ${ic('arrow', 's')}</button>
          </div>
        </div>
        <div class="a-hero__art hi" style="--d:1">
          <div class="a-arch">${pic('p-flowers.webp', 'Бульдог и хозяйка в одинаковых жилетках с цветами', { eager: 1, pos: '36% 50%' })}</div>
          ${aSeal()}
          <a class="a-hero__tag" href="#/product/flowers"><span>Family look «Цветы»</span><b>жилетка + свитшот · ${rub(4900)}</b></a>
        </div>
      </div>
    </section>

    <section class="a-perks wrap">
      <div class="rv">${ic('store')}<b>Примерка</b><span>в шоуруме в Белгороде</span></div>
      <div class="rv" style="--d:1">${ic('truck')}<b>Доставка</b><span>СДЭК и Яндекс по России</span></div>
      <div class="rv" style="--d:2">${ic('ruler')}<b>XS — 8XL</b><span>подбор по меркам</span></div>
    </section>

    <section class="section a-new">
      <div class="wrap">
        <div class="a-head rv"><p class="a-script">осень в цветах</p><h2 class="a-h2">Новинки сезона</h2><a class="a-more" href="#/catalog?cat=new">Вся коллекция ${ic('arrow', 's')}</a></div>
        <div class="scroller a-row">${news.map((p, i) => aCard(p, { i })).join('')}</div>
      </div>
    </section>

    <section class="section a-cats">
      <div class="wrap">
        <div class="a-head a-head--c rv"><span class="a-num">01 — 06</span><h2 class="a-h2">Гардероб <em>хвостика</em></h2></div>
        <div class="a-catgrid">${cats.map(([id, n, img, pos, sub], i) => `
          <a class="a-cat a-cat--${i} rv" style="--d:${i % 3}" href="#/catalog?cat=${id}">
            <span class="ph">${pic(img, n, { pos })}</span>
            <span class="a-cat__cap"><i>0${i + 1}</i><b>${n}</b>${sub ? `<em>${sub}</em>` : ''}</span></a>`).join('')}
        </div>
      </div>
    </section>

    <section class="section a-real">
      <div class="wrap a-real__in">
        <div class="a-real__txt rv">
          <p class="a-script">без сюрпризов</p>
          <h2 class="a-h2">Как на образе — <em>так и в жизни</em></h2>
          <p>Посадку показываем на красивых образах, а рядом — реальное фото вещи и фото покупателей. Вы точно знаете, что придёт.</p>
          <a class="a-link" href="#/product/flowers">Открыть жилетку «Цветы» ${ic('arrow', 's')}</a>
        </div>
        <div class="a-real__pair">
          <figure class="a-real__f a-real__f--1 rv">${pic('p-flowers.webp', 'Образ: бульдог в жилетке с цветами', { pos: '34% 50%' })}<figcaption><span class="badge-ai">${ic('spark')}Образ</span></figcaption></figure>
          <figure class="a-real__f a-real__f--2 rv" style="--d:2">${pic('r-flowers-chi.webp', 'Покупатель: чихуахуа в той же жилетке', { pos: '50% 40%' })}<figcaption><span class="badge-real">${ic('camera')}В жизни</span></figcaption></figure>
          <svg class="a-real__arrow" viewBox="0 0 120 60" aria-hidden="true"><path d="M6 40C30 6 80 4 108 30"/><path d="M96 31l12 0-3-11"/></svg>
        </div>
      </div>
    </section>

    <section class="a-ladder">
      <div class="wrap a-ladder__in rv">
        <div class="a-ladder__h"><p class="a-script">чем больше — тем выгоднее</p><h2 class="a-h2">Акция <em>1 · 2 · 4</em></h2></div>
        <ol class="a-ladder__steps">
          <li><b>1</b><span>вещь</span><strong>−20%</strong></li>
          <li><b>2</b><span>вещи</span><strong>−30%</strong></li>
          <li><b>4</b><span>и больше</span><strong>−35%</strong></li>
        </ol>
        <p class="a-ladder__n">На вещи с пометкой «Акция 1·2·4». Скидка считается в корзине автоматически.</p>
        <a class="btn btn--main" href="#/catalog?cat=promo">Выбрать вещи из акции</a>
      </div>
    </section>

    <section class="section a-fit" id="fit">
      <div class="wrap a-fit__in">
        <div class="a-fit__txt rv">
          <p class="a-script">идеальная посадка</p>
          <h2 class="a-h2">Подберём размер <em>по двум меркам</em></h2>
          <p>У бульдогов широкая грудь и короткая спинка — поэтому решающей считаем грудь. Измерьте хвостика сантиметровой лентой — займёт минуту.</p>
        </div>
        <div class="a-fit__card rv" style="--d:1">${finderForm('', 'finder--inline')}</div>
      </div>
    </section>

    <section class="section a-box">
      <div class="wrap a-box__in">
        <div class="a-box__img rv"><span class="ph">${pic('box-toys.webp', 'Коробка с игрушками', { pos: '50% 50%' })}</span><span class="a-box__q">?</span></div>
        <div class="a-box__txt rv" style="--d:1">
          <p class="a-script">сюрприз внутри</p>
          <h2 class="a-h2">Секрет-бокс</h2>
          <p>Вы выбираете только размер бокса — игрушки собираем мы. Какие именно попадутся, узнаете после открытия.</p>
          <div class="a-box__opts">
            <a href="#/product/box"><b>5 игрушек</b><span>${rub(1590)}</span><s>${rub(2610)}</s></a>
            <a href="#/product/box"><b>7 игрушек</b><span>${rub(1990)}</span><s>${rub(2870)}</s></a>
          </div>
        </div>
      </div>
    </section>

    <section class="section a-rev">
      <div class="wrap">
        <div class="a-head a-head--c rv"><p class="a-script">#довольныйклиент</p><h2 class="a-h2">Наши <em>хвостики</em></h2></div>
        <div class="scroller a-rev__row">${REVIEWS.map((r, i) => `
          <figure class="a-pol rv" style="--r:${[-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5][i % 8]}deg;--d:${i % 4}">
            <span class="ph">${pic(r.img, 'Собака покупателя в одежде BullDogsStory', { pos: r.pos })}</span>
            <figcaption>${esc(r.text)}</figcaption></figure>`).join('')}
        </div>
      </div>
    </section>

    ${aShowroom()}
    ${aStory()}`;
  }
  function aShowroom() {
    return `<section class="section a-shop" id="showroom">
      <div class="wrap a-shop__in">
        <div class="a-shop__img rv"><div class="a-arch a-arch--sm">${pic('shop-1.webp', 'Шоурум BullDogsStory: стойки с одеждой', { pos: '50% 50%' })}</div>
          <span class="a-shop__mini ph">${pic('shop-2.webp', 'Шоурум изнутри', { pos: '50% 50%' })}</span></div>
        <div class="a-shop__txt rv" style="--d:1">
          <p class="a-script">приходите в гости</p>
          <h2 class="a-h2">Шоурум <em>в Белгороде</em></h2>
          <p class="a-shop__addr">${ic('pin', 's')}${esc(SHOP.address)}</p>
          <p>Сотни моделей на стойках — от XS до 8XL. Примерка — приходите с хвостиком, подберём размер на месте. Будем рады видеть вас на примерке!</p>
          <div class="a-shop__btns">
            <a class="btn btn--main" href="${SHOP.mapUrl}" target="_blank" rel="noopener">${ic('pin', 's')}Построить маршрут</a>
            <a class="btn btn--ghost" href="${SHOP.tg}" target="_blank" rel="noopener">${ic('tg', 's')}Написать нам</a>
          </div>
        </div>
      </div>
    </section>`;
  }
  function aStory() {
    return `<section class="section a-story">
      <img class="a-wc a-wc--3" src="${IMG}wc-soft.webp" alt="" aria-hidden="true">
      <div class="wrap a-story__in">
        <div class="a-story__ava rv">${logoImg('')}</div>
        <div class="a-story__txt rv" style="--d:1">
          <p class="a-script">История бульдогов</p>
          <h2 class="a-h2">Мы знаем, как важно подобрать <em>идеальный наряд</em> для любимца</h2>
          <p>BullDogsStory начался с любви к нашим бульдогам — и вырос в шоурум, куда приходят хвостики всех размеров. Часть нашей прибыли мы переводим приюту «Добрый Дом».</p>
          <div class="todo">${ic('camera')}<span>Здесь будут Селина и Бэтмен — фото хозяйских бульдогов</span></div>
        </div>
      </div>
    </section>`;
  }
  function aFooter() {
    return `<footer class="af">
      <div class="wrap af__in">
        <div class="af__brand">${logoImg('af__ava')}<div><b>BullDogsStory</b><p class="a-script">История бульдогов</p></div></div>
        <div class="af__cols">
          <div><h4>Магазин</h4><a href="#/catalog?cat=new">Новинки</a><a href="#/catalog?cat=family">Family look</a><a href="#/catalog?cat=big">До 8XL</a><a href="#/catalog?cat=toy">Игрушки</a><a href="#/catalog?cat=pre">Предзаказ</a></div>
          <div><h4>Покупателям</h4><a href="#/" data-act="finder">Подбор размера</a><a href="#/" data-act="legal">Доставка и оплата</a><a href="#/" data-act="legal">Обмен и возврат</a><a href="#/" data-act="legal">Оферта</a><a href="#/" data-act="legal">Политика конфиденциальности</a></div>
          <div><h4>Шоурум</h4><p>${esc(SHOP.address)}</p><a href="${SHOP.tg}" target="_blank" rel="noopener">Telegram</a><a href="${SHOP.vk}" target="_blank" rel="noopener">ВКонтакте</a></div>
        </div>
        <p class="af__legal">© 2026 BullDogsStory · Реквизиты ИП появятся здесь при запуске</p>
      </div>
    </footer>`;
  }
  function aMenu() {
    const items = [['new', 'Новинки'], ['family', 'Family look'], ['big', 'До 8XL'], ['vest', 'Жилеты'], ['jacket', 'Куртки и комбинезоны'], ['sweater', 'Кофты'], ['toy', 'Игрушки и Секрет-бокс'], ['promo', 'Акция 1 · 2 · 4'], ['pre', 'Предзаказ']];
    return `<nav class="am">
      <img class="a-wc am__wc" src="${IMG}wc-rose.webp" alt="" aria-hidden="true">
      ${items.map(([id, n], i) => `<a class="am__a" href="#/catalog?cat=${id}" style="--i:${i}"><i>0${i + 1}</i>${n}</a>`).join('')}
      <div class="am__foot">
        <button class="am__fit" data-act="finder">${ic('ruler', 's')}Подобрать размер по меркам</button>
        <p class="a-script">до встречи в шоуруме</p>
        <p>${esc(SHOP.address)}</p>
        <div class="am__soc"><a href="${SHOP.tg}" target="_blank" rel="noopener">${ic('tg', 's')}Telegram</a><a href="${SHOP.vk}" target="_blank" rel="noopener">${ic('vk', 's')}ВКонтакте</a></div>
      </div></nav>`;
  }

  // ====================== CONCEPT B — «Магазин» ======================
  function bHeader() {
    return `<header class="hdr bh">
      <div class="bh__bar wrap">
        <a class="bh__logo" href="#/" aria-label="BullDogsStory — на главную"><span class="bh__stk">${logoImg('')}</span><span class="bh__wm">BullDogs<b>Story</b></span></a>
        <nav class="bh__nav"><a href="#/catalog">Каталог</a><a href="#/catalog?cat=new">Новинки</a><a href="#/catalog?cat=promo">Акция</a><a href="#/catalog?cat=big">До 8XL</a><a href="#/catalog?cat=toy">Игрушки</a></nav>
        <div class="bh__ic">
          <button class="bh__btn hide-s" data-act="finder" aria-label="Подбор размера">${ic('ruler')}</button>
          <a class="bh__btn" href="#/catalog?cat=fav" aria-label="Избранное">${ic('heart')}<span class="fcnt"${S.fav.size ? '' : ' hidden'}>${S.fav.size}</span></a>
          <button class="bh__btn" data-act="cart" aria-label="Корзина">${ic('bag')}<span class="cnt" hidden>0</span></button>
        </div>
      </div>
    </header>`;
  }
  function bCard(p, o = {}) {
    const img = p.imgs[0];
    const quick = p.status === 'pre'
      ? `<button class="bc__q bc__q--pre" data-act="pre" data-id="${p.id}" aria-label="Забронировать">${ic('clock', 's')}</button>`
      : `<button class="bc__q" data-act="quick" data-id="${p.id}" aria-label="Быстро добавить в корзину">${ic('plus', 's')}</button>`;
    return `<article class="bc rv" style="--d:${(o.i || 0) % 4}">
      <a class="bc__img ph" href="#/product/${p.id}">${pic(img.src, p.name, { pos: img.pos })}${badgeHtml(p, 'bc__bdg')}</a>
      <button class="bc__fav${S.fav.has(p.id) ? ' on' : ''}" data-act="fav" data-id="${p.id}" aria-label="В избранное">${ic('heart', 's')}</button>
      ${quick}
      <a class="bc__body" href="#/product/${p.id}">
        ${priceHtml(p, 'bc__pr')}
        <h3 class="bc__n">${esc(p.name)}</h3>
        <span class="bc__meta">${p.sizes ? range(p) : esc(p.kicker)}${p.status === 'pre' ? ` · поставка ${p.eta}` : ''}</span>
        ${mineHtml(p, 'bc__mine')}
      </a></article>`;
  }
  function bChips(active = '') {
    const chips = [['new', 'Новинки'], ['promo', 'Акция −35%'], ['big', '5XL–8XL'], ['family', 'Family look'], ['pre', 'Предзаказ'], ['toy', 'Игрушки'], ['vest', 'Жилеты'], ['jacket', 'Куртки']];
    return `<div class="scroller b-chips">${chips.map(([id, n]) => `<a class="chip${active === id ? ' on' : ''}" href="#/catalog?cat=${id}">${n}</a>`).join('')}</div>`;
  }
  function bHome() {
    const hits = ['flowers', 'zigzag', 'paw', 'sherpa', 'n68', 'college', 'corduroy', 'snow'].map(id => P[id]);
    const circles = [['family', 'Family look', 'p-teddy.webp', '35% 50%'], ['big', 'До 8XL', 'p-sherpa.webp', '50% 60%'], ['vest', 'Жилеты', 'p-paw.webp', '50% 55%'], ['jacket', 'Куртки', 'p-emerald.webp', '45% 72%'], ['sweater', 'Кофты', 'p-zigzag.webp', '30% 55%'], ['toy', 'Игрушки', 't-dino.webp', '50% 50%'], ['pre', 'Предзаказ', 'p-sherpa-wine.webp', '50% 55%']];
    return `
    <div class="wrap b-top">
      <form class="b-search" data-form="search" role="search"><label>${ic('search', 's')}<input name="q" type="search" placeholder="Комбинезон, жилет, 5XL…" enterkeyhint="search" autocomplete="off"></label></form>
      ${bChips()}
    </div>

    <section class="wrap b-hero-w">
      <a class="b-hero hi" href="#/catalog">
        <span class="ph b-hero__img">${pic('p-zigzag.webp', 'Бульдог в вязаной кофте «Зигзаг» на осенней улице', { eager: 1, pos: '28% 55%' })}</span>
        <span class="b-hero__tag">Новая коллекция</span>
        <span class="b-hero__txt">
          <span class="b-hero__h">Одежда<br>для хвостиков<br><span class="b-hero__s">XS—8XL</span></span>
          <span class="b-hero__cta">В каталог ${ic('arrow', 's')}</span>
        </span>
      </a>
    </section>

    <section class="wrap b-promos">
      <a class="b-promo b-promo--sale rv" href="#/catalog?cat=promo">
        <span class="b-promo__k">Акция 1 · 2 · 4</span><span class="b-promo__big">−35%</span>
        <span class="b-promo__n">1 вещь −20% · 2 — −30% · 4 — −35%</span></a>
      <a class="b-promo b-promo--box rv" style="--d:1" href="#/product/box">
        <span class="b-promo__k">Секрет-бокс</span><span class="b-promo__mid">от ${rub(1590)}</span>
        <span class="b-promo__n">5 или 7 игрушек-сюрпризов</span>
        <span class="b-promo__img">${pic('box-toys.webp', '', { pos: '50% 40%' })}</span></a>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <div class="scroller b-circles">${circles.map(([id, n, img, pos]) => `<a class="b-circ" href="#/catalog?cat=${id}"><span class="ph">${pic(img, '', { pos })}</span><b>${n}</b></a>`).join('')}</div>
      </div>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <div class="b-head"><h2 class="b-h2">Хиты недели</h2><a class="b-more" href="#/catalog">Все ${ic('right', 's')}</a></div>
        <div class="grid b-grid">${hits.map((p, i) => bCard(p, { i })).join('')}</div>
      </div>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <div class="b-fit rv">
          <div class="b-fit__h"><span class="b-fit__ic">${ic('ruler')}</span><div><h2 class="b-h2">Подбор размера</h2><p>Две мерки — и мы скажем ваш размер. Решающая — грудь: у бульдогов она широкая.</p></div></div>
          ${finderForm('', 'finder--inline')}
        </div>
      </div>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <a class="b-big rv" href="#/catalog?cat=big">
          <span class="ph">${pic('p-sherpa.webp', 'Бульдог в дублёнке на снегу', { pos: '50% 62%' })}</span>
          <span class="b-big__txt"><span class="b-big__k">Размеры до 8XL</span><span class="b-big__h">Большим —<br>тоже красиво</span><span class="b-big__cta">Смотреть ${ic('arrow', 's')}</span></span>
        </a>
      </div>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <div class="b-head"><h2 class="b-h2">Образ и реальность</h2></div>
        <div class="b-real rv">
          <figure>${pic('p-flowers.webp', 'Образ: бульдог в жилетке с цветами', { pos: '34% 50%' })}<span class="badge-ai">${ic('spark')}Образ</span></figure>
          <figure>${pic('r-flowers-chi2.webp', 'Реальное фото жилетки с биркой', { pos: '50% 55%' })}<span class="badge-real">${ic('camera')}Реальное фото</span></figure>
          <p>В каждой карточке — образ для посадки <b>и</b> реальное фото вещи. Без сюрпризов.</p>
        </div>
      </div>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <div class="b-head"><h2 class="b-h2">#довольныйклиент</h2><a class="b-more" href="${SHOP.channel}" target="_blank" rel="noopener">Канал ${ic('right', 's')}</a></div>
        <div class="scroller b-revs">${REVIEWS.map((r, i) => `<figure class="b-rev rv" style="--d:${i % 4}"><span class="ph">${pic(r.img, 'Собака покупателя', { pos: r.pos })}</span><figcaption>${esc(r.text)}</figcaption></figure>`).join('')}</div>
      </div>
    </section>

    <section class="b-sec" id="showroom">
      <div class="wrap">
        <div class="b-shop rv">
          <span class="ph b-shop__img">${pic('shop-wide.webp', 'Шоурум BullDogsStory', { pos: '50% 50%' })}</span>
          <div class="b-shop__txt">
            <span class="b-shop__k">${ic('store', 's')}Шоурум с примеркой</span>
            <h2 class="b-h2">${esc(SHOP.address)}</h2>
            <p>Приходите с хвостиком — подберём размер на месте. Будем рады видеть вас на примерке!</p>
            <div class="b-shop__btns"><a class="btn btn--main" href="${SHOP.mapUrl}" target="_blank" rel="noopener">${ic('pin', 's')}Маршрут</a><a class="btn btn--ghost" href="${SHOP.tg}" target="_blank" rel="noopener">${ic('tg', 's')}Написать</a></div>
          </div>
        </div>
      </div>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <div class="b-story rv">
          <span class="b-story__ava">${logoImg('')}</span>
          <div>
            <h2 class="b-h2">История бульдогов</h2>
            <p>Мы знаем, как важно подобрать идеальный наряд для любимца. Часть нашей прибыли мы переводим приюту «Добрый Дом».</p>
          </div>
          <div class="todo">${ic('camera')}<span>Здесь будут Селина и Бэтмен — фото хозяйских бульдогов</span></div>
        </div>
      </div>
    </section>`;
  }
  function bFooter() {
    return `<footer class="bf">
      <div class="wrap">
        <div class="bf__brand">${logoImg('bf__ava')}<span class="bh__wm">BullDogs<b>Story</b></span></div>
        <div class="bf__cols">
          <div><h4>Каталог</h4><a href="#/catalog?cat=new">Новинки</a><a href="#/catalog?cat=family">Family look</a><a href="#/catalog?cat=big">До 8XL</a><a href="#/catalog?cat=toy">Игрушки</a></div>
          <div><h4>Помощь</h4><a href="#/" data-act="finder">Подбор размера</a><a href="#/" data-act="legal">Доставка и оплата</a><a href="#/" data-act="legal">Обмен и возврат</a><a href="#/" data-act="legal">Оферта и политика</a></div>
        </div>
        <div class="bf__soc"><a href="${SHOP.tg}" target="_blank" rel="noopener">${ic('tg', 's')}Telegram</a><a href="${SHOP.vk}" target="_blank" rel="noopener">${ic('vk', 's')}ВКонтакте</a></div>
        <p class="bf__legal">© 2026 BullDogsStory · ${esc(SHOP.address)}<br>Реквизиты ИП появятся здесь при запуске</p>
      </div>
    </footer>`;
  }
  function bTabs() {
    const n = route.name;
    return `<nav class="btab" aria-label="Навигация">
      <a href="#/" class="${n === 'home' ? 'on' : ''}">${ic('home')}<span>Главная</span></a>
      <a href="#/catalog" class="${n === 'catalog' ? 'on' : ''}">${ic('grid')}<span>Каталог</span></a>
      <button data-act="finder">${ic('ruler')}<span>Подбор</span></button>
      <button data-act="cart">${ic('bag')}<span>Корзина</span><span class="cnt" hidden>0</span></button>
    </nav>`;
  }
  function miniFooter() {
    return `<footer class="mf"><div class="wrap">${ic('shield', 's')}<span>Безопасная оплата через банк · чек по 54-ФЗ · обмен и возврат 7 дней</span></div></footer>`;
  }

  // ====================== Catalog (shared) ======================
  const CAT_NAMES = { all: 'Все товары', new: 'Новинки', family: 'Family look', big: 'Размеры до 8XL', vest: 'Жилеты', jacket: 'Куртки и комбинезоны', sweater: 'Кофты', toy: 'Игрушки', promo: 'Акция 1 · 2 · 4', pre: 'Предзаказ', fav: 'Избранное' };
  function matches(p, cat, q) {
    switch (cat) {
      case 'new': if (!p.tags.includes('new')) return false; break;
      case 'family': if (!p.tags.includes('family')) return false; break;
      case 'big': if (!(p.tags.includes('big') || (p.sizes && p.sizes.some(s => ['5XL', '6XL', '7XL', '8XL'].includes(s.s))))) return false; break;
      case 'vest': if (!p.tags.includes('vest')) return false; break;
      case 'jacket': if (p.cat !== 'jacket') return false; break;
      case 'sweater': if (p.cat !== 'sweater') return false; break;
      case 'toy': if (p.cat !== 'toy' && p.cat !== 'box') return false; break;
      case 'promo': if (!p.promo) return false; break;
      case 'pre': if (p.status !== 'pre') return false; break;
      case 'fav': if (!S.fav.has(p.id)) return false; break;
    }
    const f = S.filter;
    if (f.sizes.length && !(p.sizes && p.sizes.some(s => f.sizes.includes(s.s) && (s.stock > 0 || p.status === 'pre')))) return false;
    if (f.stock && (p.status === 'pre' || stockTotal(p) === 0)) return false;
    if (q) {
      const t = q.toLowerCase().trim();
      const sizeQ = t.toUpperCase().replace(/\s/g, '');
      if (GRID.some(g => g.s === sizeQ)) return hasSize(p, sizeQ);
      const hay = (p.name + ' ' + p.kicker + ' ' + (p.material || '') + ' ' + p.desc).toLowerCase();
      return t.split(/\s+/).every(w => hay.includes(w.slice(0, Math.max(4, w.length - 2))));
    }
    return true;
  }
  function listFor(cat, q) {
    const items = PRODUCTS.filter(p => matches(p, cat, q));
    const s = S.filter.sort;
    if (s === 'cheap') items.sort((a, b) => minPrice(a) - minPrice(b));
    if (s === 'exp') items.sort((a, b) => minPrice(b) - minPrice(a));
    if (s === 'new') items.sort((a, b) => b.tags.includes('new') - a.tags.includes('new'));
    return items;
  }
  function catalogPage() {
    const cat = route.q.get('cat') || 'all';
    const q = route.q.get('q') || '';
    const sz = route.q.get('size');
    if (sz && GRID.some(g => g.s === sz)) { S.filter.sizes = [sz]; route.q.delete('size'); history.replaceState(history.state, '', '#/catalog' + (route.q.toString() ? '?' + route.q : '')); route.key = location.hash.slice(1); }
    const items = listFor(cat, q);
    const card = S.c === 'a' ? aCard : bCard;
    const fN = S.filter.sizes.length + (S.filter.stock ? 1 : 0);
    const tabs = ['all', 'new', 'promo', 'family', 'big', 'vest', 'jacket', 'sweater', 'toy', 'pre'];
    const title = q ? `«${esc(q)}»` : CAT_NAMES[cat] || 'Каталог';
    const promoNote = cat === 'promo' ? `<div class="cat__promo rv"><b>1 вещь −20% · 2 — −30% · 4 и больше — −35%</b><span>Скидка считается в корзине автоматически</span></div>` : '';
    const preNote = cat === 'pre' ? `<div class="cat__promo rv"><b>Предзаказ без предоплаты</b><span>Бронируете размер — мы пишем, когда товар приедет</span></div>` : '';
    return `<div class="cat wrap">
      ${S.c === 'b' ? `<form class="b-search" data-form="search" role="search"><label>${ic('search', 's')}<input name="q" type="search" value="${esc(q)}" placeholder="Комбинезон, жилет, 5XL…" enterkeyhint="search" autocomplete="off"></label></form>` : ''}
      <div class="cat__head">
        ${S.c === 'a' ? `<p class="a-script">коллекция</p>` : ''}
        <h1 class="cat__h">${title}</h1>
        <span class="cat__n">${items.length} ${plural(items.length, 'товар', 'товара', 'товаров')}</span>
      </div>
      <div class="scroller cat__tabs">${tabs.map(t => `<a class="chip${t === cat ? ' on' : ''}" href="#/catalog${t === 'all' ? '' : '?cat=' + t}">${t === 'all' ? 'Все' : t === 'promo' ? 'Акция 1·2·4' : CAT_NAMES[t].replace('Размеры до', 'До').replace(' и комбинезоны', '')}</a>`).join('')}</div>
      <div class="cat__bar">
        <button class="cat__fbtn" data-act="filter">${ic('filter', 's')}Фильтры${fN ? `<span>${fN}</span>` : ''}</button>
        ${S.filter.sizes.length ? `<button class="chip chip--x" data-act="clear-sizes">Размер: ${S.filter.sizes.join(', ')} ${ic('close', 'xs')}</button>` : ''}
        <label class="cat__sort"><span class="vh">Сортировка</span><select data-act="sort">
          ${[['pop', 'Популярные'], ['new', 'Сначала новинки'], ['cheap', 'Сначала дешевле'], ['exp', 'Сначала дороже']].map(([v, n]) => `<option value="${v}"${S.filter.sort === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      ${promoNote}${preNote}
      ${items.length ? `<div class="grid cat__grid">${items.map((p, i) => card(p, { i })).join('')}</div>`
        : `<div class="empty">${ic(cat === 'fav' ? 'heart' : 'search')}<b>${cat === 'fav' ? 'Пока пусто' : 'Ничего не нашли'}</b>${cat === 'fav' ? 'Нажмите ♡ на понравившейся вещи' : 'Попробуйте другой размер или сбросьте фильтры'}<br><br><a class="btn btn--ghost" href="#/catalog" data-act="reset-filter">Весь каталог</a></div>`}
    </div>`;
  }
  function filterSheet() {
    const f = S.filter;
    const body = `<div class="flt">
      <h3 class="flt__h">Размер</h3>
      <div class="sizes">${GRID.map(g => `<button class="sz" data-act="fsize" data-s="${g.s}" aria-pressed="${f.sizes.includes(g.s)}">${g.s}${S.measure && S.measure.s === g.s ? '<span class="mine">ваш</span>' : ''}</button>`).join('')}</div>
      <label class="check flt__stock"><input type="checkbox" data-act="fstock"${f.stock ? ' checked' : ''}><i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>Только в наличии<br><small>без предзаказов</small></span></label>
      ${S.measure ? '' : `<button class="a-link flt__fit" data-act="finder">${ic('ruler', 's')}Не знаете размер? Подберём по меркам</button>`}
    </div>`;
    const n = listFor(route.q.get('cat') || 'all', route.q.get('q') || '').length;
    openSheet({ title: 'Фильтры', body, foot: `<div class="foot2"><button class="btn btn--ghost" data-act="freset">Сбросить</button><button class="btn btn--main" data-act="fapply">Показать ${n}</button></div>`, cls: 'sheet--flt' });
  }

  // ====================== Product page (shared) ======================
  function productPage(p) {
    if (PS.id !== p.id) {
      const mine = S.measure && p.sizes && p.sizes.find(x => x.s === S.measure.s && (x.stock > 0 || p.status === 'pre'));
      PS = { id: p.id, s: mine ? mine.s : null, v: p.variants ? p.variants[0].id : null };
    }
    const kinds = { ai: ['badge-ai', 'spark', 'Образ на модели'], real: ['badge-real', 'camera', 'Реальное фото вещи'], client: ['badge-real', 'camera', 'Фото покупателя'], photo: ['badge-real', 'camera', 'Фото из шоурума'] };
    const caps = { ai: 'Образ создан для показа посадки', real: 'Реальное фото: та же жилетка, с биркой', client: 'Фото покупателя из нашего канала', photo: 'Фото из нашего шоурума' };
    const gal = p.imgs.map((im, i) => `<figure class="gal__i ph" data-cap="${esc(im.cap || caps[im.kind])}">${pic(im.src, p.name + ' — фото ' + (i + 1), { pos: im.pos, eager: i === 0 })}<span class="${kinds[im.kind][0]}">${ic(kinds[im.kind][1])}${kinds[im.kind][2]}</span></figure>`).join('');
    const hasAi = p.imgs.some(i => i.kind === 'ai'), hasReal = p.imgs.some(i => i.kind !== 'ai');
    const cross = ['box', 'octopus', 'ball', 'zigzag', 'paw', 'n68', 'cow'].filter(id => id !== p.id).slice(0, 6).map(id => P[id]);
    const card = S.c === 'a' ? aCard : bCard;
    const priceNow = curPrice(p);
    const pre = p.status === 'pre';
    return `<div class="pp">
      <div class="pp__top wrap">
        <a class="pp__back" href="#/catalog" data-act="back">${ic('left', 's')}<span>Назад</span></a>
        <span class="pp__crumbs"><a href="#/">Главная</a> / <a href="#/catalog?cat=${p.cat === 'box' ? 'toy' : p.tags.includes('family') ? 'family' : p.cat}">${p.cat === 'toy' || p.cat === 'box' ? 'Игрушки' : p.tags.includes('family') ? 'Family look' : CAT_NAMES[p.cat] || 'Каталог'}</a></span>
      </div>
      <div class="pp__grid wrap">
        <div class="pp__gal">
          <div class="gal__stage">
            <div class="gal">${gal}</div>
            ${p.imgs.length > 1 ? `<button type="button" class="gal__nav gal__nav--l off" data-gal="-1" aria-label="Предыдущее фото">${ic('left', 's')}</button><button type="button" class="gal__nav gal__nav--r" data-gal="1" aria-label="Следующее фото">${ic('right', 's')}</button>` : ''}
            <button class="pp__fav${S.fav.has(p.id) ? ' on' : ''}" data-act="fav" data-id="${p.id}" aria-label="В избранное">${ic('heart')}</button>
            ${badgeHtml(p, 'pp__bdg')}
          </div>
          ${p.imgs.length > 1 ? `<div class="gal__dots">${p.imgs.map((_, i) => `<button type="button" class="${i ? '' : 'on'}" data-gali="${i}" aria-label="Фото ${i + 1}"></button>`).join('')}</div>` : ''}
          ${p.imgs.length > 1 ? `<div class="gal__thumbs">${p.imgs.map((im, i) => `<button type="button" class="gal__th${i ? '' : ' on'}" data-gali="${i}" aria-label="Фото ${i + 1}: ${kinds[im.kind][2]}"><span class="ph">${pic(im.src, '', { pos: im.pos })}</span><em>${im.kind === 'ai' ? 'Образ' : im.kind === 'real' ? 'Вещь' : 'В жизни'}</em></button>`).join('')}</div>` : ''}
          ${hasAi ? `<p class="gal__note">${ic('spark', 'xs')}<span class="gal__cap">${caps[p.imgs[0].kind]}</span>${hasReal ? ' · листайте →' : ''}</p>` : ''}
        </div>
        <div class="pp__info">
          <p class="pp__k">${esc(p.kicker)}</p>
          <h1 class="pp__n">${esc(p.name)}</h1>
          <div class="pp__price" id="pp-price">${ppPrice(p, priceNow)}</div>
          ${p.promo ? `<div class="pp__promo">${ic('gift', 's')}<span><b>Акция 1 · 2 · 4.</b> 1 вещь −20%, 2 — −30%, 4 и больше — −35%. Скидка посчитается в корзине.</span></div>` : ''}
          ${pre ? `<div class="pp__promo pp__promo--pre">${ic('clock', 's')}<span><b>Предзаказ · поставка ${p.eta}.</b> Бронь без предоплаты: напишем, когда приедет — тогда и оплатите.</span></div>` : ''}
          ${p.variants ? `<div class="pp__blk"><h3 class="pp__lbl">${p.cat === 'box' ? 'Размер бокса' : 'Что в комплекте'}</h3><div class="opts">${p.variants.map(v => `
            <label class="opt"><input type="radio" name="variant" value="${v.id}" data-act="variant"${PS.v === v.id ? ' checked' : ''}><span class="opt__dot"></span><span class="opt__body"><span class="opt__t">${esc(v.label)}<b>${rub(v.price)}</b></span>${v.worth ? `<span class="opt__n">Если покупать по отдельности — ${rub(v.worth)}</span>` : ''}</span></label>`).join('')}</div></div>` : ''}
          ${p.sizes ? `<div class="pp__blk" id="pp-sizes">
            <div class="pp__sizehead"><h3 class="pp__lbl">Размер${PS.s ? `: <b>${PS.s}</b>` : ''}</h3><button class="pp__fit" data-act="finder" data-id="${p.id}">${ic('ruler', 's')}${S.measure ? 'Мерки: ' + S.measure.back + ' / ' + S.measure.chest + ' см' : 'Подобрать по меркам'}</button></div>
            <div class="sizes">${p.sizes.map(s => `<button class="sz${!s.stock && !pre ? ' out' : ''}" data-act="size" data-s="${s.s}" aria-pressed="${PS.s === s.s}">${s.s}${s.stock === 1 && !pre ? '<span class="last">1</span>' : ''}${S.measure && S.measure.s === s.s ? '<span class="mine">ваш</span>' : ''}</button>`).join('')}</div>
            <p class="pp__sizemsg" aria-live="polite">${sizeMsg(p)}</p>
          </div>` : ''}
          <p class="pp__stock pp__stock--${pre ? 'pre' : isLast(p) ? 'last' : 'in'}"><i></i>${pre ? `Предзаказ · поставка ${p.eta}` : isLast(p) ? 'Остался последний' : 'В наличии · отправим за 1–2 дня'}</p>
          <div class="pp__buy">${buyBtn(p)}</div>
          <ul class="pp__perks">
            <li>${ic('store', 's')}<span>Примерка в шоуруме в Белгороде</span></li>
            <li>${ic('video', 's')}<span>Видео упаковки перед отправкой</span></li>
            <li>${ic('swap', 's')}<span>Обмен и возврат — 7 дней</span></li>
          </ul>
          <div class="pp__acc">
            <details open><summary>Описание${ic('down', 's')}</summary><div><p>${esc(p.desc)}</p></div></details>
            ${p.material ? `<details><summary>Материал и уход${ic('down', 's')}</summary><div><p>${esc(p.material)}.</p><p>Деликатная стирка при 30°, без отжима. Сушить в расправленном виде.</p></div></details>` : ''}
            ${p.sizes ? `<details><summary>Таблица размеров${ic('down', 's')}</summary><div>${sizeTable(p)}</div></details>` : ''}
            <details><summary>Доставка и оплата${ic('down', 's')}</summary><div><p><b>СДЭК</b> — от ${rub(390)}, 2–5 дней. <b>Яндекс Доставка</b> — курьером, 1–3 дня. <b>Самовывоз</b> из шоурума — бесплатно, с примеркой.</p><p>Оплата на сайте по СБП или картой, чек придёт автоматически.</p></div></details>
          </div>
        </div>
      </div>
      <section class="pp__cross">
        <div class="wrap">
          <h2 class="pp__ch">${S.c === 'a' ? 'Дополнит <em>образ</em>' : 'С этим берут'}</h2>
          <div class="scroller pp__row">${cross.map((x, i) => card(x, { i })).join('')}</div>
        </div>
      </section>
      <div class="pp__cta"><div class="pp__cta-in wrap"><div class="pp__cta-p" id="pp-cta-p">${rub(priceNow)}${PS.s ? `<span>Размер ${PS.s}</span>` : ''}</div>${buyBtn(p, true)}</div></div>
    </div>`;
  }
  function curPrice(p) { const v = p.variants && p.variants.find(x => x.id === PS.v); return v ? v.price : p.price; }
  function ppPrice(p, n) {
    if (p.status === 'pre') return `<b>${rub(n)}</b><s>${rub(p.retail)}</s><span class="pp__save">−${Math.round((1 - p.price / p.retail) * 100)}% к розничной цене</span>`;
    if (p.old) return `<b>${rub(n)}</b><s>${rub(p.old)}</s><span class="pp__save">Скидка ${rub(p.old - p.price)}</span>`;
    if (p.promo) return `<b>${rub(n)}</b><span class="pp__from">от ${rub(Math.round(n * .65))} по акции</span>`;
    return `<b>${rub(n)}</b>`;
  }
  function buyBtn(p, sticky) {
    if (p.status === 'pre') return `<button class="btn btn--main btn--wide" data-act="pre" data-id="${p.id}">${ic('clock', 's')}Забронировать размер</button>`;
    return `<button class="btn btn--main btn--wide" data-act="add">${ic('bag', 's')}В корзину${sticky ? '' : ' · ' + rub(curPrice(p))}</button>`;
  }
  function sizeMsg(p) {
    if (!PS.s) return S.measure ? '' : 'Не знаете размер? Нажмите «Подобрать по меркам» — это 2 поля.';
    const s = p.sizes.find(x => x.s === PS.s);
    const g = GRID.find(x => x.s === PS.s);
    const mine = S.measure && S.measure.s === PS.s ? ' <b class="ok">— ваш размер по меркам ✓</b>' : '';
    return `Спинка ${g.back} см · грудь ${g.chest} см${mine}${s.stock === 1 && p.status !== 'pre' ? '<br><b class="warn">Остался последний в этом размере</b>' : ''}`;
  }
  function sizeTable(p) {
    return `<table class="stbl"><thead><tr><th>Размер</th><th>Спинка</th><th>Грудь</th><th>Шея</th></tr></thead><tbody>${p.sizes.map(s => `<tr class="${S.measure && S.measure.s === s.s ? 'me' : ''}${!s.stock && p.status !== 'pre' ? ' out' : ''}"><td>${s.s}</td><td>${s.back}</td><td>${s.chest}</td><td>${s.neck}</td></tr>`).join('')}</tbody></table><p class="stbl__n">Мерки изделия в см. Решающая — грудь: выбирайте размер, где грудь изделия на 2–3 см больше обхвата груди собаки.</p>`;
  }
  function refreshProduct() {
    const p = P[PS.id]; if (!p) return;
    const box = $('#pp-sizes');
    if (box) {
      $$('.sz', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === PS.s)));
      $('.pp__lbl', box).innerHTML = `Размер${PS.s ? `: <b>${PS.s}</b>` : ''}`;
      $('.pp__sizemsg', box).innerHTML = sizeMsg(p);
    }
    $('#pp-price').innerHTML = ppPrice(p, curPrice(p));
    $('#pp-cta-p').innerHTML = `${rub(curPrice(p))}${PS.s ? `<span>Размер ${PS.s}</span>` : ''}`;
    const b = $('.pp__buy'); if (b) b.innerHTML = buyBtn(p);
  }
  function notFound() { return `<div class="wrap empty" style="padding:80px 0">${ic('search')}<b>Товар не найден</b><a class="btn btn--ghost" href="#/catalog">В каталог</a></div>`; }

  // ====================== Sheets ======================
  let sheetEl = null, scrimEl = null, sheetOnClose = null;
  function openSheet({ title = '', body = '', foot = '', cls = '', kind = 'bottom', onClose = null, label = '' }) {
    closeSheet(true);
    scrimEl = document.createElement('div'); scrimEl.className = 'scrim'; scrimEl.dataset.act = 'close';
    sheetEl = document.createElement('div');
    sheetEl.className = `sheet sheet--${kind} ${cls}`;
    sheetEl.setAttribute('role', 'dialog'); sheetEl.setAttribute('aria-modal', 'true'); sheetEl.setAttribute('aria-label', label || title.replace(/<[^>]+>/g, ''));
    sheetEl.innerHTML = `${kind === 'bottom' ? '<div class="sheet__grab"></div>' : ''}<div class="sheet__head"><h2 class="sheet__title">${title}</h2><button class="sheet__x" data-act="close" aria-label="Закрыть">${ic('close', 's')}</button></div><div class="sheet__body">${body}</div>${foot ? `<div class="sheet__foot">${foot}</div>` : ''}`;
    document.body.append(scrimEl, sheetEl);
    document.body.classList.add('lock');
    sheetOnClose = onClose;
    requestAnimationFrame(() => requestAnimationFrame(() => { scrimEl && scrimEl.classList.add('on'); sheetEl && sheetEl.classList.add('on'); }));
    setTimeout(() => { const x = sheetEl && $('.sheet__x', sheetEl); if (x) x.focus({ preventScroll: true }); }, 60);
    swipeToClose(sheetEl);
    return sheetEl;
  }
  function closeSheet(instant) {
    if (!sheetEl) return;
    const s = sheetEl, sc = scrimEl, cb = sheetOnClose;
    sheetEl = scrimEl = sheetOnClose = null;
    document.body.classList.remove('lock');
    if (instant) { s.remove(); sc.remove(); }
    else { s.classList.remove('on'); sc.classList.remove('on'); setTimeout(() => { s.remove(); sc.remove(); }, 450); }
    if (cb) cb();
  }
  function swipeToClose(el) {
    const grab = $('.sheet__grab', el), head = $('.sheet__head', el);
    let y0 = null, dy = 0;
    const start = e => { y0 = e.touches[0].clientY; dy = 0; el.style.transition = 'none'; };
    const move = e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); el.style.transform = `translateY(${dy}px)`; };
    const end = () => { if (y0 == null) return; el.style.transition = ''; el.style.transform = ''; if (dy > 90) closeSheet(); y0 = null; };
    [grab, head].forEach(h => { if (!h) return; h.addEventListener('touchstart', start, { passive: true }); h.addEventListener('touchmove', move, { passive: true }); h.addEventListener('touchend', end); });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (sheetEl) closeSheet(); } });

  // Size finder sheet
  function finderSheet(pid) {
    openSheet({ title: S.c === 'a' ? 'Подбор <em>размера</em>' : 'Подбор размера', body: finderForm(pid || ''), cls: 'sheet--finder' });
  }

  // Quick-add (size picker sheet)
  function quickSheet(id) {
    const p = P[id];
    if (!p.sizes) { addToCart(id, null, p.variants ? p.variants[0].id : null); toastAdded(p); return; }
    const mine = S.measure && p.sizes.find(x => x.s === S.measure.s && x.stock > 0);
    const body = `<div class="qk">
      <div class="qk__p"><span class="ph">${pic(p.imgs[0].src, '', { pos: p.imgs[0].pos })}</span><div><b>${esc(p.name)}</b>${priceHtml(p, 'qk__pr')}</div></div>
      ${p.variants ? `<div class="opts qk__v">${p.variants.map((v, i) => `<label class="opt"><input type="radio" name="qv" value="${v.id}"${i ? '' : ' checked'}><span class="opt__dot"></span><span class="opt__body"><span class="opt__t">${esc(v.label)}<b>${rub(v.price)}</b></span></span></label>`).join('')}</div>` : ''}
      <p class="qk__l">Выберите размер</p>
      <div class="sizes">${p.sizes.map(s => `<button class="sz${!s.stock ? ' out' : ''}" data-act="qsize" data-id="${p.id}" data-s="${s.s}" aria-pressed="false"${!s.stock ? ' disabled' : ''}>${s.s}${s.stock === 1 ? '<span class="last">1</span>' : ''}${mine && mine.s === s.s ? '<span class="mine">ваш</span>' : ''}</button>`).join('')}</div>
      <button class="a-link qk__fit" data-act="finder" data-id="${p.id}">${ic('ruler', 's')}${S.measure ? `Ваши мерки: ${S.measure.back} / ${S.measure.chest} см → ${S.measure.s}` : 'Подобрать размер по меркам'}</button>
    </div>`;
    openSheet({ title: 'Быстрая покупка', body, cls: 'sheet--quick' });
  }

  // Preorder (booking without payment)
  function preSheet(id) {
    const p = P[id];
    const mine = S.measure && p.sizes.find(x => x.s === S.measure.s);
    const body = `<form class="pre" data-form="pre" data-id="${p.id}" novalidate>
      <div class="qk__p"><span class="ph">${pic(p.imgs[0].src, '', { pos: p.imgs[0].pos })}</span><div><b>${esc(p.name)}</b><span class="qk__pr"><b>${rub(p.price)}</b><s>${rub(p.retail)}</s></span><span class="pre__eta">${ic('clock', 'xs')}поставка ${p.eta}</span></div></div>
      <p class="qk__l">Размер</p>
      <div class="sizes">${p.sizes.map(s => `<button type="button" class="sz" data-act="presize" data-s="${s.s}" aria-pressed="${mine && mine.s === s.s}">${s.s}${mine && mine.s === s.s ? '<span class="mine">ваш</span>' : ''}</button>`).join('')}</div>
      <input type="hidden" name="size" value="${mine ? mine.s : ''}">
      <div class="pre__f">
        <label class="field"><span>Имя</span><input class="inp" name="name" autocomplete="given-name" placeholder="Как к вам обращаться"></label>
        <label class="field"><span>Телефон или Telegram</span><input class="inp" name="contact" autocomplete="tel" placeholder="+7 … или @username"></label>
      </div>
      <p class="err-msg" hidden></p>
      <div class="pre__note">${ic('shield', 's')}<span><b>Предоплата не нужна.</b> Когда товар приедет, мы напишем — оплатите и заберёте. Передумаете — просто скажите.</span></div>
      <button class="btn btn--main btn--wide" type="submit">Забронировать без предоплаты</button>
    </form>`;
    openSheet({ title: 'Бронь предзаказа', body, cls: 'sheet--pre' });
  }

  // ---------- Cart ----------
  function ladderHtml(c) {
    const n = c.promoN;
    let msg;
    if (n === 0) msg = 'Добавьте вещь с пометкой «Акция 1·2·4» — и получите −20%';
    else if (n === 1) msg = 'Ещё 1 вещь из акции — и скидка станет −30%';
    else if (n < 4) msg = `Ещё ${things(4 - n)} из акции — и скидка станет −35%`;
    else msg = 'Максимальная скидка −35% применена ✓';
    const fill = Math.min(n, 4) / 4 * 100;
    return `<div class="lad${n >= 4 ? ' lad--max' : ''}">
      <div class="lad__top"><b>Акция 1 · 2 · 4</b><span>${n ? `сейчас <strong>−${c.lr}%</strong>` : 'до −35%'}</span></div>
      <div class="lad__track"><i style="width:${fill}%"></i>
        ${[[1, 20], [2, 30], [4, 35]].map(([k, r]) => `<span class="lad__st${n >= k ? ' on' : ''}" style="left:${k / 4 * 100}%"><em>${k}</em><small>−${r}%</small></span>`).join('')}</div>
      <p class="lad__msg">${msg}</p>
      ${n < 4 ? `<a class="lad__go" href="#/catalog?cat=promo">Выбрать из акции ${ic('arrow', 'xs')}</a>` : ''}
    </div>`;
  }
  function cartBody() {
    const c = calc();
    if (!S.cart.length) {
      return `<div class="empty">${ic('bag')}<b>В корзине пока пусто</b>Начните с новинок или подберите размер по меркам<br><br><a class="btn btn--main" href="#/catalog" data-act="close">В каталог</a></div>${ladderHtml(c)}`;
    }
    const hasBox = S.cart.some(it => it.id === 'box');
    return `${ladderHtml(c)}
      <ul class="cl">${c.lines.map(l => {
        const v = l.p.variants && l.p.variants.find(x => x.id === l.it.v);
        const meta = [l.it.s ? 'Размер ' + l.it.s : '', v ? v.label.replace('Комплект: ', '') : ''].filter(Boolean).join(' · ');
        return `<li class="cl__i">
          <a class="cl__img ph" href="#/product/${l.p.id}" data-act="close">${pic(l.p.imgs[0].src, '', { pos: l.p.imgs[0].pos })}</a>
          <div class="cl__b">
            <div class="cl__t"><a href="#/product/${l.p.id}" data-act="close">${esc(l.p.name)}</a><button class="cl__rm" data-act="rm" data-k="${esc(l.it.k)}" aria-label="Удалить">${ic('close', 'xs')}</button></div>
            <p class="cl__m">${esc(meta)}${l.p.promo ? '<span class="cl__tag">Акция</span>' : ''}${l.p.old ? '<span class="cl__tag cl__tag--s">Распродажа</span>' : ''}</p>
            <div class="cl__f"><div class="qty"><button data-act="qty" data-k="${esc(l.it.k)}" data-d="-1" aria-label="Меньше">${ic('minus')}</button><span>${l.it.q}</span><button data-act="qty" data-k="${esc(l.it.k)}" data-d="1" aria-label="Больше">${ic('plus')}</button></div>
              <div class="cl__p">${l.d ? `<s>${rub(l.base)}</s>` : ''}<b>${rub(l.final)}</b>${l.d ? `<em>−${l.rate}%</em>` : ''}</div></div>
          </div></li>`;
      }).join('')}</ul>
      ${hasBox ? '' : `<a class="upsell" href="#/product/box" data-act="close"><span class="ph">${pic('box-toys.webp', '', { pos: '50% 40%' })}</span><span><b>Секрет-бокс</b> 5 игрушек за ${rub(1590)}<em>вместо ${rub(2610)}</em></span>${ic('plus', 's')}</a>`}
      <div class="code">${S.code
        ? `<div class="code__on">${ic('check', 's')}<span>Промокод <b>${esc(S.code)}</b> −${PROMO_CODES[S.code]}%</span><button data-act="uncode">Убрать</button></div>`
        : `<form class="code__f" data-form="code"><input class="inp" name="code" placeholder="Промокод" autocomplete="off" autocapitalize="characters"><button class="btn btn--ghost" type="submit">Применить</button></form><p class="code__hint">Для демо: <button data-act="democode">BULLDOGS10</button></p>`}</div>
      <dl class="sum">
        <div><dt>Товары, ${things(c.count)}</dt><dd>${rub(c.sub)}</dd></div>
        ${c.ladder ? `<div class="sum__d"><dt>Акция 1·2·4, −${c.lr}%</dt><dd>−${rub(c.ladder)}</dd></div>` : ''}
        ${c.code ? `<div class="sum__d"><dt>Промокод ${esc(S.code)}</dt><dd>−${rub(c.code)}</dd></div>` : ''}
        <div class="sum__t"><dt>Итого</dt><dd>${rub(c.total)}</dd></div>
      </dl>
      ${c.disc ? `<p class="sum__save">${ic('gift', 's')}Ваша выгода: <b>−${rub(c.disc)}</b></p>` : ''}
      ${c.codeBeaten ? `<p class="sum__note">Скидки не суммируются — на каждую вещь применили максимальную.</p>` : ''}
      ${c.codeIdle ? `<p class="sum__note">Промокод не действует на распродажу, предзаказ и Секрет-бокс — в корзине пока только такие вещи.</p>` : ''}
      <p class="sum__note">Доставка — на следующем шаге. Самовывоз из шоурума — бесплатно.</p>`;
  }
  function cartSheet() {
    const c = calc();
    openSheet({
      title: S.c === 'a' ? 'Ваша <em>корзина</em>' : `Корзина${c.count ? ` <span class="sheet__cnt">${c.count}</span>` : ''}`,
      body: `<div class="cart">${cartBody()}</div>`,
      foot: S.cart.length ? `<button class="btn btn--main btn--wide" data-act="checkout">Оформить заказ · ${rub(c.total)}</button>` : '',
      kind: matchMedia('(min-width: 720px)').matches ? 'side' : 'bottom', cls: 'sheet--cart', label: 'Корзина',
    });
  }
  function refreshCart() {
    if (!sheetEl || !sheetEl.classList.contains('sheet--cart')) return;
    const body = $('.sheet__body', sheetEl), y = body.scrollTop;
    $('.cart', sheetEl).innerHTML = cartBody();
    body.scrollTop = y;
    const c = calc();
    const t = $('.sheet__title', sheetEl);
    if (S.c === 'b') t.innerHTML = `Корзина${c.count ? ` <span class="sheet__cnt">${c.count}</span>` : ''}`;
    let foot = $('.sheet__foot', sheetEl);
    if (!S.cart.length) { if (foot) foot.remove(); }
    else { if (!foot) { foot = document.createElement('div'); foot.className = 'sheet__foot'; sheetEl.append(foot); } foot.innerHTML = `<button class="btn btn--main btn--wide" data-act="checkout">Оформить заказ · ${rub(c.total)}</button>`; }
  }

  // ---------- Toast / push ----------
  let toastEl = null, toastT = 0;
  function toast(html, action) {
    if (toastEl) toastEl.remove();
    clearTimeout(toastT);
    toastEl = document.createElement('div');
    toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
    toastEl.innerHTML = `${ic('check', 's')}<span>${html}</span>${action ? `<button data-act="${action[1]}">${action[0]}</button>` : ''}`;
    document.body.append(toastEl);
    const el = toastEl;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    toastT = setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 500); }, 3600);
  }
  function toastAdded(p, s) {
    const c = calc();
    let extra = '';
    if (p.promo) extra = c.promoN >= 4 ? ' · скидка −35% ✓' : ` · по акции уже −${c.lr}%`;
    toast(`<b>${esc(p.name)}</b>${s ? ', ' + s : ''} — в корзине${extra}`, ['Корзина', 'cart']);
  }
  let pushEl = null, pushT = 0;
  function push({ title, text, go, label = 'Так это увидит хозяйка', act = 'owner' }) {
    if (pushEl) pushEl.remove();
    clearTimeout(pushT);
    pushEl = document.createElement('div');
    pushEl.className = 'push'; pushEl.dataset.act = act; pushEl.setAttribute('role', 'alert');
    pushEl.innerHTML = `<div class="push__lbl"><span>${ic('bell', 'xs')} ${label}</span></div>
      <div class="push__card"><span class="push__ava"><img src="${IMG}avatar-180.png" alt=""></span>
        <div class="push__top"><b>BullDogsStory · Заказы</b><span>сейчас</span></div>
        <div class="push__t">${title}</div><div class="push__d">${text}</div>
        ${go ? `<div class="push__go">${go} ${ic('right', 'xs')}</div>` : ''}</div>`;
    document.body.append(pushEl);
    const el = pushEl;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    pushT = setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 800); }, 9000);
  }
  function hidePush() { if (pushEl) { const el = pushEl; el.classList.remove('on'); setTimeout(() => el.remove(), 700); pushEl = null; } }

  // ---------- Checkout ----------
  const CO = { name: '', phone: '', tg: '', delivery: 'cdek', city: 'Москва', pvz: 0, addr: '', pay: 'sbp', comment: '', agree: false };
  function checkoutPage() {
    if (!S.cart.length) return `<div class="wrap empty" style="padding:72px 0">${ic('bag')}<b>Корзина пуста</b>Добавьте что-нибудь — и возвращайтесь<br><br><a class="btn btn--main" href="#/catalog">В каталог</a></div>`;
    const d = DELIVERY.find(x => x.id === CO.delivery);
    const c = calc(d.price);
    return `<div class="co wrap">
      <button class="pp__back" data-act="cart">${ic('left', 's')}<span>Корзина</span></button>
      <h1 class="co__h">${S.c === 'a' ? 'Оформление <em>заказа</em>' : 'Оформление заказа'}</h1>
      <div class="co__grid">
        <form class="co__form" id="co-form" data-form="checkout" novalidate>
          <section class="co__sec">
            <div class="co__sh"><h2><span>1</span>Контакты</h2><button type="button" class="co__demo" data-act="demofill">Заполнить за меня</button></div>
            <div class="co__fields">
              <label class="field"><span>Имя</span><input class="inp" name="name" autocomplete="given-name" value="${esc(CO.name)}" placeholder="Анна"></label>
              <label class="field"><span>Телефон</span><input class="inp" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(CO.phone)}" placeholder="+7 (900) 000-00-00"></label>
              <label class="field"><span>Telegram <em>— необязательно, пришлём видео упаковки</em></span><input class="inp" name="tg" autocomplete="off" value="${esc(CO.tg)}" placeholder="@username"></label>
            </div>
          </section>
          <section class="co__sec">
            <h2><span>2</span>Доставка</h2>
            <div class="opts">${DELIVERY.map(x => `
              <label class="opt"><input type="radio" name="delivery" value="${x.id}"${CO.delivery === x.id ? ' checked' : ''}><span class="opt__dot"></span>
                <span class="opt__body"><span class="opt__t">${x.name}<b>${x.price ? rub(x.price) : 'бесплатно'}</b></span><span class="opt__n">${x.note}</span>
                ${CO.delivery === x.id ? deliveryMore(x.id) : ''}</span></label>`).join('')}</div>
          </section>
          <section class="co__sec">
            <h2><span>3</span>Оплата</h2>
            <div class="opts">
              <label class="opt"><input type="radio" name="pay" value="sbp"${CO.pay === 'sbp' ? ' checked' : ''}><span class="opt__dot"></span><span class="opt__body"><span class="opt__t">СБП — через приложение банка<b class="co__ic">${ic('qr', 's')}</b></span><span class="opt__n">Без комиссии, пара касаний</span></span></label>
              <label class="opt"><input type="radio" name="pay" value="card"${CO.pay === 'card' ? ' checked' : ''}><span class="opt__dot"></span><span class="opt__body"><span class="opt__t">Банковской картой<b class="co__ic">${ic('card', 's')}</b></span><span class="opt__n">Мир, Visa, Mastercard</span></span></label>
            </div>
            <p class="co__note">${ic('shield', 's')}Оплата проходит на защищённой странице банка. Чек по 54-ФЗ придёт на телефон.</p>
          </section>
          <section class="co__sec">
            <label class="field"><span>Комментарий к заказу <em>— необязательно</em></span><textarea class="inp" name="comment" placeholder="Например: упакуйте как подарок">${esc(CO.comment)}</textarea></label>
            <label class="check co__agree"><input type="checkbox" name="agree"${CO.agree ? ' checked' : ''}><i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>Согласен(на) на обработку персональных данных по <a href="#/" data-act="legal">политике конфиденциальности</a> и с условиями <a href="#/" data-act="legal">оферты</a></span></label>
          </section>
        </form>
        <aside class="co__sum" id="co-sum">${coSummary(c, d)}</aside>
      </div>
    </div>
    <div class="pp__cta co__cta"><div class="pp__cta-in wrap"><div class="pp__cta-p" id="co-cta-p">${rub(c.total)}<span>${things(c.count)} · с доставкой</span></div><button class="btn btn--main btn--wide" type="submit" form="co-form">Оплатить</button></div></div>`;
  }
  function deliveryMore(id) {
    if (id === 'cdek') return `<span class="opt__more">
      <label class="field"><span>Город</span><input class="inp" name="city" value="${esc(CO.city)}" autocomplete="address-level2"></label>
      <label class="field"><span>Пункт выдачи</span><select class="inp" name="pvz">${PVZ.map((x, i) => `<option value="${i}"${+CO.pvz === i ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <span class="opt__n">В рабочей версии — карта пунктов СДЭК и расчёт цены по городу.</span></span>`;
    if (id === 'yandex') return `<span class="opt__more"><label class="field"><span>Адрес</span><input class="inp" name="addr" value="${esc(CO.addr)}" placeholder="Город, улица, дом, квартира" autocomplete="street-address"></label></span>`;
    return `<span class="opt__more"><span class="opt__n">${ic('pin', 'xs')} ${esc(SHOP.address)}. Примерим на месте — если не подойдёт, заменим размер.</span></span>`;
  }
  function coSummary(c, d) {
    return `<h2 class="co__sumh">Ваш заказ</h2>
      <ul class="co__items">${c.lines.map(l => `<li><span class="ph">${pic(l.p.imgs[0].src, '', { pos: l.p.imgs[0].pos })}${l.it.q > 1 ? `<i>${l.it.q}</i>` : ''}</span><span class="co__in"><b>${esc(l.p.name)}</b><em>${[l.it.s, l.p.variants && l.it.v && l.p.cat !== 'box' ? (l.it.v === 'set' ? 'комплект' : 'жилетка') : '', l.p.cat === 'box' ? l.it.v + ' игрушек' : ''].filter(Boolean).join(' · ')}</em></span><span class="co__ip">${l.d ? `<s>${rub(l.base)}</s>` : ''}${rub(l.final)}</span></li>`).join('')}</ul>
      <dl class="sum">
        <div><dt>Товары</dt><dd>${rub(c.sub)}</dd></div>
        ${c.ladder ? `<div class="sum__d"><dt>Акция 1·2·4, −${c.lr}%</dt><dd>−${rub(c.ladder)}</dd></div>` : ''}
        ${c.code ? `<div class="sum__d"><dt>Промокод</dt><dd>−${rub(c.code)}</dd></div>` : ''}
        <div><dt>Доставка</dt><dd>${d.price ? rub(d.price) : 'бесплатно'}</dd></div>
        <div class="sum__t"><dt>К оплате</dt><dd>${rub(c.total)}</dd></div>
      </dl>
      <button class="btn btn--main btn--wide co__pay" type="submit" form="co-form">Оплатить ${rub(c.total)}</button>`;
  }
  function readCO(form) {
    const fd = new FormData(form);
    ['name', 'phone', 'tg', 'delivery', 'city', 'pvz', 'addr', 'pay', 'comment'].forEach(k => { if (fd.has(k)) CO[k] = fd.get(k); });
    CO.agree = !!form.elements.agree.checked;
  }
  function refreshCO(form, rerenderMore) {
    readCO(form);
    const d = DELIVERY.find(x => x.id === CO.delivery);
    const c = calc(d.price);
    $('#co-sum').innerHTML = coSummary(c, d);
    $('#co-cta-p').innerHTML = `${rub(c.total)}<span>${things(c.count)} · с доставкой</span>`;
    if (rerenderMore) {
      $$('.opt', form).forEach(o => { const inp = $('input[name=delivery]', o); if (!inp) return; const more = $('.opt__more', o); if (more) more.remove(); if (inp.checked) $('.opt__body', o).insertAdjacentHTML('beforeend', deliveryMore(inp.value)); });
    }
  }
  const fmtPhone = v => {
    let d = v.replace(/\D/g, ''); if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
    const p = d.slice(1);
    let o = '+7'; if (p.length) o += ' (' + p.slice(0, 3); if (p.length >= 3) o += ') ' + p.slice(3, 6); if (p.length > 6) o += '-' + p.slice(6, 8); if (p.length > 8) o += '-' + p.slice(8, 10);
    return o;
  };
  function validateCO(form) {
    $$('.inp.err', form).forEach(e => e.classList.remove('err')); $$('.err-msg', form).forEach(e => e.remove());
    const errs = [];
    const bad = (name, msg) => { const el = form.elements[name]; if (!el) return; el.classList.add('err'); el.closest('.field, .check').insertAdjacentHTML('beforeend', `<span class="err-msg">${msg}</span>`); errs.push(el); };
    if (CO.name.trim().length < 2) bad('name', 'Как к вам обращаться?');
    if (CO.phone.replace(/\D/g, '').length !== 11) bad('phone', 'Нужен номер для связи и чека');
    if (CO.delivery === 'yandex' && CO.addr.trim().length < 6) bad('addr', 'Укажите адрес доставки');
    if (CO.delivery === 'cdek' && CO.city.trim().length < 2) bad('city', 'Укажите город');
    if (!CO.agree) { bad('agree', 'Нужно согласие, чтобы оформить заказ'); }
    if (errs.length) { errs[0].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); if (errs[0].type !== 'checkbox') setTimeout(() => errs[0].focus({ preventScroll: true }), 350); }
    return !errs.length;
  }
  function fakeQr() {
    let r = 7, cells = '';
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
      const inF = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7;
      if (inF(0, 0) || inF(18, 0) || inF(0, 18)) continue;
      if (rnd() > .52) cells += `M${x} ${y}h1v1h-1z`;
    }
    const f = (a, b) => `M${a} ${b}h7v7h-7zM${a + 1} ${b + 1}v5h5v-5zM${a + 2} ${b + 2}h3v3h-3z`;
    return `<svg viewBox="0 0 25 25" shape-rendering="crispEdges"><path fill="#1B1D29" fill-rule="evenodd" d="${f(0, 0)}${f(18, 0)}${f(0, 18)}${cells}"/></svg>`;
  }
  function paySheet() {
    const d = DELIVERY.find(x => x.id === CO.delivery);
    const c = calc(d.price);
    const sbp = CO.pay === 'sbp';
    const body = `<div class="pay">
      <p class="pay__to">Демо-оплата · деньги не списываются</p>
      ${sbp ? `<div class="pay__qr">${fakeQr()}</div>` : `<div class="pay__card">${ic('card')}<span>•••• •••• •••• 2048</span></div>`}
      <div class="pay__amt">${rub(c.total)}</div>
      <p class="pay__to">Получатель: BullDogsStory · заказ из ${things(c.count)}</p>
      <ul class="pay__steps">
        <li>${ic('check', 's')}${sbp ? 'На телефоне откроется приложение вашего банка' : 'Данные карты вводятся на странице банка, не на сайте'}</li>
        <li>${ic('check', 's')}Чек придёт автоматически</li>
        <li>${ic('check', 's')}Хозяйка сразу получит готовый заказ</li>
      </ul>
    </div>`;
    openSheet({ title: sbp ? 'Оплата по СБП' : 'Оплата картой', body, foot: `<button class="btn btn--main btn--wide" data-act="paynow">${sbp ? 'Подтвердить в банке' : 'Оплатить'} · ${rub(c.total)}</button>`, cls: 'sheet--pay' });
  }
  function completeOrder() {
    const d = DELIVERY.find(x => x.id === CO.delivery);
    const c = calc(d.price);
    const now = new Date();
    const detail = CO.delivery === 'cdek' ? `${CO.city || 'Москва'}, ${PVZ[+CO.pvz].split(' — ')[0]}` : CO.delivery === 'yandex' ? CO.addr : 'Шоурум, ул. 5 Августа, 20';
    S.order = {
      no: 1000 + Math.floor(Math.random() * 900) + 40,
      time: now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      items: c.lines.map(l => ({ name: l.p.name, s: l.it.s, v: l.p.variants && l.it.v ? (l.p.variants.find(x => x.id === l.it.v) || {}).label : '', q: l.it.q, base: l.base, final: l.final, rate: l.rate, src: l.src })),
      sub: c.sub, ladder: c.ladder, lr: c.lr, code: c.code, codeName: S.code, total: c.total, count: c.count,
      delivery: { name: d.name, detail, price: d.price, short: CO.delivery === 'cdek' ? 'СДЭК, ' + (CO.city || 'Москва') : CO.delivery === 'yandex' ? 'Яндекс Доставка' : 'самовывоз' },
      pay: CO.pay, name: CO.name, phone: CO.phone, tg: CO.tg, comment: CO.comment, measure: S.measure, pushed: false,
    };
    S.cart = []; S.code = null; save(); updateCount();
    closeSheet(true);
    freshNav = true;
    location.hash = '#/done';
  }

  // ---------- Done ----------
  function donePage() {
    const o = S.order;
    if (!o) return `<div class="wrap empty" style="padding:72px 0">${ic('bag')}<b>Заказов пока нет</b><a class="btn btn--main" href="#/catalog">В каталог</a></div>`;
    return `<div class="dn wrap">
      <div class="dn__ok"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg></div>
      ${S.c === 'a' ? '<p class="a-script dn__k">спасибо!</p>' : '<p class="dn__k">Спасибо!</p>'}
      <h1 class="dn__h">Заказ №${o.no} оплачен</h1>
      <p class="dn__sub">Мы уже получили заказ${o.name ? ', ' + esc(o.name) : ''}. Перед отправкой пришлём видео упаковки${o.tg ? ' в Telegram' : ''}.</p>
      <div class="dn__card">
        <div><span>Сумма</span><b>${rub(o.total)}</b></div>
        <div><span>Оплата</span><b>${o.pay === 'sbp' ? 'СБП' : 'Картой'} · ${o.time}</b></div>
        <div><span>Доставка</span><b>${esc(o.delivery.name)}</b></div>
        <div><span>Куда</span><b>${esc(o.delivery.detail)}</b></div>
      </div>
      <ol class="dn__steps">
        <li class="on"><i>${ic('check', 'xs')}</i><b>Оплачен</b><span>${o.time} · чек отправлен на телефон</span></li>
        <li><i></i><b>Упаковываем</b><span>снимем видео упаковки и пришлём вам</span></li>
        <li><i></i><b>Отправлен</b><span>трек-номер придёт в SMS</span></li>
        <li><i></i><b>Получен</b><span>расскажите, как сел наряд 🐾</span></li>
      </ol>
      <div class="dn__btns">
        <button class="btn btn--main btn--wide" data-act="owner">${ic('bell', 's')}Как этот заказ увидит хозяйка</button>
        <a class="btn btn--ghost btn--wide" href="#/">Вернуться в магазин</a>
      </div>
    </div>`;
  }

  // ---------- Owner view ----------
  function sampleOrder() {
    return {
      no: 1047, time: '14:32', count: 2, pay: 'sbp',
      items: [
        { name: 'Жилетка «Цветы»', s: 'XL', v: 'Комплект: жилетка + свитшот хозяину', q: 1, base: 4900, final: 4900, rate: 0 },
        { name: 'Кофта «Зигзаг»', s: 'XL', v: '', q: 1, base: 2100, final: 1680, rate: 20, src: 'ladder' },
      ],
      sub: 7000, ladder: 420, lr: 20, code: 0, total: 6970,
      delivery: { name: 'СДЭК, пункт выдачи', detail: 'Москва, ПВЗ СДЭК № 1, центр', price: 390, short: 'СДЭК, Москва' },
      name: 'Анна', phone: '+7 (912) 345-67-89', tg: '@anna_frenchie', comment: '', measure: { back: 38, chest: 51, s: 'XL' },
    };
  }
  function ownerSheet() {
    hidePush();
    const o = S.order || sampleOrder();
    const chat = [
      ['in', '10:02', 'Здравствуйте! А жилетка с цветами ещё есть?'],
      ['out', '10:47', 'Добрый день! Да 😊 Какой размер нужен?'],
      ['in', '11:15', 'Не знаю( Француз, 2 года. Как померить?'],
      ['out', '11:22', 'Спинку от шеи до хвоста и обхват груди'],
      ['wait', '', 'ушла мерить собаку…'],
      ['in', '12:48', 'Спинка 38, грудь 51'],
      ['out', '12:56', 'Тогда XL — по спинке L, но грудь широкая'],
      ['in', '13:30', 'А если ещё кофту возьму, скидка будет?'],
      ['out', '13:41', 'Кофта по акции: одна вещь −20%, две — −30%'],
      ['in', '13:44', 'Ой, запуталась 🙈 Сколько всего?'],
      ['out', '14:10', 'Итого 6 580 ₽ + доставка. Вам СДЭК?'],
      ['in', '14:52', 'Да, Москва. Куда переводить?'],
      ['out', '15:07', 'По номеру телефона через СБП'],
      ['in', '15:31', 'Перевела! Скрин отправила'],
      ['out', '15:40', 'Спасибо! Напишите ФИО, телефон и адрес ПВЗ'],
      ['wait', '', '…ещё 4 сообщения про адрес и чек'],
    ];
    const was = `<div class="own__meta"><span>Личка в Telegram · один клиент</span><b class="own__bad">5 ч 38 мин</b></div>
      <div class="chat"><span class="chat__day">Сегодня</span>${chat.map(([k, t, m]) => `<div class="msg ${k}">${esc(m)}${t ? `<time>${t}</time>` : ''}</div>`).join('')}</div>`;
    const items = o.items.map(i => `<div class="bot__line"><span>${esc(i.name)}${i.s ? ', ' + i.s : ''}${i.v ? ` <small>(${esc(i.v.replace('Комплект: ', '').replace(' хозяину', ''))})</small>` : ''}${i.q > 1 ? ' ×' + i.q : ''}</span><span>${rub(i.final)}</span></div>`).join('');
    const m = o.measure;
    const now = `<div class="own__meta"><span>Бот магазина · тот же заказ</span><b class="own__good">0 сообщений</b></div>
      <div class="bot"><div class="bot__card">
        <div class="bot__from"><img src="${IMG}avatar-180.png" alt="">BullDogsStory · Заказы</div>
        <div class="bot__h">🛍 Заказ №${o.no} · оплачен ${o.pay === 'sbp' ? 'СБП' : 'картой'}</div>
        <div class="bot__sec"><div class="bot__k">Товары</div>${items}</div>
        ${m ? `<div class="bot__sec"><div class="bot__k">Размер</div><span class="bot__hl">${ic('ruler', 'xs')}подобран по меркам: спинка ${m.back}, грудь ${m.chest} → ${m.s}</span></div>` : ''}
        ${o.ladder || o.code ? `<div class="bot__sec"><div class="bot__k">Скидка</div><span class="bot__hl">${o.ladder ? `Акция 1·2·4 −${o.lr}%: −${rub(o.ladder)}` : ''}${o.ladder && o.code ? ' · ' : ''}${o.code ? `промокод: −${rub(o.code)}` : ''}</span></div>` : ''}
        <div class="bot__sec"><div class="bot__k">Доставка</div>${esc(o.delivery.name)}${o.delivery.price ? ' · ' + rub(o.delivery.price) : ''}<br>${esc(o.delivery.detail)}</div>
        <div class="bot__sec"><div class="bot__k">Клиент</div>${esc(o.name || 'Анна')} · ${esc(o.phone || '+7 (912) 345-67-89')}${o.tg ? ' · ' + esc(o.tg) : ''}${o.comment ? `<br><i>«${esc(o.comment)}»</i>` : ''}</div>
        <div class="bot__total"><span>Оплачено</span><span>${rub(o.total)}</span></div>
        <div class="bot__time">${o.time}</div>
      </div>
      <div class="bot__btns"><button data-act="adminstub">Открыть в админке</button><button data-act="copystub">${ic('copy', 'xs')} Скопировать</button></div></div>`;
    const sum = `<div class="own__sum">
      <div class="own__nums"><div><strong>1</strong><span>карточка вместо ~20 сообщений</span></div><div><strong>0</strong><span>вопросов про размер и скидку</span></div><div><strong>сразу</strong><span>оплачено, без скринов</span></div></div>
      Клиент сам подбирает размер по меркам, видит скидку и платит на сайте. <b>Вам остаётся упаковать и отправить</b> — а время уходит на новые коллекции, а не на переписку.</div>`;
    openSheet({
      title: 'Глазами хозяйки', kind: 'full', cls: 'sheet--owner', label: 'Как заказ видит хозяйка магазина',
      body: `<div class="own"><div class="own__seg" role="tablist"><button data-act="ownt" data-t="was" aria-pressed="false">Было</button><button data-act="ownt" data-t="now" aria-pressed="true">Стало</button></div>
        <div class="own__p" data-p="was" hidden>${was}</div><div class="own__p" data-p="now">${now}</div>${sum}</div>`,
    });
  }

  // ---------- Demo info / coach / legal ----------
  function infoSheet() {
    const body = `<div class="info">
      <p>Это интерактивный макет интернет-магазина BullDogsStory. Всё нажимается: можно подобрать размер, собрать корзину и «оплатить» заказ.</p>
      <ul>
        <li>${ic('swap', 's')}<span>Переключатель вверху — <b>два варианта дизайна</b>: «Бутик» (атмосферный, как журнал) и «Магазин» (быстрый современный каталог). Корзина сохраняется.</span></li>
        <li>${ic('ruler', 's')}<span><b>Подбор размера</b> по двум меркам — спинка и грудь.</span></li>
        <li>${ic('gift', 's')}<span><b>Акция 1·2·4</b> считается в корзине сама.</span></li>
        <li>${ic('bell', 's')}<span>После оплаты — <b>уведомление хозяйке</b> и экран «Было / Стало».</span></li>
      </ul>
      <p class="note">Фото — из вашего Telegram-канала. Названия, цены и наличие — примерные. Оплата и доставка — демонстрационные, деньги не списываются.</p>
    </div>`;
    openSheet({ title: 'Демо-версия', body, foot: `<div class="foot2"><button class="btn btn--ghost" data-act="resetdemo">Начать заново</button><button class="btn btn--main" data-act="owner">Глазами хозяйки</button></div>`, cls: 'sheet--info' });
  }
  function legalSheet() {
    openSheet({ title: 'Документы', body: `<div class="info"><p>В рабочей версии здесь будут оферта, политика обработки персональных данных (152-ФЗ), условия доставки и возврата — подготовим вместе под ваши реквизиты.</p><ul>
      <li>${ic('swap', 's')}<span><b>Обмен и возврат — 7 дней</b> после получения, если вещь не носили и сохранены бирки.</span></li>
      <li>${ic('truck', 's')}<span><b>Доставка</b> — СДЭК и Яндекс по всей России, самовывоз из шоурума.</span></li>
      <li>${ic('shield', 's')}<span><b>Оплата</b> — СБП и карты через банк, чек по 54-ФЗ.</span></li></ul></div>` });
  }
  let coachEl = null;
  function maybeCoach() {
    if (store.get('coach', false) || coachEl) return;
    setTimeout(() => {
      if (store.get('coach', false) || coachEl || sheetEl || route.name !== 'home') return;
      coachEl = document.createElement('div');
      coachEl.className = 'coach'; coachEl.setAttribute('role', 'dialog'); coachEl.setAttribute('aria-label', 'Подсказка');
      coachEl.innerHTML = `<h4>${ic('spark', 's')}Попробуйте как покупатель</h4>
        <ol><li><span><b>Подберите размер</b> по меркам</span></li><li><span>Добавьте <b>2 вещи с пометкой «Акция»</b> — увидите скидку</span></li><li><span><b>Оформите заказ</b> — в конце сюрприз 🔔</span></li></ol>
        <div class="coach__row"><button class="no" data-act="coachoff">Позже</button><button class="go" data-act="coachgo">Начать</button></div>`;
      document.body.append(coachEl);
      requestAnimationFrame(() => requestAnimationFrame(() => coachEl && coachEl.classList.add('on')));
    }, 1600);
  }
  function hideCoach() { store.set('coach', true); if (!coachEl) return; const el = coachEl; coachEl = null; el.classList.remove('on'); setTimeout(() => el.remove(), 600); }

  // ---------- Concept switch ----------
  function setConcept(c, initial) {
    S.c = c === 'b' ? 'b' : 'a';
    document.documentElement.dataset.c = S.c;
    const a = $('#css-a'), b = $('#css-b');
    if (a) a.media = S.c === 'a' ? 'all' : 'not all';
    if (b) b.media = S.c === 'b' ? 'all' : 'not all';
    const mt = $('meta[name=theme-color]'); if (mt) mt.content = '#15192A';
    $$('.demo__seg button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.c === S.c)));
    try { const u = new URL(location.href); u.searchParams.set('c', S.c); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) { /* file:// in some browsers */ }
    if (!initial) { closeSheet(true); render(true); window.scrollTo(0, 0); }
  }

  // ---------- Events ----------
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && !a.dataset.act) freshNav = true;
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act, id = el.dataset.id;
    switch (act) {
      case 'close': if (el.tagName === 'A') { freshNav = true; closeSheet(true); } else closeSheet(); break;
      case 'demo-c': setConcept(el.dataset.c); break;
      case 'info': infoSheet(); break;
      case 'menu': openSheet({ title: '', body: aMenu(), kind: 'full', cls: 'sheet--menu', label: 'Меню' }); break;
      case 'cart': e.preventDefault(); hideCoach(); cartSheet(); break;
      case 'checkout': closeSheet(true); freshNav = true; location.hash = '#/checkout'; break;
      case 'finder': e.preventDefault(); hideCoach(); finderSheet(id); break;
      case 'scroll': { e.preventDefault(); closeSheet(true); const go = () => { const t = document.getElementById(el.dataset.to); if (t) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }; if (route.name !== 'home') { freshNav = true; location.hash = '#/'; setTimeout(go, 80); } else go(); break; }
      case 'legal': e.preventDefault(); legalSheet(); break;
      case 'back': e.preventDefault(); if (navDepth > 0) history.back(); else location.hash = '#/catalog'; break;
      case 'fav': {
        e.preventDefault();
        S.fav.has(id) ? S.fav.delete(id) : S.fav.add(id); save();
        $$(`[data-act="fav"][data-id="${id}"]`).forEach(b => b.classList.toggle('on', S.fav.has(id)));
        $$('.fcnt').forEach(x => { x.textContent = S.fav.size; x.hidden = !S.fav.size; });
        if (S.fav.has(id)) toast('Добавили в избранное');
        break;
      }
      case 'quick': e.preventDefault(); quickSheet(id); break;
      case 'qsize': {
        const p = P[id]; const v = sheetEl && $('input[name=qv]:checked', sheetEl);
        el.setAttribute('aria-pressed', 'true');
        setTimeout(() => { closeSheet(); addToCart(id, el.dataset.s, v ? v.value : (p.variants ? p.variants[0].id : null)); toastAdded(p, el.dataset.s); }, 160);
        break;
      }
      case 'pre': e.preventDefault(); preSheet(id || PS.id); break;
      case 'presize': {
        $$('[data-act="presize"]', sheetEl).forEach(b => b.setAttribute('aria-pressed', String(b === el)));
        $('input[name=size]', sheetEl).value = el.dataset.s;
        break;
      }
      case 'size': {
        const p = P[PS.id]; const s = p.sizes.find(x => x.s === el.dataset.s);
        if (!s.stock && p.status !== 'pre') { toast(`Размера ${s.s} сейчас нет — напишите нам, привезём под заказ`); break; }
        PS.s = s.s; refreshProduct(); break;
      }
      case 'pick': { PS.s = el.dataset.s; closeSheet(); refreshProduct(); const box = $('#pp-sizes'); if (box) box.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); break; }
      case 'add': {
        const p = P[PS.id];
        if (p.sizes && !PS.s) {
          const box = $('#pp-sizes'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
          box.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
          $('.pp__sizemsg', box).innerHTML = '<b class="warn">Выберите размер</b> — или подберите его по меркам';
          break;
        }
        addToCart(p.id, PS.s, PS.v); toastAdded(p, PS.s); break;
      }
      case 'qty': {
        const it = S.cart.find(x => x.k === el.dataset.k); if (!it) break;
        it.q += +el.dataset.d; if (it.q <= 0) S.cart = S.cart.filter(x => x !== it);
        save(); updateCount(); refreshCart(); break;
      }
      case 'rm': S.cart = S.cart.filter(x => x.k !== el.dataset.k); save(); updateCount(); refreshCart(); break;
      case 'democode': S.code = 'BULLDOGS10'; save(); refreshCart(); break;
      case 'uncode': S.code = null; save(); refreshCart(); break;
      case 'filter': filterSheet(); break;
      case 'fsize': {
        const s = el.dataset.s, f = S.filter;
        f.sizes = f.sizes.includes(s) ? f.sizes.filter(x => x !== s) : f.sizes.concat(s);
        el.setAttribute('aria-pressed', String(f.sizes.includes(s)));
        const n = listFor(route.q.get('cat') || 'all', route.q.get('q') || '').length;
        const b = sheetEl && $('[data-act="fapply"]', sheetEl); if (b) b.textContent = `Показать ${n}`;
        break;
      }
      case 'freset': S.filter.sizes = []; S.filter.stock = false; closeSheet(); render(true); break;
      case 'fapply': closeSheet(); render(true); break;
      case 'clear-sizes': S.filter.sizes = []; render(true); break;
      case 'reset-filter': S.filter.sizes = []; S.filter.stock = false; break;
      case 'ownt': {
        $$('[data-act="ownt"]', sheetEl).forEach(b => b.setAttribute('aria-pressed', String(b === el)));
        $$('.own__p', sheetEl).forEach(p => { p.hidden = p.dataset.p !== el.dataset.t; });
        break;
      }
      case 'owner': e.preventDefault(); ownerSheet(); break;
      case 'adminstub': toast('В рабочей версии откроет заказ в админке'); break;
      case 'copystub': toast('Скопировано: заказ, адрес и контакт'); break;
      case 'demofill': {
        const f = $('#co-form');
        f.elements.name.value = 'Анна'; f.elements.phone.value = '+7 (912) 345-67-89'; f.elements.tg.value = '@anna_frenchie'; f.elements.agree.checked = true;
        if (f.elements.addr && !f.elements.addr.value) f.elements.addr.value = 'Москва, ул. Ленина, 5, кв. 12';
        $$('.inp.err', f).forEach(x => x.classList.remove('err')); $$('.err-msg', f).forEach(x => x.remove());
        readCO(f); break;
      }
      case 'paynow': {
        el.disabled = true; el.innerHTML = '<span class="spin"></span>';
        setTimeout(completeOrder, reduced ? 200 : 1400); break;
      }
      case 'resetdemo': S.cart = []; S.code = null; S.order = null; S.measure = null; S.filter = { sizes: [], stock: false, sort: 'pop' }; save(); store.set('coach', false); closeSheet(true); freshNav = true; if (location.hash === '#/' || !location.hash) render(); else location.hash = '#/'; break;
      case 'coachoff': hideCoach(); break;
      case 'coachgo': hideCoach(); finderSheet(); break;
    }
  });

  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.act === 'sort') { S.filter.sort = el.value; render(true); return; }
    if (el.dataset.act === 'fstock') { S.filter.stock = el.checked; const n = listFor(route.q.get('cat') || 'all', route.q.get('q') || '').length; const b = sheetEl && $('[data-act="fapply"]', sheetEl); if (b) b.textContent = `Показать ${n}`; return; }
    if (el.dataset.act === 'variant') { PS.v = el.value; refreshProduct(); return; }
    const co = el.closest('#co-form');
    if (co) {
      if (el.name === 'agree' && el.checked) { const m = el.closest('.check').querySelector('.err-msg'); if (m) m.remove(); }
      refreshCO(co, el.name === 'delivery');
    }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.classList.contains('err')) { el.classList.remove('err'); const m = el.parentElement.querySelector('.err-msg') || (el.closest('.field') && el.closest('.field').querySelector('.err-msg')); if (m) m.remove(); }
    if (el.closest('#co-form')) readCO(el.closest('#co-form'));
  });
  document.addEventListener('focusout', e => {
    const el = e.target;
    if (el.name === 'phone' && el.closest('#co-form')) { el.value = fmtPhone(el.value); readCO(el.closest('#co-form')); }
  });
  document.addEventListener('submit', e => {
    const f = e.target; const kind = f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === 'search') { const q = f.elements.q.value.trim(); freshNav = true; location.hash = q ? '#/catalog?q=' + encodeURIComponent(q) : '#/catalog'; f.elements.q.blur(); }
    if (kind === 'finder') {
      const back = parseFloat(String(f.elements.back.value).replace(',', '.')), chest = parseFloat(String(f.elements.chest.value).replace(',', '.'));
      const err = $('.err-msg', f);
      if (!(back >= 12 && back <= 100) || !(chest >= 20 && chest <= 130)) {
        err.hidden = false; err.textContent = !back || !chest ? 'Введите обе мерки в сантиметрах' : 'Проверьте мерки: спинка 12–100 см, грудь 20–130 см';
        (!(back >= 12 && back <= 100) ? f.elements.back : f.elements.chest).classList.add('err');
        return;
      }
      err.hidden = true;
      const r = recommend(back, chest);
      if (!r.none) { S.measure = { back, chest, s: r.s }; save(); }
      const res = $('.finder__res', f);
      res.innerHTML = finderResult(r, back, chest, f.dataset.id);
      res.classList.remove('pop'); void res.offsetWidth; res.classList.add('pop');
      document.activeElement && document.activeElement.blur();
      setTimeout(() => res.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }), 60);
      // refresh product page marks if open behind the sheet
      if (route.name === 'product' && !r.none) { const keep = PS; render(true); PS = keep; if (sheetEl) document.body.classList.add('lock'); }
      else if (route.name === 'catalog' && !r.none) { render(true); if (sheetEl) document.body.classList.add('lock'); }
    }
    if (kind === 'code') {
      const v = f.elements.code.value.trim().toUpperCase();
      if (PROMO_CODES[v]) { S.code = v; save(); refreshCart(); }
      else { f.elements.code.classList.add('err'); toast('Такого промокода нет. Для демо: BULLDOGS10'); }
    }
    if (kind === 'checkout') {
      readCO(f);
      if (validateCO(f)) paySheet();
    }
    if (kind === 'pre') {
      const p = P[f.dataset.id];
      const size = f.elements.size.value, name = f.elements.name.value.trim(), contact = f.elements.contact.value.trim();
      const err = $('.err-msg', f);
      if (!size || name.length < 2 || contact.length < 4) { err.hidden = false; err.textContent = !size ? 'Выберите размер' : 'Оставьте имя и телефон или Telegram — напишем, когда приедет'; return; }
      closeSheet();
      toast(`Размер ${size} забронирован ✓ Напишем ${p.eta}`);
      setTimeout(() => push({ title: `📌 Бронь предзаказа · ${p.name}`, text: `${size} · ${esc(name)}, ${esc(contact)} · без предоплаты`, go: 'Список броней', label: 'Так бронь увидит хозяйка', act: 'adminstub' }), 1500);
    }
  });

  // ---------- init ----------
  let c0 = 'a';
  try { c0 = new URLSearchParams(location.search).get('c') || 'a'; } catch (e) { /* ignore */ }
  setConcept(c0, true);
  render();
})();
