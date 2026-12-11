/* ==========================================================================
   Acerta · Landing page
   Motion: GSAP + ScrollTrigger + SplitText + Flip, rolagem suave com Lenis.
   O zoom é um palco único em canvas: a câmera desce do país à nota e volta.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const DESKTOP = () => matchMedia('(min-width: 901px)').matches;
  const ANIM = !document.documentElement.classList.contains('reduced');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (mi) => (mi >= 1000 ? `R$ ${nf(mi / 1000, 2)} <em>bi</em>` : `R$ ${nf(mi, mi < 10 ? 1 : 0)} <em>mi</em>`);
  const moneyTxt = (mi) => (mi >= 1000 ? `R$ ${nf(mi / 1000, 2)} bi` : `R$ ${nf(mi, mi < 10 ? 1 : 0)} mi`);
  const joinPt = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a[a.length - 1]}`);
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => { let a = typeof seed === 'string' ? hash(seed) : seed; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

  const NAVY = '#183358', NAVY2 = '#2b4870', NAVY3 = '#5d7598', PALE = '#c2cdde', MAPF = '#eceef1', GREEN = '#10c28e';

  /* ------------------------------------------------------------------
     Mapa: caminhos, caixas e pontos de loja (semente fixa)
     ------------------------------------------------------------------ */
  const STATES = BR_MAP.locations.map((l) => ({ id: l.id, name: l.name, d: l.path, p2d: new Path2D(l.path) }));
  const SBY = Object.fromEntries(STATES.map((s) => [s.id, s]));
  (() => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', BR_MAP.viewBox);
    svg.style.cssText = 'position:absolute;width:613px;height:639px;left:-9999px;top:0;visibility:hidden';
    STATES.forEach((s) => { const p = document.createElementNS(svg.namespaceURI, 'path'); p.setAttribute('d', s.d); svg.appendChild(p); s.el = p; });
    document.body.appendChild(svg);
    STATES.forEach((s) => { const b = s.el.getBBox(); s.box = { x: b.x, y: b.y, w: b.width, h: b.height }; });
    svg.remove();
  })();
  const BR = { x: 0, y: 0, w: 613, h: 639 };

  const WEIGHT = { sp: 22, mg: 11, rj: 7, pr: 7, rs: 7, sc: 5, ba: 6, go: 4, pe: 4, ce: 4, pa: 3, ma: 2, df: 2, es: 2, mt: 2, ms: 2, pb: 1.5, rn: 1.5, al: 1.2, pi: 1.2, se: 1, am: 1.2, to: .8, ro: .8, ac: .4, ap: .3, rr: .3 };
  const hitCtx = document.createElement('canvas').getContext('2d');
  function makeDots(n, seed) {
    const r = rng(seed), out = [], tot = Object.values(WEIGHT).reduce((a, b) => a + b, 0);
    STATES.forEach((s) => {
      const want = Math.max(2, Math.round(n * WEIGHT[s.id] / tot));
      let got = 0, guard = 0;
      while (got < want && guard++ < want * 60) {
        const x = s.box.x + r() * s.box.w, y = s.box.y + r() * s.box.h;
        if (!hitCtx.isPointInPath(s.p2d, x, y)) continue;
        out.push({ x, y, st: s.id, sp: s.id === 'sp', cat: r() < (s.id === 'sp' ? .44 : .4), ph: r() * 6.28, u: r() });
        got++;
      }
    });
    return out;
  }

  /* ------------------------------------------------------------------
     Dados de exemplo (coerentes com o protótipo · mai/26)
     ------------------------------------------------------------------ */
  const ST = {
    sp: { m: 1870, share: 23.65, rank: 5, of: 16, l: 183, t: 479 },
    go: { m: 1200, share: 21.84, rank: 5, of: 19, l: 185, t: 308 },
    pr: { m: 1110, share: 21.30, rank: 4, of: 15, l: 142, t: 301 },
    sc: { m: 870, share: 22.60, rank: 3, of: 14, l: 131, t: 240 },
    rs: { m: 990, share: 17.05, rank: 6, of: 17, l: 120, t: 288 },
    rj: { m: 1050, share: 13.48, rank: 7, of: 18, l: 98, t: 322 },
    ba: { m: 760, share: 12.90, rank: 6, of: 13, l: 77, t: 251 },
    pe: { m: 520, share: 13.62, rank: 5, of: 12, l: 64, t: 190 },
    df: { m: 410, share: 15.61, rank: 4, of: 11, l: 52, t: 131 },
  };
  const OUTS = { mg: { m: 1640, sku: 37 } };
  const CATS = [
    { id: 'pis', name: 'Pisos e Porcelanatos', f: .34, cls: [['esm', 'Porcelanato Esmaltado', .46], ['pol', 'Porcelanato Polido', .24], ['cer', 'Piso Cerâmico', .2], ['tec', 'Porcelanato Técnico', .1]] },
    { id: 'rev', name: 'Revestimentos', f: .21, cls: [['rce', 'Revestimento Cerâmico', .55], ['pas', 'Pastilhas', .25], ['r3d', 'Revestimento 3D', .2]] },
    { id: 'arg', name: 'Argamassas', f: .24, cls: [['ac1', 'Argamassa Colante AC-I', .34], ['ac2', 'Argamassa Colante AC-II', .3], ['ac3', 'Argamassa Colante AC-III', .22], ['reb', 'Argamassa de Reboco', .14]] },
    { id: 'rej', name: 'Rejuntes', f: .09, cls: [['rjc', 'Rejunte Cimentício', .5], ['rjf', 'Rejunte Flexível', .36], ['rje', 'Rejunte Epóxi', .14]] },
    { id: 'imp', name: 'Impermeabilizantes', f: .12, cls: [['man', 'Manta Asfáltica', .42], ['ifx', 'Impermeabilizante Flexível', .38], ['adt', 'Aditivos', .2]] },
  ];
  const PRODUCT = { esm: 'Piso Acetinado 60×60', pol: 'Porcelanato Polido 80×80', cer: 'Piso Cerâmico 45×45', tec: 'Porcelanato Técnico 60×60', rce: 'Revestimento Branco 32×57', pas: 'Pastilha Cristal 2,5×2,5', r3d: 'Revestimento Ripado 3D', ac1: 'Argamassa AC-I 20 kg', ac2: 'Argamassa AC-II 20 kg', ac3: 'Argamassa AC-III 20 kg', reb: 'Argamassa de Reboco 20 kg', rjc: 'Rejunte Cinza 1 kg', rjf: 'Rejunte Flex 5 kg', rje: 'Rejunte Epóxi 1 kg', man: 'Manta Asfáltica 3 mm', ifx: 'Impermeabilizante Flexível 18 kg', adt: 'Aditivo Impermeabilizante 18 L' };

  function cats(st) {
    const s = ST[st];
    return CATS.map((c) => {
      const r = rng(st + c.id);
      const t = Math.round(s.t * (.42 + r() * .42));
      const o = { id: c.id, name: c.name, m: s.m * c.f, share: clamp(s.share + (r() - .5) * 14, 4, 46), rank: Math.max(1, Math.round(s.rank + (r() - .5) * 4)), of: s.of - 2 + Math.floor(r() * 3), t };
      o.l = Math.min(t, Math.round(t * (.3 + r() * .4)));
      if (st === 'sp' && c.id === 'pis') Object.assign(o, { m: 935, share: 19.4, rank: 4, of: 15, l: 211, t: 479 });
      return o;
    });
  }
  function classes(st, cid) {
    const c = CATS.find((x) => x.id === cid), base = cats(st).find((x) => x.id === cid);
    return c.cls.map(([id, name, f]) => {
      const r = rng(st + cid + id);
      const o = { id, name, m: base.m * f, share: clamp(base.share + (r() - .5) * 12, 3, 48), rank: Math.max(1, Math.round(base.rank + (r() - .5) * 3)), of: Math.max(4, base.of - 1 - Math.floor(r() * 3)), t: Math.round(base.t * (.6 + r() * .35)) };
      o.l = Math.min(o.t, Math.round(o.t * (.25 + r() * .35)));
      if (st === 'sp' && id === 'esm') Object.assign(o, { m: 777, share: 18.0, rank: 3, of: 14, l: 211, t: 479 });
      return o;
    });
  }
  function product(st, cid, cl) {
    if (st === 'sp' && cl.id === 'esm') {
      return { code: 'PB-3112', name: 'Piso Acetinado 60×60', desc: 'Acetinado · esmaltado', m: 8.7, pct: 10.9, share: 24.32, sold: 2.0, rank: 3, of: 5, l: 64, t: 98, cov: 64.2, dir: 95, skus: 3,
        faixas: [['Faixa de menor preço', 'R$ 64,93 – R$ 81,35', 36, 27], ['Faixa de preço intermediário', 'R$ 81,35 – R$ 102,62', 50, 18], ['Faixa de maior preço', 'R$ 102,62 – R$ 120,71', 14, 55]],
        lead: 'O mercado concentra o maior volume na faixa de preço intermediário (50%), enquanto a indústria concentra na faixa de maior preço (55%).' };
    }
    const r = rng(st + cid + cl.id + 'pb');
    const m = cl.m * (.06 + r() * .08), share = clamp(cl.share + (r() - .5) * 14, 6, 52);
    const a = 20 + Math.round(r() * 25), b = 30 + Math.round(r() * 30); const c = Math.max(5, 100 - a - b);
    const ia = Math.round(clamp(a + (r() - .5) * 30, 5, 70)), ib = Math.round(clamp(b + (r() - .5) * 30, 5, 70)); const ic = Math.max(5, 100 - ia - ib);
    const lo = 20 + r() * 60, s1 = lo * 1.25, s2 = s1 * 1.26, s3 = s2 * 1.18;
    const t = 40 + Math.round(r() * 80), l = Math.round(t * (.3 + r() * .5));
    return { code: `PB-${3000 + (hash(cl.id + st) % 900)}`, name: PRODUCT[cl.id], desc: cl.name, m, pct: 6 + r() * 10, share, sold: m * share / 100, rank: 1 + Math.floor(r() * 4), of: 5 + Math.floor(r() * 3), l, t, cov: l / t * 100, dir: Math.round(55 + r() * 40), skus: 2 + Math.floor(r() * 4),
      faixas: [['Faixa de menor preço', `R$ ${nf(lo, 2)} – R$ ${nf(s1, 2)}`, a, ia], ['Faixa de preço intermediário', `R$ ${nf(s1, 2)} – R$ ${nf(s2, 2)}`, b, ib], ['Faixa de maior preço', `R$ ${nf(s2, 2)} – R$ ${nf(s3, 2)}`, c, ic]] };
  }

  /* ==================================================================
     ZOOM: hero + descida + subida
     ================================================================== */
  const zoom = (() => {
    const stage = $('#zoomStage'), cv = $('#zoomCanvas'), ctx = cv.getContext('2d');
    let W = 0, H = 0, DPR = 1;
    const DOTS = makeDots(DESKTOP() ? 2600 : 1500, 'acerta');
    const spB = SBY.sp.box;
    const target = { x: spB.x + spB.w * .7, y: spB.y + spB.h * .5 };
    const STORE = DOTS.filter((d) => d.sp && d.cat).reduce((a, d) => (Math.hypot(d.x - target.x, d.y - target.y) < Math.hypot(a.x - target.x, a.y - target.y) ? d : a));
    DOTS.forEach((d) => { d.ds = Math.hypot(d.x - STORE.x, d.y - STORE.y); d.dc = Math.hypot(d.x - 306, d.y - 320) / 430; });
    const C = { x: 306, y: 320, k: 1, ax: .7, ay: .5 };
    const R = { intro: ANIM ? 0 : 1, dim: 0, cat: 0, store: 0, lit: 0, litOn: 0, dotsA: 1, breathe: 1 };
    let k1 = 1;

    const anchor = () => (DESKTOP() ? { ax: .64, ay: .52 } : { ax: .5, ay: .42 });
    const fit = (b, f) => Math.min(W * (DESKTOP() ? .62 : .92) / b.w, H * f / b.h);
    // no mobile, o mapa ocupa o espaço livre entre os botões do hero e a base da tela
    function heroMobile() {
      const acts = document.querySelector('#zoomHero .hero__ctas') || document.getElementById('zoomHero');
      const st = document.getElementById('zoomStage').getBoundingClientRect();
      const top = acts ? acts.getBoundingClientRect().bottom - st.top + 20 : H * .55;
      const avail = Math.max(H - top - 28, H * .22);
      const k = Math.min(W * .86 / 613, avail / 639);
      return { x: 306, y: 320, k, ax: .5, ay: (top + avail / 2) / H };
    }
    function kf(name) {
      const A = anchor();
      if (name === 'hero') return DESKTOP() ? { x: 306, y: 320, k: Math.min(W * .5 / 613, H * .84 / 639), ax: .72, ay: .52 } : heroMobile();
      if (name === 'br') return { x: 306, y: 320, k: fit(BR, DESKTOP() ? .82 : .5), ...A };
      if (name === 'sp') return { x: spB.x + spB.w / 2, y: spB.y + spB.h / 2, k: fit(spB, DESKTOP() ? .6 : .36), ...A };
      if (name === 'cat') { const s = kf('sp'); return { ...s, k: s.k * 1.12 }; }
      if (name === 'store') return { x: STORE.x, y: STORE.y, k: kf('sp').k * 16, ...A };
      if (name === 'dash') {
        const slot = $('#dashMapSlot'), dash = $('#dashCard');
        const sr = stage.getBoundingClientRect(), r = slot.getBoundingClientRect();
        const dy = gsap.getProperty(dash, 'y') || 0;
        const cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top - dy + r.height / 2;
        return { x: 306, y: 320, k: Math.min(r.width / 613, r.height / 639) * .94, ax: cx / W, ay: cy / H };
      }
    }
    function resize() {
      DPR = Math.min(devicePixelRatio || 1, 2);
      W = stage.clientWidth; H = stage.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      k1 = kf('br').k;
    }

    function render(time = 0) {
      const t = time;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const k = C.k, ox = W * C.ax - C.x * k, oy = H * C.ay - C.y * k;
      ctx.setTransform(DPR * k, 0, 0, DPR * k, DPR * ox, DPR * oy);
      ctx.lineWidth = 1.2 / k; ctx.strokeStyle = '#fff';
      const deep = clamp(1 - (k / k1 - 5) / 10, .12, 1);
      for (const s of STATES) {
        const isSP = s.id === 'sp';
        ctx.globalAlpha = R.intro * deep * (isSP ? 1 : 1 - .6 * R.dim);
        ctx.fillStyle = isSP && R.dim > .5 ? '#e2e7ef' : MAPF;
        ctx.fill(s.p2d); ctx.stroke(s.p2d);
      }
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const zf = clamp(1 + (k / k1 - 1) * .06, 1, 4.2);
      const r0 = (DESKTOP() ? 1.75 : 1.45) * zf;
      for (const d of DOTS) {
        const sx = ox + d.x * k, sy = oy + d.y * k;
        if (sx < -30 || sy < -30 || sx > W + 30 || sy > H + 30) continue;
        let a = .58, col = NAVY3, r = r0;
        if (R.breathe > 0) a *= 1 - R.breathe * .22 * (.5 + .5 * Math.sin(t * 1.5 + d.ph));
        a *= clamp((R.intro * 1.35 - d.dc) * 5, 0, 1);
        if (d.sp) {
          a = lerp(a, .95, R.dim); if (R.dim > .5) col = NAVY2;
          if (R.cat > 0) { if (d.cat) { col = NAVY; a = lerp(a, 1, R.cat); } else { col = PALE; a = lerp(a, .9, R.cat); } }
        } else a *= 1 - .84 * R.dim;
        if (R.litOn > 0) {
          const w = clamp((R.lit - d.ds) / 40, 0, 1);
          if (w > .35) col = NAVY;
          a = lerp(a, .95, w * R.litOn);
          const front = 1 - clamp(Math.abs(R.lit - d.ds) / 10, 0, 1);
          r += front * 2.2 * R.litOn;
        }
        if (d === STORE) { r = lerp(r, DESKTOP() ? 26 : 20, R.store); col = R.store > .05 ? NAVY : col; a = Math.max(a, R.store); }
        a *= R.dotsA;
        if (a < .02) continue;
        ctx.globalAlpha = a; ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.2832); ctx.fill();
      }
      if (R.store > 0 && R.dotsA > .05) {
        const sx = ox + STORE.x * k, sy = oy + STORE.y * k, p = (t * .8) % 1;
        ctx.globalAlpha = (1 - p) * .5 * R.store * R.dotsA; ctx.strokeStyle = NAVY; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sx, sy, lerp(r0, DESKTOP() ? 26 : 20, R.store) + 6 + p * 40, 0, 6.2832); ctx.stroke();
      }
      if (R.litOn > 0 && R.lit < 700) {
        const sx = ox + STORE.x * k, sy = oy + STORE.y * k;
        ctx.globalAlpha = .25 * R.litOn * (1 - R.lit / 700); ctx.strokeStyle = NAVY; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(sx, sy, R.lit * k, 0, 6.2832); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    let visible = true;
    gsap.set('#dashCard', { xPercent: -50, yPercent: -50 });
    resize();
    Object.assign(C, kf('hero'));
    render(0);
    addEventListener('resize', () => { resize(); render(performance.now() / 1000); });
    gsap.ticker.add((time) => { if (visible) render(time); });

    /* ---------- timeline guiada pela rolagem ---------- */
    const E = ANIM ? 'power2.inOut' : 'steps(1)';
    const caps = $$('.cap'), crumbs = $$('#zoomCrumbs li'), scaleLis = $$('#zoomScale li');
    const ratio = $('#zoomRatio'), notes = $('#notesCount');
    const cam = (name, at, dur, ease = E) => tl.to(C, { x: () => kf(name).x, y: () => kf(name).y, k: () => kf(name).k, ax: () => kf(name).ax, ay: () => kf(name).ay, duration: dur, ease }, at);
    const capIn = (i, at) => tl.fromTo(caps[i], { autoAlpha: 0, y: ANIM ? 24 : 0 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' }, at);
    const capOut = (i, at) => tl.to(caps[i], { autoAlpha: 0, y: ANIM ? -24 : 0, duration: .3, ease: 'power2.in' }, at);
    const nfRows = $$('.nf__row:not(.nf__row--hd)'), hit = $('[data-line="hit"]'), rival = $('[data-line="rival"]');
    const notesN = { n: 0 };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '#zoom', start: 'top top', end: () => `+=${innerHeight * (DESKTOP() ? 9 : 8)}`, pin: '#zoomStage', scrub: ANIM ? .8 : true, anticipatePin: 1, invalidateOnRefresh: true, onRefreshInit: resize },
    });
    tl.to('#zoomHero', { autoAlpha: 0, y: -60, duration: .6, ease: 'power2.in' }, 0)
      .to(R, { breathe: 0, duration: .8 }, 0)
      .to('#zoomScale', { autoAlpha: 1, duration: .4 }, .5);
    cam('br', .1, .9);
    capIn(0, .8); capOut(0, 1.5);
    cam('sp', 1.5, 1.1);
    tl.to(R, { dim: 1, duration: .9 }, 1.6);
    capIn(1, 2.4); capOut(1, 3.0);
    tl.to(R, { cat: 1, duration: .6 }, 3.0);
    cam('cat', 3.0, .7);
    capIn(2, 3.5); capOut(2, 4.1);
    cam('store', 4.1, 1.1, ANIM ? 'power3.inOut' : E);
    tl.to(R, { store: 1, duration: .4 }, 4.8)
      .fromTo('#storeCard', { autoAlpha: 0, scale: .4, xPercent: -50, yPercent: -50 }, { autoAlpha: 1, scale: 1, xPercent: -50, yPercent: -50, duration: .45, ease: 'back.out(1.4)' }, 5.0);
    capIn(3, 5.2); capOut(3, 5.8);
    tl.to('#storeCard', { autoAlpha: 0, scale: .85, y: -40, duration: .35, ease: 'power2.in' }, 5.8)
      .to(R, { dotsA: .18, duration: .4 }, 5.8)
      .fromTo('#nfCard', { autoAlpha: 0, scale: .7, y: 80, rotationX: ANIM ? 35 : 0, xPercent: -50, yPercent: -50, transformPerspective: 1200 }, { autoAlpha: 1, scale: 1, y: 0, rotationX: 0, xPercent: -50, yPercent: -50, duration: .5, ease: 'power3.out' }, 5.9);
    capIn(4, 6.3); capOut(4, 6.9);
    tl.to(nfRows.filter((r) => r !== hit && r !== rival), { opacity: .28, duration: .3 }, 6.9)
      .to('#nfCard', { scale: () => (DESKTOP() ? 1.18 : 1.04), y: () => -hit.offsetTop * .25, duration: .5, ease: E }, 6.9)
      .call(() => { hit.classList.remove('is-hit'); rival.classList.remove('is-rival'); }, null, 6.95)
      .call(() => { hit.classList.add('is-hit'); rival.classList.add('is-rival'); }, null, 7.0)
      .fromTo('#nfCallout', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .3 }, 7.2);
    capIn(5, 7.1); capOut(5, 8.0);
    tl.to('#nfCallout', { autoAlpha: 0, duration: .2 }, 8.0)
      .to('#nfCard', { scale: .02, autoAlpha: 0, y: 0, duration: .4, ease: 'power3.in' }, 8.0)
      .to(R, { dotsA: 1, duration: .3 }, 8.2)
      .to(R, { store: 0, dim: 0, cat: 0, duration: .5 }, 8.4)
      .set(R, { litOn: 1 }, 8.3)
      .fromTo(R, { lit: 0 }, { lit: 760, duration: 1.4, ease: 'power1.in' }, 8.4);
    cam('br', 8.3, 1.0, ANIM ? 'power3.inOut' : E);
    tl.to(notesN, { n: 2418903, duration: 1.3, ease: 'power2.in', onUpdate: () => { notes.textContent = nf(Math.round(notesN.n)); } }, 8.5);
    capIn(6, 8.6); capOut(6, 10.0);
    capIn(7, 10.1); capOut(7, 10.8);
    tl.to('#zoomScale', { autoAlpha: 0, duration: .3 }, 10.0)
      .to('#zoomCrumbs', { autoAlpha: 0, duration: .3 }, 10.0)
      .to(R, { litOn: 0, duration: .6 }, 10.6)
      .fromTo('#dashCard', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, 10.95);
    cam('dash', 10.85, .8, ANIM ? 'power3.inOut' : E);
    $$('#dashCard [data-count]').forEach((el, i) => {
      const o = { v: 0 }, to = +el.dataset.count, dec = +el.dataset.dec, pre = el.dataset.pre || '';
      el.textContent = pre + nf(to, dec);
      tl.fromTo(o, { v: 0 }, { v: to, duration: .7, ease: 'power2.out', onUpdate: () => { el.textContent = pre + nf(o.v, dec); } }, 11.1 + i * .08);
    });
    tl.from('#dashCard .kpi__bar > i', { scaleX: 0, transformOrigin: 'left', duration: .6, stagger: .1 }, 11.3)
      .from('#dashCard .dl__row', { opacity: 0, x: 20, duration: .4, stagger: .08 }, 11.3)
      .to({}, { duration: .9 }, 11.9);

    ScrollTrigger.create({ trigger: '#zoom', start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });
    const steps = [[0, 1.9], [1, 3.25], [2, 4.9], [3, 6.0], [4, 7.0], [5, 8.3], [0, 99]];
    let lastIdx = -1, lastCr = -1;
    tl.eventCallback('onUpdate', () => {
      const tt = tl.time();
      const idx = steps.find(([, end]) => tt < end)[0];
      const cr = tt < .6 ? 0 : tt > 8.3 ? 1 : idx + 1;
      if (idx !== lastIdx) { scaleLis.forEach((l, i) => l.classList.toggle('is-on', i === idx)); lastIdx = idx; }
      if (cr !== lastCr) { crumbs.forEach((l, i) => { l.classList.toggle('is-on', i < cr); l.classList.toggle('is-last', i === cr - 1); }); lastCr = cr; }
      const rel = C.k / k1;
      ratio.textContent = idx >= 4 && tt < 8.3 ? '1 : 1' : `1 : ${nf(Math.max(1000, Math.round(40000000 / rel / 10000) * 10000))}`;
    });

    function intro() {
      if (!ANIM) { R.breathe = 0; return; }
      gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .1 })
        .from('.hero__title .line > span', { yPercent: 115, duration: 1.2, stagger: .09 })
        .from('.hero__lead, .hero__ctas, .hero__legend', { y: 26, opacity: 0, duration: 1, stagger: .07 }, '-=.95')
        .to(R, { intro: 1, duration: 2.4, ease: 'power2.out' }, .1);
    }
    function start() { const st = tl.scrollTrigger; return st.start + (st.end - st.start) * (1.45 / tl.duration()); }
    return { intro, start, tl };
  })();

  /* ==================================================================
     TESTE: onde foi parar o seu produto?
     ================================================================== */
  (() => {
    const qs = $$('.q'), steps = $$('#quizSteps li'), range = $('#q1'), out = $('#q1Out'), dots = $('#q1Dots');
    const A = [null, null, null];
    dots.innerHTML = Array.from({ length: 98 }, () => '<i></i>').join('');
    const cells = $$('i', dots);
    const paint = () => { const v = +range.value; out.textContent = v; range.style.setProperty('--p', `${v / 98 * 100}%`); cells.forEach((c, i) => c.classList.toggle('on', i < v)); };
    range.addEventListener('input', paint); paint();
    function go(n) {
      const cur = qs.find((q) => q.classList.contains('is-on')), next = qs[n];
      steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.classList.toggle('is-done', i < n); });
      if (!ANIM) { cur.classList.remove('is-on'); next.classList.add('is-on'); return; }
      gsap.to(cur, { opacity: 0, x: -40, duration: .3, ease: 'power2.in', onComplete: () => {
        cur.classList.remove('is-on'); gsap.set(cur, { clearProps: 'all' });
        next.classList.add('is-on');
        gsap.fromTo(next, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .6, ease: 'expo.out' });
        if (n === 3) gsap.from($$('.ritem', next), { y: 30, opacity: 0, duration: .7, stagger: .12, ease: 'expo.out', delay: .1 });
      } });
    }
    $('[data-q-next]').addEventListener('click', () => { A[0] = +range.value; go(1); });
    $$('.q[data-q="1"] .opt').forEach((b) => b.addEventListener('click', () => { A[1] = +b.dataset.v; go(2); }));
    $$('.q[data-q="2"] .opt').forEach((b) => b.addEventListener('click', () => { A[2] = +b.dataset.v; result(); go(3); }));
    $('[data-q-reset]').addEventListener('click', () => { A.fill(null); range.value = 40; paint(); go(0); });

    const bar = (lbl, v, txt, real) => `<div class="rbar${real ? ' rbar--real' : ''}"><span>${lbl}</span><i><i data-w="${v}"></i></i><span>${txt}</span></div>`;
    function result() {
      const ok1 = Math.abs(A[0] - 64) <= 6, ok2 = A[1] === 1, ok3 = A[2] === 3;
      const score = [ok1, ok2, ok3].filter(Boolean).length;
      $('#quizScore').textContent = `Você acertou ${score} de 3.`;
      const fx = ['menor preço', 'intermediária', 'maior preço'], mk = [36, 50, 14], ind = [27, 18, 55];
      const i1 = A[0] < 64 ? `O produto está em mais lojas do que você estimou. O Acerta mostra quais são.` : A[0] > 64 ? `O produto está em menos lojas do que você estimou: 34 lojas compram o mesmo produto de concorrentes.` : 'Acertou. O Acerta mostra também quais são essas 64 lojas.';
      $('#quizRes').innerHTML = `
        <div class="ritem"><div class="ritem__hd"><b>Cobertura de lojas</b><span class="ritem__ok ${ok1 ? 'yes' : 'no'}">${ok1 ? 'Acertou' : 'Errou'}</span></div>
          <div class="ritem__bars">${bar('seu chute', A[0] / 98 * 100, `${A[0]} lojas`)}${bar('as notas', 64 / 98 * 100, '64 lojas', true)}</div><p>${i1}</p></div>
        <div class="ritem"><div class="ritem__hd"><b>Faixa de preço do mercado</b><span class="ritem__ok ${ok2 ? 'yes' : 'no'}">${ok2 ? 'Acertou' : `Errou · você disse ${fx[A[1]]}`}</span></div>
          <div class="ritem__bars">${fx.map((f, i) => bar(f, mk[i], `${mk[i]}% · ${ind[i]}%`, i === 1)).join('')}</div>
          <p>O mercado concentra 50% do volume na faixa intermediária. A sua indústria concentra 55% das vendas na faixa de maior preço.</p></div>
        <div class="ritem"><div class="ritem__hd"><b>Ranking no produto</b><span class="ritem__ok ${ok3 ? 'yes' : 'no'}">${ok3 ? 'Acertou' : `Errou · você disse ${A[2]}º`}</span></div>
          <div class="ritem__bars">${bar('seu chute', (6 - A[2]) / 5 * 100, `${A[2]}º de 5`)}${bar('as notas', 60, '3º de 5', true)}</div>
          <p>A sua indústria é a 3ª de 5, com 24,32% de share e R$ 2,0 mi vendidos. O 2º lugar tem 4 p.p. a mais.</p></div>`;
      requestAnimationFrame(() => $$('#quizRes [data-w]').forEach((el, i) => {
        if (ANIM) gsap.to(el, { width: `${el.dataset.w}%`, duration: 1.1, ease: 'expo.out', delay: .4 + i * .06 });
        else el.style.width = `${el.dataset.w}%`;
      }));
    }
  })();

  /* ==================================================================
     PRODUTO: drill-down vivo
     ================================================================== */
  const explorer = (() => {
    const map = $('#exMap'), tip = $('#exTip'), table = $('#exTable'), kpisEl = $('#exKpis');
    const S = { level: 'br', st: null, cat: null, sort: 'dom' };
    const ns = 'http://www.w3.org/2000/svg';
    const shade = (share) => { const t = clamp((share - 11) / 14, 0, 1); const a = [194, 205, 222], b = [24, 51, 88]; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`; };
    STATES.forEach((s) => {
      const p = document.createElementNS(ns, 'path'); p.setAttribute('d', s.d); p.dataset.id = s.id;
      if (ST[s.id]) { p.classList.add('in'); p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', s.name); }
      else p.classList.add('out');
      if (OUTS[s.id]) p.classList.add('hint');
      map.appendChild(p); s.ex = p;
    });
    const paths = $$('path', map);

    function colorMap() {
      paths.forEach((p) => {
        const id = p.dataset.id, d = ST[id];
        p.classList.toggle('dim', S.level !== 'br' && id !== S.st);
        p.style.fill = d ? (S.level === 'br' || id === S.st ? (S.level === 'br' ? shade(d.share) : '#183358') : '') : '';
      });
      const vb = S.level === 'br' ? [0, 0, 613, 639] : (() => { const b = SBY[S.st].box, pad = Math.max(b.w, b.h) * .35; return [b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2]; })();
      if (ANIM) gsap.to(map, { attr: { viewBox: vb.join(' ') }, duration: 1, ease: 'expo.inOut' }); else map.setAttribute('viewBox', vb.join(' '));
    }

    map.addEventListener('pointermove', (e) => {
      const p = e.target.closest('path'); if (!p) { tip.style.opacity = 0; return; }
      const id = p.dataset.id, s = SBY[id], d = ST[id], o = OUTS[id];
      const r = map.parentElement.getBoundingClientRect();
      tip.innerHTML = d ? `<b>${s.name}</b>${moneyTxt(d.m)} · share ${nf(d.share, 2)}%` : o ? `<b>${s.name} · fora do plano</b>${o.sku} SKUs seus com giro` : `<b>${s.name}</b>fora do plano`;
      tip.style.left = `${e.clientX - r.left}px`; tip.style.top = `${e.clientY - r.top}px`; tip.style.opacity = 1;
    });
    map.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
    const pick = (p) => { if (p && ST[p.dataset.id]) setLevel('st', p.dataset.id); };
    map.addEventListener('click', (e) => pick(e.target.closest('path')));
    map.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e.target.closest('path')); } });

    const kpi = (l, n, dec, pre, suf, sub, extra = '') => `<div class="kpi"><small>${l}</small><b>${pre}<span data-n="${n}" data-d="${dec}">${nf(n, dec)}</span>${suf}</b><span class="kpi__sub">${sub}</span>${extra}</div>`;
    const barX = (w) => `<i class="kpi__bar"><i style="--w:${w}%"></i></i>`;
    function renderKpis() {
      let html;
      if (S.level === 'br') html = kpi('Market size', 14.42, 2, 'R$ ', ' <em>bi</em>', 'compras do mercado no recorte', barX(13)) + kpi('Ranking', 5, 0, '', 'º <em>de 11</em>', 'indústrias ativas no recorte', '<span class="pill pill--good">3 posições</span>') + kpi('Share de mercado', 15.24, 2, '', '%', 'do volume financeiro total', '<span class="pill pill--good">+0,21 p.p.</span>') + kpi('Lojas atendidas', 1668, 0, '', ' <em>/ 3.887</em>', 'lojas compradoras · lojas atendidas', barX(43));
      else {
        const d = S.level === 'st' ? { ...ST[S.st] } : cats(S.st).find((c) => c.id === S.cat);
        const big = d.m >= 1000;
        html = kpi('Market size', big ? d.m / 1000 : d.m, big ? 2 : 0, 'R$ ', big ? ' <em>bi</em>' : ' <em>mi</em>', 'total transacionado no recorte', barX(d.share)) + kpi('Ranking', d.rank, 0, '', `º <em>de ${d.of}</em>`, 'indústrias no recorte') + kpi('Seu share', d.share, 2, '', '%', 'do volume financeiro', `<span class="pill ${d.share > 18 ? 'pill--good' : 'pill--bad'}">${d.share > 18 ? '+' : '−'}${nf(Math.abs(d.share - 18) / 6, 2)} p.p.</span>`) + kpi('Cobertura de lojas', d.l / d.t * 100, 1, '', ' <em>%</em>', `${d.l} de ${d.t} lojas`, barX(d.l / d.t * 100));
      }
      kpisEl.innerHTML = html;
      if (ANIM) $$('[data-n]', kpisEl).forEach((el) => { const to = +el.dataset.n, dec = +el.dataset.d, o = { v: 0 }; gsap.to(o, { v: to, duration: 1, ease: 'expo.out', onUpdate: () => { el.textContent = nf(o.v, dec); } }); });
    }

    const head = (a) => `<div class="trow trow--hd"><span>${a}</span><span>Market size</span><span>Indústria</span><span>Share</span><span>Lojas</span></div>`;
    const row = (key, name, d, uf = '') => `<button type="button" class="trow" data-k="${key}"><span class="trow__name">${uf ? `<span class="trow__uf">${uf}</span>` : ''}<em>${esc(name)}</em></span><span>${moneyTxt(d.m)}</span><span>${moneyTxt(d.m * d.share / 100)}</span><span class="trow__share"><b>${nf(d.share, 2)}%</b><small>${d.rank}º de ${d.of}</small></span><span>${d.l} / ${d.t}</span></button>`;
    function renderTable() {
      let html = '';
      if (S.level === 'br') {
        const rows = Object.entries(ST).map(([id, d]) => ({ id, d }));
        const key = { dom: (r) => -r.d.share, opp: (r) => -r.d.m * (1 - r.d.share / 100), size: (r) => -r.d.m, exp: (r) => -(r.d.t - r.d.l) }[S.sort];
        rows.sort((a, b) => key(a) - key(b));
        const outRow = `<div class="trow trow--out"><span class="trow__name"><span class="trow__uf">MG</span><em>Minas Gerais</em> <span class="tag-out">fora do plano</span></span><span class="trow__out">${OUTS.mg.sku} SKUs seus com giro →</span></div>`;
        const items = rows.map((r) => row(r.id, SBY[r.id].name, r.d, r.id.toUpperCase()));
        const pos = { dom: 1, opp: 0, size: 2, exp: 3 }[S.sort];
        items.splice(pos, 0, outRow);
        html = head('Estado') + items.join('');
      } else if (S.level === 'st') {
        html = head('Categoria') + cats(S.st).map((c) => row(c.id, c.name, c)).join('');
      } else {
        html = head('Classificação') + classes(S.st, S.cat).map((c) => row(c.id, c.name, c)).join('');
      }
      table.innerHTML = html;
      if (ANIM) gsap.from($$('.trow:not(.trow--hd)', table), { y: 14, opacity: 0, duration: .55, stagger: .035, ease: 'expo.out' });
    }
    table.addEventListener('click', (e) => {
      const b = e.target.closest('button.trow'); if (!b) return;
      if (S.level === 'br') setLevel('st', b.dataset.k);
      else if (S.level === 'st') setLevel('cat', S.st, b.dataset.k);
      else openDrawer(b.dataset.k);
    });

    function renderHead() {
      const stN = S.st && SBY[S.st].name, catN = S.cat && CATS.find((c) => c.id === S.cat).name;
      const parts = [['br', 'Brasil']];
      if (S.st) parts.push(['st', stN]);
      if (S.cat) parts.push(['cat', catN]);
      $('#exCrumbs').innerHTML = parts.map(([k, n], i) => (i < parts.length - 1 ? `<button type="button" data-up="${k}">${esc(n)}</button><span class="sep">/</span>` : `<span>${esc(n)}</span>`)).join('');
      $('#exTitle').textContent = S.level === 'br' ? 'Visão nacional' : S.level === 'st' ? stN : catN;
      const x = '<svg><use href="#i-x"/></svg>';
      $('#exChips').innerHTML = '<span class="chip">mai/26 · mensal</span><span class="chip">todas as marcas</span><span class="chip">todos os concorrentes</span>' + (S.st ? `<button type="button" class="chip chip--on" data-up="br">${esc(stN)} ${x}</button>` : '') + (S.cat ? `<button type="button" class="chip chip--on" data-up="st">${esc(catN)} ${x}</button>` : '');
      $('#exHint').textContent = S.level === 'br' ? 'clique em um estado no mapa ou na lista para descer um nível' : S.level === 'st' ? 'escolha uma categoria para ver as classificações' : 'abra uma classificação para ver o produto base';
      $('#exSort').style.display = S.level === 'br' ? '' : 'none';
      if (ANIM) gsap.from('#exTitle', { yPercent: 40, opacity: 0, duration: .7, ease: 'expo.out' });
    }
    document.addEventListener('click', (e) => { const u = e.target.closest('[data-up]'); if (!u || !u.closest('#app')) return; if (u.dataset.up === 'br') setLevel('br'); else if (u.dataset.up === 'st') setLevel('st', S.st); });
    $$('#exSort button').forEach((b) => b.addEventListener('click', () => {
      $$('#exSort button').forEach((x) => x.classList.toggle('is-on', x === b));
      S.sort = b.dataset.sort; renderTable();
    }));

    function setLevel(level, st = null, cat = null) {
      Object.assign(S, { level, st: level === 'br' ? null : st, cat: level === 'cat' ? cat : null });
      renderHead(); renderKpis(); renderTable(); colorMap();
    }

    const drawer = $('#drawer');
    function openDrawer(cid) {
      const cl = classes(S.st, S.cat).find((c) => c.id === cid), p = product(S.st, S.cat, cl);
      const catN = CATS.find((c) => c.id === S.cat).name;
      $('#drCrumbs').innerHTML = `Categoria: <b>${esc(catN)}</b> › Classificação: <b>${esc(cl.name)}</b> › Produto base`;
      $('#drTitle').textContent = p.name;
      $('#drMeta').textContent = `${p.code} · ${p.desc} · ${SBY[S.st].name} · mai/25 → mai/26 · valor nota`;
      const skuNames = ['Areia Cinza A', 'Basalto Gris A', 'Cais Gray A', 'Duna Mate B', 'Nevoa Branco A'];
      $('#drBody').innerHTML = `
        <div class="dcard"><div class="dcard__hd">Mercado</div><div class="dgrid">
          <div class="dcell"><small>Market size do produto</small><b>R$ ${nf(p.m, 1)} <em>mi</em></b><p>${nf(p.pct, 1)}% do total da classificação</p></div>
          <div class="dcell"><small>Share da indústria</small><b>${nf(p.share, 2)}%</b><i class="kpi__bar"><i style="--w:${p.share * 2}%"></i></i><p class="lnk">R$ ${nf(p.sold, 1)} mi vendidos pela indústria</p></div>
          <div class="dcell"><small>Ranking no produto</small><b>${p.rank}º <em>de ${p.of}</em></b><p>posição entre os ${p.of} concorrentes ativos no produto</p></div></div></div>
        <div class="dcard"><div class="dcard__hd">Distribuição</div><div class="dgrid dgrid--4">
          <div class="dcell"><small>Lojas atendidas</small><b>${p.l} / ${p.t}</b><p>lojas da indústria · lojas do produto</p></div>
          <div class="dcell"><small>Cobertura de lojas</small><b>${nf(p.cov, 1)}%</b><i class="kpi__bar"><i style="--w:${p.cov}%"></i></i></div>
          <div class="dcell"><small>Canal de vendas</small><b>${p.dir}% <em>direto</em></b><i class="kpi__bar"><i style="--w:${p.dir}%"></i></i><p class="lnk">${100 - p.dir}% indireto</p></div>
          <div class="dcell"><small>SKUs da indústria</small><b>${p.skus}</b></div></div>
          <div class="skus">${Array.from({ length: p.skus }, (_, i) => `<div class="sku"><i></i><span>${esc(p.name.split(' ').slice(0, 2).join(' '))} ${skuNames[i]} · Alvenita</span><span>78912345000${17 + i * 7}</span></div>`).join('')}</div></div>
        <div class="dcard"><div class="dcard__hd">Faixas de preço</div>
          ${p.lead ? `<p class="faixas__lead">${p.lead}</p>` : ''}
          <div class="faixas"><div class="frow frow--hd"><span>Faixa</span><span class="frow__range">Intervalo</span><span>Mercado vs. indústria</span><span class="frow__d">Δ p.p.</span></div>
          ${p.faixas.map(([n, r, m, i]) => `<div class="frow"><span>${n}</span><span class="frow__range">${r}</span><span class="frow__bars"><span class="frow__bar"><span>mercado</span><i><i style="--w:${m}%"></i></i><b>${m}%</b></span><span class="frow__bar frow__bar--ind"><span>indústria</span><i><i style="--w:${i}%"></i></i><b>${i}%</b></span></span><span class="frow__d">${i - m > 0 ? '+' : '−'}${nf(Math.abs(i - m), 1)}</span></div>`).join('')}</div></div>`;
      drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false');
      if (ANIM) {
        gsap.from($$('.dcard', drawer), { y: 40, opacity: 0, duration: .8, stagger: .08, ease: 'expo.out', delay: .15 });
        gsap.from($$('.kpi__bar > i, .frow__bar i > i', drawer), { scaleX: 0, transformOrigin: 'left', duration: 1, stagger: .03, ease: 'expo.out', delay: .4 });
      }
      $('.drawer__x').focus({ preventScroll: true });
    }
    const closeDrawer = () => { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); };
    $('[data-drawer-close]').addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

    setLevel('br');
    return { setLevel };
  })();

  /* ==================================================================
     RADAR + IA (o mesmo recorte comanda os dois)
     ================================================================== */
  const RADAR = {
    sc: { label: 'Santa Catarina · Argamassa Colante', avg: 65, rows: [['Pedramix', 30, 54, 82], ['Alvenita', 23, 42, 76], ['Liganorte', 18, 36, 70], ['Colatto', 13, 28, 62], ['Unimassa', 11, 23, 56], ['Vedraz', 9, 19, 45], ['Cimbra', 8, 16, 39], ['Nortecola', 7, 13, 30]] },
    pr: { label: 'Paraná · Argamassa Colante', avg: 66, rows: [['Alvenita', 31, 58, 84], ['Pedramix', 24, 47, 79], ['Colatto', 15, 33, 58], ['Liganorte', 12, 30, 66], ['Nortecola', 7, 18, 41], ['Unimassa', 5, 15, 52], ['Cimbra', 4, 12, 37], ['Vedraz', 2, 9, 44]] },
    sp: { label: 'São Paulo · Rejunte', avg: 63, rows: [['Colatto', 27, 51, 72], ['Pedramix', 22, 45, 81], ['Unimassa', 16, 34, 60], ['Alvenita', 14, 37, 77], ['Liganorte', 9, 26, 64], ['Vedraz', 6, 19, 49], ['Nortecola', 4, 14, 33], ['Cimbra', 2, 9, 41]] },
  };
  const AI = {
    sc: {
      kpis: [['share', 'Seu share', '18,0%', 'média do recorte · mai/26'], ['top1', 'Líder nas lojas', '23%', 'Pedramix lidera em 30%'], ['top3', 'Presença no Top 3', '42%', '+5 p.p. desde fev/26'], ['canal', 'Canal direto', '76%', '24% via distribuidor']],
      groups: [
        ['Pontos de atenção', 'amber', [['A Alvenita lidera em 23% das lojas, 7 p.p. atrás da Pedramix, que lidera em 30%.', 'top1'], ['24% das compras da sua marca passam por distribuidor; em Joinville e Blumenau o índice chega a 41%.', 'canal']]],
        ['Avanços', 'green', [['A presença no Top 3 subiu para 42% das lojas, 5 p.p. acima de fevereiro.', 'top3'], ['O share de 18,0% no recorte está acima da média dos últimos 12 meses (16,9%).', 'share']]],
        ['Ações sugeridas', 'gray', [['Negociar exposição nas 31 lojas em que a Alvenita está no Top 3, mas não é líder.', 'top3'], ['Ativar venda direta nas 12 lojas que só compram via distribuidor e giram acima de 200 sacos por mês.', 'canal'], ['Recomendar o <span class="acomp">Acompanha</span> às 58 lojas do Vale do Itajaí sem leitura de notas, para ampliar a amostra.', 'share']]],
      ],
    },
    pr: {
      kpis: [['share', 'Seu share', '24,6%', 'média do recorte · mai/26'], ['top1', 'Líder nas lojas', '31%', '7 p.p. à frente da Pedramix'], ['top3', 'Presença no Top 3', '58%', '+2 p.p. desde fev/26'], ['canal', 'Canal direto', '84%', '16% via distribuidor']],
      groups: [
        ['Pontos de atenção', 'amber', [['A Pedramix ganhou 3 p.p. de liderança em Londrina e Maringá no último trimestre.', 'top1'], ['Nas lojas pequenas do interior, a presença no Top 3 cai para 39%.', 'top3']]],
        ['Avanços', 'green', [['A Alvenita é líder em 31% das lojas, a maior liderança da marca entre os estados do plano.', 'top1'], ['O canal direto chegou a 84%, 6 p.p. acima da média do recorte.', 'canal']]],
        ['Ações sugeridas', 'gray', [['Proteger as 22 lojas de Londrina e Maringá onde a Pedramix avançou, com condição comercial dedicada.', 'top1'], ['Levar o mix de AC-III às 40 lojas do interior em que só AC-I gira.', 'top3'], ['Usar o share de 24,6% como referência para negociar metas com os distribuidores do estado.', 'share']]],
      ],
    },
    sp: {
      kpis: [['share', 'Seu share', '12,8%', 'média do recorte · mai/26'], ['top1', 'Líder nas lojas', '14%', 'Colatto lidera em 27%'], ['top3', 'Presença no Top 3', '37%', 'acima da Unimassa'], ['canal', 'Canal direto', '77%', '23% via distribuidor']],
      groups: [
        ['Pontos de atenção', 'amber', [['Em rejunte, a Alvenita é a 4ª em liderança (14%), atrás de Colatto, Pedramix e Unimassa.', 'top1'], ['O share de 12,8% fica 6 p.p. abaixo do share da marca em argamassas no mesmo estado.', 'share']]],
        ['Avanços', 'green', [['A presença no Top 3 (37%) supera a da Unimassa, que lidera em mais lojas.', 'top3'], ['77% das compras são diretas, a segunda maior proporção da categoria.', 'canal']]],
        ['Ações sugeridas', 'gray', [['Vender rejunte junto da argamassa nas 96 lojas em que a Alvenita já lidera argamassa.', 'share'], ['Priorizar as 34 lojas em que a marca está no Top 3 de rejunte, mas não é líder.', 'top3'], ['Recomendar o <span class="acomp">Acompanha</span> às lojas da Grande SP sem leitura de notas, onde a amostra ainda é menor.', 'top1']]],
      ],
    },
  };
  const radarAi = (() => {
    const pos = $('#radarPos'), ch = $('#radarCh');
    const rowsP = {}, rowsC = {};
    RADAR.sc.rows.forEach(([n]) => {
      const me = n === 'Alvenita' ? ' is-me' : '';
      const a = document.createElement('div'); a.className = `bar${me}`; a.dataset.b = n;
      a.innerHTML = `<span class="bar__name">${n}${me ? '' : ''}</span><span class="bar__track"><i class="bar__t3"></i><i class="bar__t1"></i></span><span class="bar__vals"><b>0%</b><small>0%</small></span>`;
      pos.appendChild(a); rowsP[n] = a;
      const c = document.createElement('div'); c.className = `bar bar--ch${me}`; c.dataset.b = n;
      c.innerHTML = `<span class="bar__name">${n}</span><span class="bar__track"><span class="bar__d">0%</span><span class="bar__i">0%</span></span>`;
      ch.appendChild(c); rowsC[n] = c;
    });
    let cur = 'sc', typing = null;
    function setRadar(key, animate = true) {
      const d = RADAR[key];
      const sP = Flip.getState($$('.bar', pos)), sC = Flip.getState($$('.bar', ch));
      d.rows.forEach(([n]) => { pos.appendChild(rowsP[n]); });
      [...d.rows].sort((a, b) => b[3] - a[3]).forEach(([n]) => { ch.appendChild(rowsC[n]); });
      const dur = animate && ANIM ? .9 : 0;
      d.rows.forEach(([n, t1, t3, dir]) => {
        const p = rowsP[n], c = rowsC[n];
        gsap.to($('.bar__t1', p), { width: `${t1 / 60 * 100}%`, duration: dur, ease: 'expo.out' });
        gsap.to($('.bar__t3', p), { width: `${t3 / 60 * 100}%`, duration: dur, ease: 'expo.out' });
        $('.bar__vals', p).innerHTML = `<b>${t1}%</b><small>${t3}%</small>`;
        gsap.to($('.bar__d', c), { width: `${dir}%`, duration: dur, ease: 'expo.out' });
        $('.bar__d', c).textContent = `${dir}%`; $('.bar__i', c).textContent = `${100 - dir}%`;
      });
      $('#radarAvg').textContent = `Média ${d.avg}% direto`;
      if (dur) { Flip.from(sP, { duration: .8, ease: 'power3.inOut' }); Flip.from(sC, { duration: .8, ease: 'power3.inOut' }); }
    }
    function setAi(key, type = true) {
      const d = AI[key];
      $('#aiScope').textContent = `${RADAR[key].label} · mai/26`;
      $('#aiKpis').innerHTML = d.kpis.map(([id, l, v, s]) => `<div class="akpi" data-ref="${id}"><small>${l}</small><b>${v}</b><span>${s}</span></div>`).join('');
      const label = Object.fromEntries(d.kpis.map(([id, l]) => [id, l]));
      const text = $('#aiText');
      text.innerHTML = d.groups.map(([t, dot, items]) => `<div class="ai__group"><h4><i class="dot dot--${dot}"></i>${t}</h4><ol>${items.map(([s, ref]) => `<li><span class="ai__s" tabindex="0" data-ref="${ref}" data-full="${esc(s)}"><span class="ai__t"></span><span class="ref">${label[ref]}</span></span></li>`).join('')}</ol></div>`).join('');
      const sents = $$('.ai__s', text);
      if (typing) typing.kill();
      if (!type || !ANIM) { sents.forEach((s) => { $('.ai__t', s).innerHTML = s.dataset.full; }); return; }
      $$('.ref', text).forEach((r) => { r.style.opacity = 0; });
      const plain = sents.map((s) => { const tmp = document.createElement('div'); tmp.innerHTML = s.dataset.full; return tmp.textContent; });
      const total = plain.reduce((a, s) => a + s.length, 0);
      const o = { c: 0 };
      typing = gsap.to(o, { c: total, duration: total / 140, ease: 'none', onUpdate: () => {
        let left = Math.floor(o.c);
        sents.forEach((s, i) => {
          const t = $('.ai__t', s), n = plain[i].length;
          if (left >= n) { if (!s.dataset.done) { t.innerHTML = s.dataset.full; s.dataset.done = 1; gsap.to($('.ref', s), { opacity: 1, duration: .3 }); } }
          else if (left > 0) t.innerHTML = `${esc(plain[i].slice(0, left))}<i class="caret"></i>`;
          else t.textContent = '';
          left -= n;
        });
      } });
    }
    $('#aiText').addEventListener('pointerover', (e) => { const s = e.target.closest('.ai__s'); $$('.akpi').forEach((k) => k.classList.toggle('is-ref', !!s && k.dataset.ref === s.dataset.ref)); });
    $('#aiText').addEventListener('focusin', (e) => { const s = e.target.closest('.ai__s'); $$('.akpi').forEach((k) => k.classList.toggle('is-ref', !!s && k.dataset.ref === s.dataset.ref)); });
    $('#aiText').addEventListener('pointerleave', () => $$('.akpi').forEach((k) => k.classList.remove('is-ref')));
    function select(key, { radar = true, ai = true } = {}) {
      cur = key;
      $$('#radarPick button').forEach((b) => b.classList.toggle('is-on', b.dataset.r === key));
      if (radar) setRadar(key);
      if (ai) setAi(key);
    }
    $$('#radarPick button').forEach((b) => b.addEventListener('click', () => select(b.dataset.r)));
    $('#aiRun').addEventListener('click', () => { const ks = Object.keys(RADAR); select(ks[(ks.indexOf(cur) + 1) % ks.length]); });
    setRadar('sc', false);
    setAi('sc', false);
    $$('.bar__t1, .bar__t3, .bar__d').forEach((b) => gsap.set(b, { width: 0 }));
    return { reveal: () => setRadar(cur), typeAi: () => setAi(cur) };
  })();

  /* ==================================================================
     CICLO: simulador Acerta + Acompanha
     ================================================================== */
  const cycle = (() => {
    const cv = $('#cycleCanvas'), ctx = cv.getContext('2d'), range = $('#cyRange');
    const DOTS = makeDots(DESKTOP() ? 1600 : 1000, 'ciclo');
    const covByState = {};
    let W = 0, H = 0, DPR = 1;
    const V = { p: .3 };
    function resize() { DPR = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; draw(); }
    function draw() {
      if (!W) return;
      const k = Math.min(W * .86 / 613, H * .86 / 639), ox = W * (DESKTOP() ? .56 : .5) - 306 * k, oy = H * .48 - 320 * k;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
      STATES.forEach((s) => { covByState[s.id] = 0; });
      const cnt = {};
      DOTS.forEach((d) => { cnt[d.st] = (cnt[d.st] || 0) + 1; if (d.u < V.p) covByState[d.st]++; });
      ctx.setTransform(DPR * k, 0, 0, DPR * k, DPR * ox, DPR * oy);
      ctx.lineWidth = 1.2 / k; ctx.strokeStyle = '#fff';
      STATES.forEach((s) => {
        const c = covByState[s.id] / (cnt[s.id] || 1);
        ctx.globalAlpha = 1; ctx.fillStyle = MAPF; ctx.fill(s.p2d);
        ctx.globalAlpha = clamp((c - .1) * 1.1, 0, .85); ctx.fillStyle = NAVY; ctx.fill(s.p2d);
        ctx.globalAlpha = 1; ctx.stroke(s.p2d);
      });
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      DOTS.forEach((d) => {
        const on = d.u < V.p;
        ctx.globalAlpha = on ? 1 : .5; ctx.fillStyle = on ? GREEN : '#aab4c3';
        ctx.beginPath(); ctx.arc(ox + d.x * k, oy + d.y * k, on ? 2.1 : 1.4, 0, 6.2832); ctx.fill();
      });
    }
    const out = { stores: $('#cyStores'), err: $('#cyErr'), cuts: $('#cyCuts'), hours: $('#cyHours'), pct: $('#cyPct'), bar: $('#cyCutsBar') };
    function stats() {
      const p = V.p, n = Math.round(2300 * p);
      const err = 1.96 * Math.sqrt(.25 / n) * 100;
      const cuts = Math.round(135 * Math.pow(clamp((p - .06) / .6, 0, 1), .7));
      out.stores.textContent = nf(n);
      out.err.textContent = `± ${nf(err, 1)} p.p.`;
      out.cuts.textContent = `${cuts} de 135`;
      out.bar.style.width = `${cuts / 135 * 100}%`;
      out.hours.textContent = nf(n * 175);
      out.pct.textContent = `${Math.round(p * 100)}%`;
      range.style.setProperty('--p', `${(p * 100 - 10) / 70 * 100}%`);
    }
    range.addEventListener('input', () => {
      const to = +range.value / 100;
      if (ANIM) gsap.to(V, { p: to, duration: .5, ease: 'power3.out', overwrite: true, onUpdate: () => { draw(); stats(); } });
      else { V.p = to; draw(); stats(); }
    });
    addEventListener('resize', resize);
    resize(); stats();
    return {
      reveal: () => { if (!ANIM) return; const to = V.p; V.p = .02; gsap.to(V, { p: to, duration: 2, ease: 'power2.out', onUpdate: () => { draw(); stats(); } }); },
      resize,
    };
  })();

  /* ==================================================================
     RECORTE: categorias × estados
     ================================================================== */
  (() => {
    const RC = [['Pisos e Porcelanatos', .16], ['Revestimentos', .09], ['Argamassas', .11], ['Rejuntes', .04], ['Louças e Metais', .12], ['Tintas', .18], ['Cimento e Agregados', .2], ['Hidráulica', .1]];
    const MKT = { sp: 5200, mg: 2900, rj: 2100, pr: 1900, rs: 1800, sc: 1500, ba: 1300, go: 1100, pe: 820, ce: 760, df: 640, pa: 600, es: 560, mt: 540, ms: 420, ma: 410, pb: 330, rn: 300, am: 300, al: 250, pi: 240, se: 200, ro: 210, to: 170, ac: 70, ap: 60, rr: 55 };
    const REG = { Sul: ['pr', 'sc', 'rs'], Sudeste: ['sp', 'rj', 'mg', 'es'], 'Centro-Oeste': ['go', 'df', 'mt', 'ms'], Nordeste: ['ba', 'pe', 'ce', 'ma', 'pb', 'rn', 'al', 'pi', 'se'], Norte: ['pa', 'am', 'to', 'ro', 'ac', 'ap', 'rr'] };
    const selC = new Set([0, 2]), selS = new Set(['sp', 'pr', 'sc']);
    const catsEl = $('#rcCats'), map = $('#rcMap');
    catsEl.innerHTML = RC.map(([n], i) => `<button type="button" aria-pressed="${selC.has(i)}" data-c="${i}">${n}</button>`).join('');
    $('#rcRegions').innerHTML = Object.keys(REG).map((r) => `<button type="button" data-reg="${r}">${r}</button>`).join('') + '<button type="button" data-reg="*">Brasil inteiro</button><button type="button" data-reg="0">Limpar</button>';
    STATES.forEach((s) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', s.d); p.dataset.id = s.id; p.setAttribute('tabindex', '0'); p.setAttribute('role', 'checkbox');
      p.setAttribute('aria-label', s.name);
      const t = document.createElementNS(p.namespaceURI, 'title'); t.textContent = s.name; p.appendChild(t);
      map.appendChild(p);
    });
    const vals = { m: 0, l: 0, c: 0, s: 0 };
    const shown = { m: 0, l: 0, c: 0, s: 0 };
    function update(animate = true) {
      $$('button', catsEl).forEach((b) => b.setAttribute('aria-pressed', String(selC.has(+b.dataset.c))));
      $$('path', map).forEach((p) => { const on = selS.has(p.dataset.id); p.classList.toggle('on', on); p.setAttribute('aria-checked', String(on)); });
      const cw = [...selC].reduce((a, i) => a + RC[i][1], 0);
      vals.m = [...selS].reduce((a, s) => a + MKT[s], 0) * cw;
      vals.l = Math.round([...selS].reduce((a, s) => a + MKT[s] * .34, 0) * Math.min(.95, .35 + .09 * selC.size));
      vals.c = selC.size && selS.size ? Math.min(64, 4 + selC.size * 5 + Math.ceil(selS.size / 2)) : 0;
      vals.s = selS.size ? selC.size * 24 : 0;
      $('#rcNC').textContent = selC.size; $('#rcNS').textContent = selS.size;
      const catNames = [...selC].sort().map((i) => RC[i][0]);
      const ufs = [...selS].map((s) => s.toUpperCase()).sort();
      $('#rcList').textContent = selC.size && selS.size ? `${joinPt(catNames)} · ${ufs.length === 27 ? 'Brasil inteiro' : joinPt(ufs)}` : 'Escolha ao menos uma categoria e um estado.';
      const paint = () => {
        $('#rcMarket').textContent = moneyTxt(shown.m).replace(/ (bi|mi)$/, ' $1');
        $('#rcStores').textContent = nf(Math.round(shown.l));
        $('#rcComp').textContent = Math.round(shown.c);
        $('#rcSku').textContent = Math.round(shown.s);
      };
      if (animate && ANIM) gsap.to(shown, { ...vals, duration: .7, ease: 'expo.out', overwrite: true, onUpdate: paint });
      else { Object.assign(shown, vals); paint(); }
    }
    catsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.c; selC.has(i) ? selC.delete(i) : selC.add(i); if (ANIM) gsap.fromTo(b, { scale: .92 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); update(); });
    $('#rcRegions').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const r = b.dataset.reg;
      if (r === '0') selS.clear(); else if (r === '*') STATES.forEach((s) => selS.add(s.id)); else { const all = REG[r].every((s) => selS.has(s)); REG[r].forEach((s) => (all ? selS.delete(s) : selS.add(s))); }
      update();
    });
    const toggle = (p) => { if (!p) return; const id = p.dataset.id; selS.has(id) ? selS.delete(id) : selS.add(id); update(); };
    map.addEventListener('click', (e) => toggle(e.target.closest('path')));
    map.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e.target.closest('path')); } });
    $('#rcGo').addEventListener('click', () => { if (selC.size && selS.size) $('#fRecorte').value = $('#rcList').textContent; });
    update(false);
  })();

  /* ------------------------------------------------------------------
     Perguntas
     ------------------------------------------------------------------ */
  $$('#faq details').forEach((d) => {
    const sum = d.querySelector('summary'), body = d.querySelector('.faq__a');
    sum.addEventListener('click', (e) => {
      if (!ANIM) return;
      e.preventDefault();
      if (d.open) gsap.to(body, { height: 0, duration: .35, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'height' }); } });
      else { d.open = true; gsap.from(body, { height: 0, duration: .5, ease: 'expo.out', clearProps: 'height' }); }
    });
  });

  /* ------------------------------------------------------------------
     Formulário (nada é enviado)
     ------------------------------------------------------------------ */
  (() => {
    const form = $('#ctaForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const req = ['#fNome', '#fEmp', '#fMail'].map((s) => $(s));
      const bad = req.find((i) => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
      if (bad) { bad.focus(); if (ANIM) gsap.fromTo(bad, { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1, .3)' }); return; }
      const nome = $('#fNome').value.trim().split(' ')[0], emp = $('#fEmp').value.trim(), rec = $('#fRecorte').value.trim();
      $('#doneTitle').textContent = `Obrigado, ${nome}.`;
      $('#doneText').textContent = `Vamos preparar a demonstração da ${emp}${rec ? ` com o recorte ${rec}` : ''}. Entraremos em contato pelo e-mail informado.`;
      form.classList.add('is-done');
      if (ANIM) gsap.from('.form__done > *', { y: 20, opacity: 0, duration: .7, stagger: .08, ease: 'expo.out' });
    });
    $('[data-form-reset]').addEventListener('click', () => form.classList.remove('is-done'));
  })();

  /* ------------------------------------------------------------------
     Notas de design: só existem com o toggle ligado (tecla N)
     ------------------------------------------------------------------ */
  (() => {
    const toggle = $('#caseToggle');
    $$('[data-note]').forEach((el, i) => {
      const [title, body] = el.dataset.note.split('|');
      const cs = getComputedStyle(el);
      if (cs.position === 'static') el.style.position = 'relative';
      const pin = document.createElement('button');
      pin.type = 'button'; pin.className = 'note-pin';
      if (cs.overflow !== 'visible' || cs.overflowX !== 'visible') pin.classList.add('note-pin--in');
      pin.setAttribute('aria-label', `Nota de design ${i + 1}: ${title}`);
      pin.innerHTML = `${i + 1}<span class="note-pin__pop" role="tooltip"><b>${esc(title)}</b>${esc(body)}</span>`;
      el.appendChild(pin);
    });
    const set = (on) => {
      document.documentElement.classList.toggle('case-on', on);
      toggle.setAttribute('aria-pressed', String(on));
      if (on && ANIM) gsap.from('.note-pin', { scale: 0, duration: .5, ease: 'back.out(3)', stagger: .04, clearProps: 'transform' });
    };
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-pressed') !== 'true'));
    $('[data-case-off]').addEventListener('click', () => set(false));
    addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      set(toggle.getAttribute('aria-pressed') !== 'true');
    });
  })();

  /* ==================================================================
     MOTION
     ================================================================== */
  let lenis = null;
  $('[data-zoom-start]').addEventListener('click', (e) => { e.preventDefault(); if (lenis) lenis.scrollTo(zoom.start(), { duration: 2.2 }); else window.scrollTo({ top: zoom.start() }); });

  ScrollTrigger.create({ trigger: '#radar', start: 'top 70%', once: true, onEnter: () => radarAi.reveal() });
  ScrollTrigger.create({ trigger: '#ai', start: 'top 72%', once: true, onEnter: () => radarAi.typeAi() });
  ScrollTrigger.create({ trigger: '.cycle', start: 'top 70%', once: true, onEnter: () => cycle.reveal() });

  zoom.intro();
  if (!ANIM) { document.fonts?.ready.then(() => ScrollTrigger.refresh()); return; }

  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 || a.hasAttribute('data-zoom-start')) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : t, { offset: id === '#top' ? 0 : -20, duration: 1.6 });
  }));

  const nav = $('#nav');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 600) });

  /* ---------- Manifesto: as palavras acendem com a rolagem ---------- */
  const split = new SplitText('#manifesto', { type: 'words', wordsClass: 'word' });
  gsap.fromTo(split.words, { opacity: .13 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  /* ---------- Títulos de seção ---------- */
  $$('.section__head .h-l, .cta .h-l').forEach((hd) => {
    const s = new SplitText(hd, { type: 'lines', linesClass: 'sline', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 110, duration: 1.2, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: hd, start: 'top 85%' } });
  });
  $$('.section__head .lead').forEach((el) => gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  /* ---------- Blocos ---------- */
  const rise = (sel, trigger, extra = {}) => gsap.from(sel, { y: 60, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: trigger || sel, start: 'top 85%' }, ...extra });
  rise('.quiz > *', '.quiz');
  rise('.rcard', '.radar');
  rise('#radarPick', '#radarPick');
  rise('.ai', '.ai');
  rise('.cycle > *', '.cycle');
  rise('.tcard', '.trust', { stagger: .08 });
  rise('.recorte > *', '.recorte');
  rise('#faq details', '#faq', { y: 30, stagger: .05 });
  rise('.form', '.form');

  /* ---------- Produto: o app se levanta ---------- */
  gsap.fromTo('#app', { rotateX: 22, y: 90, scale: .93, transformPerspective: 1600 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '#app', start: 'top 100%', end: 'top 25%', scrub: 1 } });

  /* ---------- Privacidade: cada cartão demonstra o princípio ---------- */
  (() => {
    const glyph = '0123456789abcdef';
    const scr = (el, to) => { const from = el.textContent, o = { p: 0 }; gsap.to(o, { p: 1, duration: 1.2, ease: 'power2.inOut', onComplete: () => { el.textContent = to; }, onUpdate: () => { const n = Math.floor(o.p * to.length); el.textContent = to.slice(0, n) + Array.from({ length: Math.max(0, Math.max(from.length, to.length) * (1 - o.p) | 0) }, () => glyph[(Math.random() * 16) | 0]).join('').slice(0, Math.max(0, to.length - n)); } }); };
    ScrollTrigger.create({ trigger: '#trust', start: 'top 70%', once: true, onEnter: () => {
      $$('.tvis-anon span').forEach((s, i) => gsap.delayedCall(.3 + i * .25, () => scr(s, `loja · ${(hash(s.dataset.scr) % 0xffffff).toString(16).padStart(6, '0')}…`)));
      const bars = $$('.tvis-agg i'), big = $('.tvis-agg b');
      gsap.timeline({ delay: .5 }).from(big, { scaleY: 0, transformOrigin: 'bottom', duration: .8, ease: 'expo.out' }, .5).to(bars, { opacity: .25, y: 6, stagger: .05, duration: .4 }, .3);
      gsap.to('.tvis-own span:not(.is-me)', { filter: 'blur(3px)', duration: .8, stagger: .15, delay: .6 });
      gsap.from('.tvis-law svg', { y: -20, opacity: 0, duration: .9, ease: 'bounce.out', delay: .4 });
      gsap.timeline({ delay: .6 }).from('.out-spike, .out-dot', { opacity: 0, duration: .4 }).to('.out-spike, .out-dot', { opacity: 0, duration: .5, delay: .8 }).from('.out-line', { strokeDashoffset: 0, duration: .1 });
      gsap.to('.tvis-clean span.x', { height: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, marginTop: -6, duration: .6, stagger: .2, delay: 1, ease: 'power2.inOut' });
    } });
  })();

  /* ---------- CTA ---------- */
  gsap.from('.cta', { scale: .95, borderRadius: 120, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 35%', scrub: true } });

  document.fonts?.ready.then(() => { ScrollTrigger.refresh(); cycle.resize(); });
})();
