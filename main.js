/* Khairi Safwan · personal site · v3.2 Apple mega dropdown + hero pass physics */
(function () {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ── Nav: active link on scroll + mobile menu & dropdown toggles ── */
const sections = $$("main section[id]");
let ticking = false;
function onScroll() {
  const y = window.scrollY + 140;
  let cur = "";
  for (const s of sections) if (y >= s.offsetTop) cur = s.id;
  $$("nav.utama a[href^='#']").forEach((a) => {
    const href = a.getAttribute("href");
    if (href.startsWith("#")) {
      a.classList.toggle("active", href === "#" + cur);
    }
  });
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } });

const navBtn = $("#navBtn"), nav = $("#nav");
if (navBtn && nav) {
  navBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navBtn.setAttribute("aria-expanded", String(open));
  });
  $$("nav.utama a").forEach((a) => {
    a.addEventListener("click", (e) => {
      // If it's a dropdown toggle on mobile
      const parent = a.closest(".has-dropdown");
      if (parent && window.innerWidth <= 820) {
        e.preventDefault();
        parent.classList.toggle("open");
        return;
      }
      nav.classList.remove("open");
      navBtn.setAttribute("aria-expanded", "false");
    });
  });
}

/* ── Hero pass: gold strap on a Verlet rope. Drag the card, let go, it swings back.
   Canvas 2D + ~100 lines of physics, no libraries (technique studied from a motion-site teardown).
   Layers: canvas (rope) sits under the text; the card is a normal DOM element moved by transform,
   so text stays selectable, translated by the BM toggle and readable by screen readers. ── */
