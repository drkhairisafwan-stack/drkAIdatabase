/* Khairi Safwan · personal site · v3.1 with Apple Mega Dropdown & Three.js 3D */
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

/* ── Three.js 3D Interactive Hero Background ── */
const canvas = $("#hero-canvas");
if (canvas && typeof THREE !== "undefined") {
  const hero = canvas.parentElement;
  const size = () => ({ w: hero.clientWidth || window.innerWidth, h: hero.clientHeight || 600 });
  let { w: W, h: H } = size();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
  camera.position.z = W < 700 ? 10 : 7;

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0xe3a75b, 3, 50);
  pointLight.position.set(5, 5, 5);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0xf3e3c8, 2, 50);
  pointLight2.position.set(-5, -5, 3);
  scene.add(pointLight2);

  // 3D Objects: TorusKnot (gold) and Icosahedron (wireframe)
  const group = new THREE.Group();

  const torusGeo = new THREE.TorusKnotGeometry(1.1, 0.32, 160, 24);
  const torusMat = new THREE.MeshStandardMaterial({
    color: 0xe3a75b,
    roughness: 0.3,
    metalness: 0.8,
  });
  const torusMesh = new THREE.Mesh(torusGeo, torusMat);
  torusMesh.position.set(W < 700 ? 0 : 4.2, W < 700 ? 3 : 1.6, -2);
  group.add(torusMesh);

  const icoGeo = new THREE.IcosahedronGeometry(0.9, 1);
  const icoMat = new THREE.MeshStandardMaterial({
    color: 0xf3e3c8,
    wireframe: true,
    roughness: 0.2,
  });
  const icoMesh = new THREE.Mesh(icoGeo, icoMat);
  icoMesh.position.set(W < 700 ? 0 : 5.2, -2.2, -1);
  group.add(icoMesh);

  scene.add(group);

  // Floating particles
  const particlesGeo = new THREE.BufferGeometry();
  const particlesCount = 80;
  const posArray = new Float32Array(particlesCount * 3);
  for(let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 15;
  }
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particlesMat = new THREE.PointsMaterial({
    size: 0.05,
    color: 0xe3a75b,
    transparent: true,
    opacity: 0.6,
  });
  const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particlesMesh);

  // Mouse interaction
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    mouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
  });

  // Animation Loop
  let clock = new THREE.Clock();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(hero);
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    const elapsedTime = clock.getElapsedTime();

    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;

    group.rotation.y = elapsedTime * 0.2 + targetX * 0.5;
    group.rotation.x = elapsedTime * 0.15 + targetY * 0.5;

    torusMesh.rotation.z = elapsedTime * 0.1;
    icoMesh.rotation.y = -elapsedTime * 0.2;

    particlesMesh.rotation.y = elapsedTime * 0.05;

    renderer.render(scene, camera);
  }
  if (reduce) { renderer.render(scene, camera); } else { animate(); }

  // Resize handler
  window.addEventListener('resize', () => {
    ({ w: W, h: H } = size());
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H, false);
  });
}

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

/* ── "Notify me" preselects the Session topic ── */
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

applyLang("EN");
onScroll();
})();
