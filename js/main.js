/* ==========================================================================
   Acerta · Landing page
   Motion: GSAP + ScrollTrigger + SplitText + Flip, rolagem suave com Lenis.
   O zoom é um palco único em canvas: a câmera desce do país à loja e volta.
   Página conceitual: telas em estrutura (skeleton) e valores ilustrativos.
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
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => { let a = typeof seed === 'string' ? hash(seed) : seed; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

  const NAVY = '#183358', NAVY2 = '#2b4870', NAVY3 = '#5d7598', PALE = '#c2cdde', MAPF = '#eceef1';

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
     Valores ilustrativos: só definem larguras e tons, nunca aparecem como número
     ------------------------------------------------------------------ */
  const sk = (w, cls = '') => `<span class="sk${cls ? ` ${cls}` : ''}" style="--w:${typeof w === 'number' ? `${Math.round(w)}%` : w}"></span>`;
  const vals = (key, n = 4) => { const r = rng(key); return Array.from({ length: n }, () => 18 + r() * 74); };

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
    const ratio = $('#zoomRatio');
    const cam = (name, at, dur, ease = E) => tl.to(C, { x: () => kf(name).x, y: () => kf(name).y, k: () => kf(name).k, ax: () => kf(name).ax, ay: () => kf(name).ay, duration: dur, ease }, at);
    const capIn = (i, at) => tl.fromTo(caps[i], { autoAlpha: 0, y: ANIM ? 24 : 0 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' }, at);
    const capOut = (i, at) => tl.to(caps[i], { autoAlpha: 0, y: ANIM ? -24 : 0, duration: .3, ease: 'power2.in' }, at);
    const nfRows = $$('.nf__row:not(.nf__row--hd)'), hit = $('[data-line="hit"]'), rival = $('[data-line="rival"]');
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
    capIn(6, 8.6); capOut(6, 10.0);
    capIn(7, 10.1); capOut(7, 10.8);
    tl.to('#zoomScale', { autoAlpha: 0, duration: .3 }, 10.0)
      .to('#zoomCrumbs', { autoAlpha: 0, duration: .3 }, 10.0)
      .to(R, { litOn: 0, duration: .6 }, 10.6)
      .fromTo('#dashCard', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, 10.95);
    cam('dash', 10.85, .8, ANIM ? 'power3.inOut' : E);
    tl.from('#dashCard .kpi .sk--xl, #dashCard .dash__title .sk', { scaleX: 0, transformOrigin: 'left', duration: .6, stagger: .06, ease: 'power3.out' }, 11.1);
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
     TESTE: estimativa da fábrica ao lado do lugar do dado medido
     ================================================================== */
  (() => {
    const qs = $$('.q'), steps = $$('#quizSteps li'), range = $('#q1'), out = $('#q1Out'), dots = $('#q1Dots');
    const A = [null, null, null];
    dots.innerHTML = Array.from({ length: 100 }, () => '<i></i>').join('');
    const cells = $$('i', dots);
    const paint = () => { const v = +range.value; out.textContent = `${v}%`; range.style.setProperty('--p', `${v}%`); cells.forEach((c, i) => c.classList.toggle('on', i < v)); };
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

    // a estimativa aparece com valor; o dado medido aparece como estrutura, à espera
    const guess = (lbl, w, txt) => `<div class="rbar"><span>${lbl}</span><i><i data-w="${w}"></i></i><span>${txt}</span></div>`;
    const measured = () => `<div class="rbar rbar--real"><span>medido</span><i class="rbar__wait"><i></i></i>${sk('70%', 'sk--t sk--ink')}</div>`;
    function result() {
      const fx = ['menor preço', 'intermediária', 'maior preço'];
      $('#quizRes').innerHTML = `
        <div class="ritem"><div class="ritem__hd"><b>Cobertura de lojas</b><span>sua estimativa: ${A[0]}%</span></div>
          <div class="ritem__bars">${guess('estimativa', A[0], `${A[0]}%`)}${measured()}</div><p>O Acerta mede a cobertura e mostra em quais lojas o produto chega pelas mãos de concorrentes.</p></div>
        <div class="ritem"><div class="ritem__hd"><b>Faixa de preço do mercado</b><span>sua estimativa: ${fx[A[1]]}</span></div>
          <div class="ritem__bars">${guess('estimativa', [28, 58, 88][A[1]], fx[A[1]])}${measured()}</div><p>O Acerta compara, faixa por faixa, onde o mercado concentra o volume e onde a sua indústria concentra as vendas.</p></div>
        <div class="ritem"><div class="ritem__hd"><b>Ranking no produto</b><span>sua estimativa: ${A[2]}º</span></div>
          <div class="ritem__bars">${guess('estimativa', (6 - A[2]) / 5 * 100, `${A[2]}º`)}${measured()}</div><p>O Acerta mostra a posição e a distância para quem está logo à frente.</p></div>`;
      requestAnimationFrame(() => $$('#quizRes [data-w]').forEach((el, i) => {
        if (ANIM) gsap.to(el, { width: `${el.dataset.w}%`, duration: 1.1, ease: 'expo.out', delay: .4 + i * .06 });
        else el.style.width = `${el.dataset.w}%`;
      }));
    }
  })();

  /* ==================================================================
     PRODUTO: drill-down em estrutura (skeleton), navegação real
     ================================================================== */
  const explorer = (() => {
    const map = $('#exMap'), tip = $('#exTip'), table = $('#exTable'), kpisEl = $('#exKpis');
    const S = { level: 'br', st: null, cat: null, sort: 'dom' };
    const ns = 'http://www.w3.org/2000/svg';
    const SORTS = ['dom', 'opp', 'size', 'exp'];
    const INT = Object.fromEntries(STATES.map((s) => [s.id, rng(`int${s.id}`)()]));
    const shade = (t) => { const a = [214, 221, 232], b = [24, 51, 88]; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`; };
    const TOP = [...STATES].sort((a, b) => (WEIGHT[b.id] + INT[b.id] * 6) - (WEIGHT[a.id] + INT[a.id] * 6)).slice(0, 9).map((s) => s.id);
    STATES.forEach((s) => {
      const p = document.createElementNS(ns, 'path'); p.setAttribute('d', s.d); p.dataset.id = s.id;
      p.classList.add('in'); p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', s.name);
      map.appendChild(p);
    });
    const paths = $$('path', map);

    function colorMap() {
      paths.forEach((p) => {
        const id = p.dataset.id;
        p.classList.toggle('dim', S.level !== 'br' && id !== S.st);
        p.style.fill = S.level === 'br' ? shade(INT[id]) : id === S.st ? NAVY : '';
      });
      const vb = S.level === 'br' ? [0, 0, 613, 639] : (() => { const b = SBY[S.st].box, pad = Math.max(b.w, b.h) * .35; return [b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2]; })();
      if (ANIM) gsap.to(map, { attr: { viewBox: vb.join(' ') }, duration: 1, ease: 'expo.inOut' }); else map.setAttribute('viewBox', vb.join(' '));
    }
    map.addEventListener('pointermove', (e) => {
      const p = e.target.closest('path'); if (!p) { tip.style.opacity = 0; return; }
      const r = map.parentElement.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(SBY[p.dataset.id].name)}</b>clique para abrir o estado`;
      tip.style.left = `${e.clientX - r.left}px`; tip.style.top = `${e.clientY - r.top}px`; tip.style.opacity = 1;
    });
    map.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
    const pick = (p) => { if (p) setLevel('st', p.dataset.id); };
    map.addEventListener('click', (e) => pick(e.target.closest('path')));
    map.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e.target.closest('path')); } });

    const key = () => [S.level, S.st, S.cat].join('.');
    const KPI_L = ['Market size', 'Ranking', 'Share', 'Cobertura de lojas'];
    function renderKpis() {
      const v = vals(`k${key()}`, 8);
      kpisEl.innerHTML = KPI_L.map((l, i) => `<div class="kpi"><small>${l}</small>${sk(30 + v[i] * .5, 'sk--xl')}${sk(50 + v[i + 4] * .4, 'sk--t')}<i class="kpi__bar"><i style="--w:${Math.round(v[i + 4])}%"></i></i></div>`).join('');
      if (ANIM) {
        gsap.from($$('.sk--xl', kpisEl), { scaleX: 0, transformOrigin: 'left', duration: .9, stagger: .06, ease: 'expo.out' });
        gsap.from($$('.kpi__bar > i', kpisEl), { scaleX: 0, transformOrigin: 'left', duration: 1.1, stagger: .06, ease: 'expo.out', delay: .1 });
      }
    }

    const head = (a) => `<div class="trow trow--hd"><span>${a}</span><span>indicador</span>${sk('64%', 'sk--t')}${sk('64%', 'sk--t')}</div>`;
    function rowsFor() {
      if (S.level === 'br') return TOP.map((id) => ({ k: id, uf: id.toUpperCase(), v: vals(`r${id}`) }));
      const n = S.level === 'st' ? 5 : 4;
      return Array.from({ length: n }, (_, i) => ({ k: `${S.level}${i}`, uf: '', v: vals(`r${key()}${i}`) }));
    }
    let rowEls = {};
    function renderTable(animate = true) {
      const rows = rowsFor(), si = SORTS.indexOf(S.sort);
      const label = S.level === 'br' ? 'Estado' : S.level === 'st' ? 'Categoria' : 'Classificação';
      table.innerHTML = head(label) + rows.map((r) => `<button type="button" class="trow" data-k="${r.k}" aria-label="${r.uf ? esc(SBY[r.k].name) : `${label} ${r.k.slice(-1) * 1 + 1}`}">
        <span class="trow__name">${r.uf ? `<span class="trow__uf">${r.uf}</span>` : '<span class="sk sk--uf"></span>'}${sk(46 + r.v[1] * .45, 'sk--t')}</span>
        <span class="trow__meter"><i style="--w:${Math.round(r.v[si])}%"></i></span>${sk(50 + r.v[2] * .4, 'sk--t')}${sk(40 + r.v[3] * .5, 'sk--t')}</button>`).join('');
      rowEls = Object.fromEntries($$('button.trow', table).map((b) => [b.dataset.k, b]));
      sortRows(false);
      if (animate && ANIM) {
        gsap.from($$('button.trow', table), { y: 14, opacity: 0, duration: .55, stagger: .035, ease: 'expo.out' });
        gsap.from($$('.trow__meter > i', table), { scaleX: 0, transformOrigin: 'left', duration: 1, stagger: .04, ease: 'expo.out', delay: .1 });
      }
    }
    // a ordenação reorganiza as linhas pela barra do indicador escolhido (FLIP)
    function sortRows(animate = true) {
      const si = SORTS.indexOf(S.sort), rows = rowsFor();
      const state = animate && ANIM ? Flip.getState($$('button.trow', table)) : null;
      rows.sort((a, b) => b.v[si] - a.v[si]).forEach((r) => {
        const el = rowEls[r.k]; table.appendChild(el);
        const m = $('.trow__meter > i', el);
        if (state) gsap.to(m, { width: `${Math.round(r.v[si])}%`, duration: .8, ease: 'expo.out' }); else m.style.width = `${Math.round(r.v[si])}%`;
      });
      if (state) Flip.from(state, { duration: .7, ease: 'power3.inOut' });
    }
    table.addEventListener('click', (e) => {
      const b = e.target.closest('button.trow'); if (!b) return;
      if (S.level === 'br') setLevel('st', b.dataset.k);
      else if (S.level === 'st') setLevel('cat', S.st, b.dataset.k);
      else openDrawer(b.dataset.k);
    });

    function renderHead() {
      const stN = S.st && SBY[S.st].name;
      const parts = [['br', 'Brasil']];
      if (S.st) parts.push(['st', stN]);
      if (S.cat) parts.push(['cat', 'Categoria']);
      $('#exCrumbs').innerHTML = parts.map(([k, n], i) => (i < parts.length - 1 ? `<button type="button" data-up="${k}">${esc(n)}</button><span class="sep">/</span>` : `<span>${esc(n)}</span>`)).join('');
      $('#exTitle').textContent = S.level === 'br' ? 'Visão nacional' : S.level === 'st' ? stN : 'Categoria';
      const x = '<svg><use href="#i-x"/></svg>';
      $('#exChips').innerHTML = sk('92px', 'sk--pill') + sk('116px', 'sk--pill') + sk('104px', 'sk--pill') + (S.st ? `<button type="button" class="chip chip--on" data-up="br">${esc(stN)} ${x}</button>` : '') + (S.cat ? `<button type="button" class="chip chip--on" data-up="st">Categoria ${x}</button>` : '');
      $('#exHint').textContent = S.level === 'br' ? 'clique em um estado no mapa ou na lista para descer um nível' : S.level === 'st' ? 'escolha uma categoria para ver as classificações' : 'abra uma classificação para ver o produto base';
      $('#exSort').style.display = '';
      if (ANIM) gsap.from('#exTitle', { yPercent: 40, opacity: 0, duration: .7, ease: 'expo.out' });
    }
    document.addEventListener('click', (e) => { const u = e.target.closest('[data-up]'); if (!u || !u.closest('#app')) return; if (u.dataset.up === 'br') setLevel('br'); else if (u.dataset.up === 'st') setLevel('st', S.st); });
    $$('#exSort button').forEach((b) => b.addEventListener('click', () => {
      $$('#exSort button').forEach((x) => x.classList.toggle('is-on', x === b));
      S.sort = b.dataset.sort; sortRows(true);
    }));

    function setLevel(level, st = null, cat = null) {
      Object.assign(S, { level, st: level === 'br' ? null : st, cat: level === 'cat' ? cat : null });
      renderHead(); renderKpis(); renderTable(); colorMap();
    }

    const drawer = $('#drawer');
    const dcell = (l, v, bar = true) => `<div class="dcell"><small>${l}</small>${sk(36 + v * .5, 'sk--xl')}${bar ? `<i class="kpi__bar"><i style="--w:${Math.round(v)}%"></i></i>` : ''}${sk(50 + v * .3, 'sk--t')}</div>`;
    function openDrawer(cid) {
      const v = vals(`d${key()}${cid}`, 12);
      $('#drCrumbs').innerHTML = 'Categoria › Classificação › <b>Produto base</b>';
      $('#drTitle').textContent = 'Produto base';
      $('#drMeta').innerHTML = sk('80px', 'sk--t') + sk('140px', 'sk--t') + sk('96px', 'sk--t');
      $('#drBody').innerHTML = `
        <div class="dcard"><div class="dcard__hd">Mercado</div><div class="dgrid">${dcell('Market size do produto', v[0], false)}${dcell('Share da indústria', v[1])}${dcell('Ranking no produto', v[2], false)}</div></div>
        <div class="dcard"><div class="dcard__hd">Distribuição</div><div class="dgrid dgrid--4">${dcell('Lojas atendidas', v[3], false)}${dcell('Cobertura de lojas', v[4])}${dcell('Canal de vendas', v[5])}${dcell('SKUs da indústria', v[6], false)}</div>
          <div class="skus">${[0, 1, 2].map((i) => `<div class="sku"><i></i>${sk(50 + v[7 + i] * .4, 'sk--t')}${sk('92px', 'sk--t')}</div>`).join('')}</div></div>
        <div class="dcard"><div class="dcard__hd">Faixas de preço</div>
          <div class="faixas"><div class="frow frow--hd"><span>Faixa</span><span>Mercado vs. indústria</span></div>
          ${['Menor preço', 'Intermediária', 'Maior preço'].map((n, i) => `<div class="frow"><span>${n}</span><span class="frow__bars"><span class="frow__bar"><span>mercado</span><i><i style="--w:${Math.round(v[i + 8] * .8)}%"></i></i></span><span class="frow__bar frow__bar--ind"><span>indústria</span><i><i style="--w:${Math.round(v[(i + 9) % 12] * .8)}%"></i></i></span></span></div>`).join('')}</div></div>`;
      drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false');
      if (ANIM) {
        gsap.from($$('.dcard', drawer), { y: 40, opacity: 0, duration: .8, stagger: .08, ease: 'expo.out', delay: .15 });
        gsap.from($$('.kpi__bar > i, .frow__bar i > i, .dcell .sk--xl', drawer), { scaleX: 0, transformOrigin: 'left', duration: 1, stagger: .03, ease: 'expo.out', delay: .4 });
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
     RADAR + IA (o mesmo recorte comanda os dois; marcas sem nome)
     ================================================================== */
  const BRANDS = ['b0', 'me', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'];
  const RADAR = Object.fromEntries(['a', 'b', 'c'].map((k) => {
    const r = rng(`radar${k}`);
    return [k, { label: `Recorte ${k.toUpperCase()}`, rows: BRANDS.map((id) => { const t1 = 4 + r() * 30; return [id, t1, Math.min(58, t1 + 8 + r() * 26), 30 + r() * 56]; }).sort((a, b) => b[1] - a[1]) }];
  }));
  const radarAi = (() => {
    const pos = $('#radarPos'), ch = $('#radarCh');
    const rowsP = {}, rowsC = {};
    BRANDS.forEach((n) => {
      const me = n === 'me' ? ' is-me' : '', w = 44 + (hash(n) % 40);
      const name = me ? '<span class="bar__name">sua marca</span>' : `<span class="bar__name">${sk(`${w}%`, 'sk--t')}</span>`;
      const a = document.createElement('div'); a.className = `bar${me}`; a.dataset.b = n;
      a.innerHTML = `${name}<span class="bar__track"><i class="bar__t3"></i><i class="bar__t1"></i></span><span class="bar__vals">${sk('70%', me ? 'sk--t sk--ink' : 'sk--t')}</span>`;
      pos.appendChild(a); rowsP[n] = a;
      const c = document.createElement('div'); c.className = `bar bar--ch${me}`; c.dataset.b = n;
      c.innerHTML = `${name}<span class="bar__track"><span class="bar__d"></span><span class="bar__i"></span></span>`;
      ch.appendChild(c); rowsC[n] = c;
    });
    let cur = 'a', typing = null;
    function setRadar(key, animate = true) {
      const d = RADAR[key];
      const sP = Flip.getState($$('.bar', pos)), sC = Flip.getState($$('.bar', ch));
      d.rows.forEach(([n]) => { pos.appendChild(rowsP[n]); });
      [...d.rows].sort((a, b) => b[3] - a[3]).forEach(([n]) => { ch.appendChild(rowsC[n]); });
      const dur = animate && ANIM ? .9 : 0;
      d.rows.forEach(([n, t1, t3, dir]) => {
        gsap.to($('.bar__t1', rowsP[n]), { width: `${t1 / 60 * 100}%`, duration: dur, ease: 'expo.out' });
        gsap.to($('.bar__t3', rowsP[n]), { width: `${t3 / 60 * 100}%`, duration: dur, ease: 'expo.out' });
        gsap.to($('.bar__d', rowsC[n]), { width: `${dir}%`, duration: dur, ease: 'expo.out' });
      });
      if (dur) { Flip.from(sP, { duration: .8, ease: 'power3.inOut' }); Flip.from(sC, { duration: .8, ease: 'power3.inOut' }); }
    }
    // IA: frases em estrutura, que se escrevem linha a linha e apontam para o indicador
    const GROUPS = [['Pontos de atenção', 'amber', 2], ['Avanços', 'green', 2], ['Ações sugeridas', 'gray', 3]];
    function setAi(key, type = true) {
      const r = rng(`ai${key}`);
      $('#aiScope').textContent = RADAR[key].label;
      $('#aiKpis').innerHTML = [1, 2, 3, 4].map((i) => `<div class="akpi" data-ref="${i}"><small>indicador ${i}</small>${sk(40 + r() * 40, 'sk--xl')}${sk(50 + r() * 40, 'sk--t')}</div>`).join('');
      $('#aiText').innerHTML = GROUPS.map(([t, dot, n]) => `<div class="ai__group"><h4><i class="dot dot--${dot}"></i>${t}</h4><ol>${Array.from({ length: n }, () => {
        const ref = 1 + Math.floor(r() * 4), lines = r() < .55 ? 2 : 1;
        return `<li><span class="ai__s" tabindex="0" data-ref="${ref}">${Array.from({ length: lines }, (_, j) => `<span class="ai__l">${sk(j === lines - 1 ? 38 + r() * 40 : 92 + r() * 8)}</span>`).join('')}<span class="ref">indicador ${ref}</span></span></li>`;
      }).join('')}</ol></div>`).join('');
      if (typing) typing.kill();
      if (!type || !ANIM) return;
      const lines = $$('#aiText .ai__l .sk'), refs = $$('#aiText .ref');
      typing = gsap.timeline()
        .set(refs, { opacity: 0 })
        .from(lines, { scaleX: 0, transformOrigin: 'left', duration: .55, ease: 'power1.inOut', stagger: .22 })
        .to(refs, { opacity: 1, duration: .3, stagger: .2 }, .5);
    }
    const hl = (s) => $$('.akpi').forEach((k) => k.classList.toggle('is-ref', !!s && k.dataset.ref === s.dataset.ref));
    $('#aiText').addEventListener('pointerover', (e) => hl(e.target.closest('.ai__s')));
    $('#aiText').addEventListener('focusin', (e) => hl(e.target.closest('.ai__s')));
    $('#aiText').addEventListener('pointerleave', () => hl(null));
    function select(key, { radar = true, ai = true } = {}) {
      cur = key;
      $$('#radarPick button').forEach((b) => b.classList.toggle('is-on', b.dataset.r === key));
      if (radar) setRadar(key);
      if (ai) setAi(key);
    }
    $$('#radarPick button').forEach((b) => b.addEventListener('click', () => select(b.dataset.r)));
    $('#aiRun').addEventListener('click', () => { const ks = Object.keys(RADAR); select(ks[(ks.indexOf(cur) + 1) % ks.length]); });
    setRadar('a', false);
    setAi('a', false);
    $$('.bar__t1, .bar__t3, .bar__d').forEach((b) => gsap.set(b, { width: 0 }));
    return { reveal: () => setRadar(cur), typeAi: () => setAi(cur) };
  })();

  /* ==================================================================
     AMOSTRA: quanto mais lojas lidas, mais nítido o mapa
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
        ctx.globalAlpha = on ? 1 : .5; ctx.fillStyle = on ? NAVY2 : '#aab4c3';
        ctx.beginPath(); ctx.arc(ox + d.x * k, oy + d.y * k, on ? 2.1 : 1.4, 0, 6.2832); ctx.fill();
      });
    }
    const out = { stores: $('#cyStores'), err: $('#cyErr'), cuts: $('#cyCuts') };
    function stats() {
      const p = V.p, t = clamp((p - .1) / .7, 0, 1);
      out.stores.style.width = `${8 + t * 92}%`;
      out.err.style.width = `${Math.round(100 * (1 - 1 / Math.sqrt(1 + t * 15)) / (1 - 1 / 4))}%`;
      out.cuts.style.width = `${Math.round(100 * Math.pow(clamp((p - .06) / .6, 0, 1), .7))}%`;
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
      $('#doneText').textContent = `Vamos preparar a demonstração da ${emp}${rec ? `, com foco em ${rec.replace(/[.\s]+$/, '')}` : ''}. Entraremos em contato pelo e-mail informado.`;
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
  rise('#faq details', '#faq', { y: 30, stagger: .05 });
  rise('.form', '.form');

  /* ---------- Produto: o app se levanta ---------- */
  gsap.fromTo('#app', { rotateX: 22, y: 90, scale: .93, transformPerspective: 1600 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '#app', start: 'top 100%', end: 'top 25%', scrub: 1 } });

  /* ---------- Privacidade: cada cartão demonstra o princípio ---------- */
  (() => {
    const glyph = '0123456789abcdef';
    const scr = (el, to) => { const from = el.textContent, o = { p: 0 }; gsap.to(o, { p: 1, duration: 1.2, ease: 'power2.inOut', onComplete: () => { el.textContent = to; }, onUpdate: () => { const n = Math.floor(o.p * to.length); el.textContent = to.slice(0, n) + Array.from({ length: Math.max(0, Math.max(from.length, to.length) * (1 - o.p) | 0) }, () => glyph[(Math.random() * 16) | 0]).join('').slice(0, Math.max(0, to.length - n)); } }); };
    ScrollTrigger.create({ trigger: '#trust', start: 'top 70%', once: true, onEnter: () => {
      $$('.tvis-anon span').forEach((s, i) => gsap.delayedCall(.3 + i * .25, () => scr(s, `${(hash(s.dataset.scr) % 0xffffffff).toString(16).padStart(8, '0')}…`)));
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