(function pass() {
  const canvas = $("#hero-canvas"), wrap = $(".pass-wrap"), card = $(".hero-img"), hint = $(".pass-hint");
  if (!canvas || !wrap || !card) return;
  const hero = canvas.parentElement, ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = 14, GRAV = 2200, STEP = 1 / 120, DAMP = 0.9935, ITER = 24;
  let W = 0, H = 0, dpr = 1, ax = 0, ay = 0, L = 96, rx = 0, ry = 0, seg = 0;
  let pts = [], angle = 0, angV = 0, dragging = false, ptr = -1, gx = 0, gy = 0, tvx = 0, tvy = 0;
  let visible = true, last = 0, acc = 0, calm = 0, raf = 0, nudged = false;

  function measure() {
    const hr = hero.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hr.width; H = hr.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    L = parseFloat(getComputedStyle(wrap).paddingTop) || 96;
    ax = wr.left - hr.left + wr.width / 2; ay = wr.top - hr.top;   // strap anchor (top of the wrap)
    rx = ax; ry = ay + L;                                           // where the card's top-centre rests
    seg = L / (N - 1);
    pts = Array.from({ length: N }, (_, i) => ({ x: ax, y: ay + seg * i, px: ax, py: ay + seg * i }));
    angle = angV = 0;
    if (!reduce && !nudged) { nudged = true; for (let i = 4; i < N; i++) pts[i].px -= 1.6 * (i / N); }   // one gentle swing-in
    render(); wake();
  }

  function step(dt) {
    for (let i = 1; i < N; i++) {
      if (dragging && i === N - 1) continue;
      const p = pts[i], vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + GRAV * dt * dt;
    }
    for (let k = 0; k < ITER; k++) {
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, s = (d - seg) / d;
        const wa = i === 0 ? 0 : 1, wb = dragging && i + 1 === N - 1 ? 0 : 1, w = wa + wb;
        if (!w) continue;
        a.x += dx * s * (wa / w); a.y += dy * s * (wa / w);
        b.x -= dx * s * (wb / w); b.y -= dy * s * (wb / w);
      }
    }
    const e = pts[N - 1], q = pts[N - 5];                       // angle from the last 4 segments: smoother than one
    const target = Math.max(-1, Math.min(1, Math.atan2(-(e.x - q.x), e.y - q.y)));
    angV += ((target - angle) * 140 - angV * 18) * dt; angle += angV * dt;   // card lags the strap a little
  }

  function stroke(path, style, width, dash, ox, oy) {
    ctx.save(); ctx.translate(ox || 0, oy || 0); ctx.beginPath(); path(); ctx.strokeStyle = style; ctx.lineWidth = width;
    ctx.setLineDash(dash || []); ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
  }
  function render() {
    ctx.clearRect(0, 0, W, H);
    const path = () => {
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < N - 1; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
      ctx.lineTo(pts[N - 1].x, pts[N - 1].y);
    };
    stroke(path, "rgba(0,0,0,.35)", 14, null, 3, 4);        // drop shadow
    stroke(path, "#E3A75B", 12);                             // strap
    stroke(path, "rgba(29,27,24,.55)", 1.4, [7, 6]);         // stitching
    const e = pts[N - 1];
    card.style.transform = `translate3d(${(e.x - rx).toFixed(2)}px,${(e.y - ry).toFixed(2)}px,0) rotate(${angle.toFixed(4)}rad)`;
  }

  function frame(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t; acc += dt;
    if (dragging) { tvx *= 0.85; tvy *= 0.85; }
    while (acc >= STEP) { step(STEP); acc -= STEP; }
    render();
    const e = pts[N - 1], m = Math.abs(e.x - e.px) + Math.abs(e.y - e.py);
    calm = !dragging && m < 0.05 && Math.abs(angV) < 0.05 ? calm + 1 : 0;
    if (calm > 45) { last = 0; return; }                      // asleep until the next touch
    raf = requestAnimationFrame(frame);
  }
  function wake() { calm = 0; last = 0; if (!reduce && !raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }

  function toHero(e) { const r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function down(e) {
    if (e.button > 0) return;
    const p = toHero(e), t = pts[N - 1];
    dragging = true; ptr = e.pointerId; gx = p.x - t.x; gy = p.y - t.y; tvx = tvy = 0;
    try { card.setPointerCapture(ptr); } catch (_) {}
    if (e.pointerType === "mouse") e.preventDefault();
    card.classList.add("is-grab"); if (hint) hint.classList.add("gone"); wake();
  }
  function move(e) {
    if (!dragging || e.pointerId !== ptr) return;
    const p = toHero(e), t = pts[N - 1];
    let x = p.x - gx - ax, y = p.y - gy - ay;
    y = Math.max(y, L * 0.1);
    const d = Math.hypot(x, y), max = L * 0.985;
    if (d > max) { x *= max / d; y *= max / d; }
    tvx = (ax + x - t.x) * 0.4; tvy = (ay + y - t.y) * 0.4;
    t.x = ax + x; t.y = ay + y; t.px = t.x; t.py = t.y; wake();
  }
  function up(e) {
    if (!dragging || (e && e.pointerId !== ptr)) return;
    dragging = false; ptr = -1; card.classList.remove("is-grab");
    const t = pts[N - 1], c = (v) => Math.max(-6, Math.min(6, v));
    t.px = t.x - c(tvx); t.py = t.y - c(tvy); wake();           // keep the throw
  }

  function remeasure() {
    const hr = hero.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    if (Math.abs(hr.width - W) > 1 || Math.abs(hr.height - H) > 1 || Math.abs(wr.left - hr.left + wr.width / 2 - ax) > 1 || Math.abs(wr.top - hr.top - ay) > 1) measure();
  }
  measure();
  if (reduce) { if (hint) hint.hidden = true; return; }       // static strap + card, no interaction
  card.addEventListener("pointerdown", down);
  card.addEventListener("pointermove", move);
  card.addEventListener("pointerup", up);
  card.addEventListener("pointercancel", up);
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }).observe(hero);
  document.addEventListener("visibilitychange", wake);
  if (window.ResizeObserver) new ResizeObserver(remeasure).observe(hero); else window.addEventListener("resize", remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
})();

