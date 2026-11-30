/* Khairi Safwan · personal site · v3.0
   Dependency-free: sticky nav, EN/BM toggle, copy buttons, mailto form. */
(function () {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ── Nav: active link on scroll + mobile menu ── */
const sections = $$("main section[id]");
let ticking = false;
function onScroll() {
  const y = window.scrollY + 140;
  let cur = "";
  for (const s of sections) if (y >= s.offsetTop) cur = s.id;
  $$("nav.utama a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } });
const navBtn = $("#navBtn"), nav = $("#nav");
navBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  navBtn.setAttribute("aria-expanded", String(open));
});
$$("nav.utama a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); navBtn.setAttribute("aria-expanded", "false"); }));

/* ── Language toggle: every [data-bm] holds the BM text; EN is captured from the HTML ── */
let lang = "EN";
$$("[data-bm]").forEach((el) => { el.dataset.en = el.innerHTML; });
$$("[data-ph-bm]").forEach((el) => { el.dataset.phEn = el.placeholder; });

function applyLang(next) {
  lang = next;
  $$("[data-bm]").forEach((el) => { el.innerHTML = next === "BM" ? el.getAttribute("data-bm") : el.dataset.en; });
  $$("[data-ph-bm]").forEach((el) => { el.placeholder = next === "BM" ? el.dataset.phBm : el.dataset.phEn; });
  const t = $("#langToggle");
  t.textContent = next === "EN" ? "BM" : "EN";
  t.setAttribute("aria-label", next === "EN" ? "Tukar ke Bahasa Melayu" : "Switch to English");
  document.documentElement.lang = next === "EN" ? "en" : "ms";
  $$(".copy").forEach((b) => { b.textContent = next === "EN" ? "Copy" : "Salin"; });
}
$("#langToggle").addEventListener("click", () => applyLang(lang === "EN" ? "BM" : "EN"));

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