/* ── Language toggle: every [data-bm] holds the BM text; EN is captured from the HTML ── */
let lang = "EN";
$$("[data-bm]").forEach((el) => { el.dataset.en = el.innerHTML; });
$$("[data-ph-bm]").forEach((el) => { el.dataset.phEn = el.placeholder; });

function applyLang(next) {
  lang = next;
  $$("[data-bm]").forEach((el) => { el.innerHTML = next === "BM" ? el.getAttribute("data-bm") : el.dataset.en; });
  $$("[data-ph-bm]").forEach((el) => { el.placeholder = next === "BM" ? el.dataset.phBm : el.dataset.phEn; });
  const t = $("#langToggle");
  if (t) {
    t.textContent = next === "EN" ? "BM" : "EN";
    t.setAttribute("aria-label", next === "EN" ? "Tukar ke Bahasa Melayu" : "Switch to English");
  }
  document.documentElement.lang = next === "EN" ? "en" : "ms";
  $$(".copy").forEach((b) => { b.textContent = next === "EN" ? "Copy" : "Salin"; });
}
const langToggle = $("#langToggle");
if (langToggle) {
  langToggle.addEventListener("click", () => applyLang(lang === "EN" ? "BM" : "EN"));
}

/* ── Copy buttons on prompt templates ── */
$$(".tpl-body, .tc-body, .idea-body").forEach((box) => {
  const pre = $("pre", box);
  if (!pre) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "copy"; b.textContent = "Copy";
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(pre.innerText); b.textContent = lang === "EN" ? "Copied ✓" : "Disalin ✓"; }
    catch (e) { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = lang === "EN" ? "Press ⌘C" : "Tekan ⌘C"; }
    setTimeout(() => { b.textContent = lang === "EN" ? "Copy" : "Salin"; }, 1800);
  });
  box.appendChild(b);
});

/* ── \"Notify me\" preselects the Session topic ── */
$$("[data-topic]").forEach((a) => a.addEventListener("click", () => { const s = $("#topic"); if (s) s.value = a.dataset.topic; }));

/* ── Mailto form ── */
const form = $("#contactForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = fd.get("name") || "", email = fd.get("email") || "", topic = fd.get("topic") || "", message = fd.get("message") || "";
    const subject = encodeURIComponent(`Website enquiry — ${topic} (${name})`);
    const body = encodeURIComponent(`From: ${name} <${email}>\nTopic: ${topic}\n\n---\n${message}\n\n---\nSent via Khairi's website`);
    window.location.href = `mailto:drkhairisafwan@gmail.com?subject=${subject}&body=${body}`;
  });
}

/* ── Session completion tracking (localStorage) ── */
const STORAGE_KEY = "drkaidb_sessions_v1";
function loadSessions() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch { return {}; }
}
function saveSessions(map) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}
function markSession(id, done) {
  const map = loadSessions();
  map[id] = done;
  saveSessions(map);
  const btn = document.querySelector(`.card .card-actions .btn.applied[data-session="${id}"]`);
  if (btn) {
    btn.classList.toggle("applied", true);
    btn.classList.toggle("done", done);
    btn.textContent = done ? (lang === "EN" ? "Done ✓" : "Selesai ✓") : (lang === "EN" ? "Mark applied" : "Tandakan");
    btn.setAttribute("aria-pressed", String(done));
  }
}
function initSessionButtons() {
  const map = loadSessions();
  $$("article.card[data-session]").forEach((card) => {
    const id = card.dataset.session;
    if (!id) return;
    const actions = card.querySelector(".card-actions");
    if (!actions) return;
    /* find the existing "Mark applied" button */
    let btn = actions.querySelector(".btn.applied");
    if (!btn) return;
    btn.dataset.session = id;
    const done = map[id] === true;
    btn.classList.toggle("applied", true);
    btn.classList.toggle("done", done);
    btn.textContent = done ? (lang === "EN" ? "Done ✓" : "Selesai ✓") : (lang === "EN" ? "Mark applied" : "Tandakan");
    btn.setAttribute("aria-pressed", String(done));
    btn.addEventListener("click", () => {
      const next = !map[id];
      markSession(id, next);
    });
  });
}

/* ── Site search (client-side) ── */
(function initSearch() {
  const input = $("#siteSearch");
  const hint = $("#searchHint");
  if (!input) return;

  // Build search index from page content (templates, ideas, capabilities, steps, resources, FAQ)
  const index = [];
  $$(".template-card, .idea, .capability, .step, .resource, .faq-item, .micro-card").forEach((el) => {
    const text = el.textContent.trim().toLowerCase();
    if (text.length > 10) {
      index.push({ el, text });
    }
  });

  let debounceTimer;
  input.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const q = input.value.trim().toLowerCase();
      let visible = 0;
      index.forEach(({ el, text }) => {
        const match = !q || text.includes(q);
        el.style.display = match ? "" : "none";
        if (match) visible++;
      });
      if (hint) {
        hint.textContent = q
          ? (lang === "EN" ? `${visible} result${visible !== 1 ? "s" : ""}` : `${visible} hasil`)
          : (lang === "EN" ? "Type to filter templates, ideas, guides" : "Ketik untuk menapis templat, idea, panduan");
      }
    }, 120);
  });

  // Update hint on language change
  const origApply = applyLang;
  applyLang = function(next) {
    origApply(next);
    if (input && !input.value) {
      hint.textContent = next === "EN" ? "Type to filter templates, ideas, guides" : "Ketik untuk menapis templat, idea, panduan";
    }
  };
})();

/* ── FAQ accordion ── */
(function initFAQ() {
  $$(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      if (panel) {
        panel.classList.toggle("open", !expanded);
      }
    });
  });
})();

/* ── Reading progress bar ── */
(function initReadProgress() {
  const bar = $("#read-progress");
  if (!bar) return;
  let ticking = false;
  function onScrollProgress() {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = window.scrollY;
    bar.style.width = docH > 0 ? `${(scrolled / docH) * 100}%` : "0%";
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScrollProgress); ticking = true; } });
  onScrollProgress(); // initial
})();

/* ── Back to top button ── */
const backBtn = $(".back-to-top");
if (backBtn) {
  const THRESHOLD = 300;
  let ticking = false;
  function onScrollBack() {
    const y = window.scrollY;
    backBtn.hidden = y < THRESHOLD;
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScrollBack); ticking = true; } });
  backBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ── Update copy button text on language change ── */
const origApplyLang = applyLang;
applyLang = function(next) {
  origApplyLang(next);
  /* update session buttons text */
  $$(".card-actions .btn[data-session]").forEach((btn) => {
    const done = btn.classList.contains("done");
    btn.textContent = done ? (next === "EN" ? "Done ✓" : "Selesai ✓") : (next === "EN" ? "Mark applied" : "Tandakan");
  });
};

/* ── Micro-interactions lab (02d) ── */
function initMicroInteractions() {
  // 1. Toggle squash
  document.querySelectorAll('.sq-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-checked') === 'true';
      btn.setAttribute('aria-checked', String(!on));
      btn.classList.remove('squash');
      // restart animation
      void btn.offsetWidth;
      btn.classList.add('squash');
      setTimeout(() => btn.classList.remove('squash'), 180);
    });
  });

  // 2. Hold to confirm
  document.querySelectorAll('.hold-btn').forEach(btn => {
    const fill = btn.querySelector('.hold-fill');
    const text = btn.querySelector('.hold-text');
    let prog = 0, raf = null, holding = false, done = false;
    const label = () => (lang === 'EN' ? 'Hold to confirm' : 'Tahan untuk sahkan');
    const doneLabel = () => (lang === 'EN' ? 'Confirmed ✓' : 'Disahkan ✓');
    function setProg(p){ prog = Math.max(0, Math.min(100, p)); fill.style.width = prog + '%'; }
    function tick(){
      if (!holding || done) return;
      setProg(prog + 2.4); // ~0.7s
      if (prog >= 100){ done = true; holding = false; btn.classList.add('done'); text.textContent = doneLabel(); return; }
      raf = requestAnimationFrame(tick);
    }
    function start(e){ if (done) { done=false; btn.classList.remove('done'); setProg(0); text.textContent = label(); } holding = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function end(){ holding = false; cancelAnimationFrame(raf); if (!done && prog > 0){ const decay = () => { if (holding || done) return; setProg(prog - 4); if (prog > 0) requestAnimationFrame(decay); }; requestAnimationFrame(decay); } }
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('keydown', (e)=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); start(e);} });
    btn.addEventListener('keyup', (e)=>{ if(e.key===' '||e.key==='Enter'){ end(); } });
  });

  // 3. Magnetic button
  document.querySelectorAll('.mag-btn').forEach(btn => {
    const strength = 18;
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width/2);
      const y = e.clientY - (r.top + r.height/2);
      btn.style.transform = `translate(${x/strength*4}px, ${y/strength*4}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = 'translate(0,0)'; });
  });

  // 4. Tab pill glide
  document.querySelectorAll('.pill-tabs').forEach(group => {
    const tabs = Array.from(group.querySelectorAll('.pill-tab'));
    const ind = group.querySelector('.pill-indicator');
    function moveTo(tab){
      const gr = group.getBoundingClientRect();
      const tr = tab.getBoundingClientRect();
      ind.style.width = tr.width + 'px';
      ind.style.transform = `translateX(${tr.left - gr.left - 4}px)`;
    }
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('is-active'); tab.setAttribute('aria-selected','true');
        moveTo(tab);
      });
    });
    // init position
    const active = group.querySelector('.pill-tab.is-active') || tabs[0];
    if (active) requestAnimationFrame(() => moveTo(active));
    window.addEventListener('resize', () => { const a = group.querySelector('.pill-tab.is-active') || tabs[0]; if(a) moveTo(a); });
  });

  // 5. Skeleton handoff
  function runSkeleton(){
    const card = document.getElementById('skelDemo');
    if (!card) return;
    card.innerHTML = '<div class="skel skel-line" style="width:60%"></div><div class="skel skel-line"></div><div class="skel skel-line" style="width:80%"></div>';
    setTimeout(() => {
      card.innerHTML = `<div class="skel-real"><h5>${lang==='EN'?'Your report is ready':'Laporan anda sedia'}</h5><p>${lang==='EN'?'3 new updates were summarised for you.':'3 kemas kini baharu telah diringkaskan untuk anda.'}</p></div>`;
    }, 1400);
  }
  runSkeleton();
  document.querySelectorAll('.skel-replay').forEach(btn => btn.addEventListener('click', runSkeleton));

  // 6. Button to progress
  document.querySelectorAll('.prog-btn').forEach(btn => {
    const fill = btn.querySelector('.prog-fill');
    const text = btn.querySelector('.prog-text');
    let busy = false;
    btn.addEventListener('click', () => {
      if (busy) return; busy = true;
      btn.classList.remove('done'); btn.classList.add('loading');
      text.textContent = (lang === 'EN' ? 'Sending…' : 'Menghantar…');
      let p = 0;
      const t = setInterval(() => {
        p += Math.random() * 18 + 8;
        if (p >= 100) { p = 100; clearInterval(t);
          fill.style.width = '100%';
          btn.classList.remove('loading'); btn.classList.add('done');
          text.textContent = (lang === 'EN' ? 'Sent ✓' : 'Dihantar ✓');
          setTimeout(() => { fill.style.width='0%'; btn.classList.remove('done'); text.textContent = (lang === 'EN' ? 'Send' : 'Hantar'); busy=false; }, 1600);
        } else { fill.style.width = p + '%'; }
      }, 180);
    });
  });

  // 7. Origin-aware menu
  document.querySelectorAll('.origin-wrap').forEach(wrap => {
    const trigger = wrap.querySelector('.origin-trigger');
    const menu = wrap.querySelector('.origin-menu');
    if (!trigger || !menu) return;
    function close(){ menu.classList.remove('open'); trigger.setAttribute('aria-expanded','false'); menu.setAttribute('aria-hidden','true'); }
    trigger.addEventListener('pointerdown', (e) => {
      const r = trigger.getBoundingClientRect();
      const x = e.clientX - r.left; const y = e.clientY - r.top;
      menu.style.transformOrigin = `${x}px ${-8}px`;
    });
    trigger.addEventListener('click', (e) => {
      const open = menu.classList.contains('open');
      if (open) { close(); return; }
      const r = trigger.getBoundingClientRect();
      // position from click point (fallback to center)
      const localX = (e.clientX || (r.left + r.width/2)) - r.left;
      menu.style.transformOrigin = `${Math.max(10, Math.min(localX, r.width-10))}px -8px`;
      menu.classList.add('open'); trigger.setAttribute('aria-expanded','true'); menu.setAttribute('aria-hidden','false');
    });
    menu.querySelectorAll('button').forEach(b => b.addEventListener('click', close));
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) close(); });
  });

  // 8. Search expand
  document.querySelectorAll('.search-expand').forEach(wrap => {
    const btn = wrap.querySelector('.search-expand-btn');
    const input = wrap.querySelector('.search-expand-input');
    btn.addEventListener('click', () => {
      const open = wrap.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      if (open) input.focus(); else { input.value=''; }
    });
    input.addEventListener('blur', () => { if (!input.value) { wrap.classList.remove('open'); btn.setAttribute('aria-expanded','false'); } });
  });

  // 9. Velocity tilt
  const tilt = document.getElementById('tiltCard');
  if (tilt) {
    let dragging=false, lastX=0, lastT=0, vx=0, raf=null;
    function set(x, rot){ tilt.style.transform = `translate3d(${x}px,0,0) rotate(${rot}deg)`; }
    function onDown(e){
      dragging=true; tilt.classList.add('dragging'); tilt.setPointerCapture(e.pointerId);
      lastX = e.clientX; lastT = performance.now(); vx = 0; cancelAnimationFrame(raf);
    }
    function onMove(e){
      if(!dragging) return;
      const now = performance.now(); const dx = e.clientX - lastX; const dt = Math.max(8, now - lastT);
      vx = dx / dt * 16; // px per ~frame
      const rot = Math.max(-12, Math.min(12, vx * 0.8));
      const base = parseFloat(tilt.dataset.x||'0') + dx;
      tilt.dataset.x = base;
      set(base, rot);
      lastX = e.clientX; lastT = now;
    }
    function springBack(){
      let x = parseFloat(tilt.dataset.x||'0'); let rot = Math.max(-12, Math.min(12, vx*0.8));
      function step(){
        x *= 0.82; rot *= 0.82;
        set(x, rot);
        if (Math.abs(x) > 0.5 || Math.abs(rot) > 0.2) { raf = requestAnimationFrame(step); }
        else { set(0,0); tilt.dataset.x='0'; }
      }
      step();
    }
    function onUp(){ if(!dragging) return; dragging=false; tilt.classList.remove('dragging'); springBack(); }
    tilt.addEventListener('pointerdown', onDown);
    tilt.addEventListener('pointermove', onMove);
    tilt.addEventListener('pointerup', onUp);
    tilt.addEventListener('pointercancel', onUp);
    tilt.addEventListener('pointerleave', onUp);
  }

  // 10. Liquid heart
  document.querySelectorAll('.liquid-heart').forEach(btn => {
    const count = btn.querySelector('.heart-count');
    let n = parseInt(count.textContent, 10) || 0;
    btn.addEventListener('click', () => {
      const liked = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!liked));
      btn.classList.toggle('liked', !liked);
      btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
      n += liked ? -1 : 1; count.textContent = n;
    });
  });
}

applyLang("EN");
onScroll();
initSessionButtons();
initMicroInteractions();
})();
