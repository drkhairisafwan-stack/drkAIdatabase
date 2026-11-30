/* Khairi Safwan · ask-me endpoint · 1.0
   Dependency-free: sticky header scroll, mobile nav, BM/EN toggle, mailto form. */

(function () {
"use strict";

const $ = (s) => document.querySelector(s);
const langToggle = $("#langToggle");
const navBtn = $("#navBtn");
const nav = $("#nav");

// Active-link sync on scroll
const sections = Array.from(document.querySelectorAll("main section[id]"));
let ticking = false;

function onScroll() {
  const y = window.scrollY + 120;
  let current = sections[0] ? sections[0].id : "";
  for (const s of sections) {
    if (y >= s.offsetTop) current = s.id;
  }
  document.querySelectorAll("nav.utama a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + current);
  });
  ticking = false;
}

window.addEventListener("scroll", () => {
  if (!ticking) {
    window.requestAnimationFrame(onScroll);
    ticking = true;
  }
});

// Mobile nav
navBtn.addEventListener("click", () => {
  const open = navBtn.getAttribute("aria-expanded") === "true";
  navBtn.setAttribute("aria-expanded", String(!open));
  nav.style.display = open ? "flex" : "flex";
});

// ── Bilingual toggle ──────────────────────────────────────────────
const I18N = {
  EN: {
    "h-ask": "Ask me",
    "summary-ask": "Anything — a research question, a public-health problem, a template you want, or a session you'd like me to run. Fill this in and I'll reply by email.",
    "h-templates": "AI prompt templates",
    "summary-templates": "Copy-paste prompts for recurring office work — invitation letters, weekly reports, meeting minutes. Fill the [brackets], paste into ChatGPT or Claude, then review before sending.",
    "h-sessions": "Live sessions",
    "summary-sessions": "Short, hands-on sessions on research and practical AI use. Open to clinicians, researchers, and anyone who wants to learn.",
    "label-nav-templates": "Templates",
    "label-nav-sessions": "Sessions",
    "label-nav-ask": "Ask me",
    "label-lang-en": "EN",
    "label-lang-bm": "BM",
    "role-desc": "Public-health physician · DrPH candidate, USM",
    "addr": "Kota Bharu, Kelantan",
    "btn-sessions": "Book a session",
    "btn-notify": "Notify me",
    "btn-send": "Send",
    "reply-time": "Usually within 2–3 working days",
    "hero-h1a": "Public health,",
    "hero-h1b": "made practical.",
    "hero-lead": "I'm <strong>Dr Khairi Safwan</strong> — a public-health physician and DrPH candidate at Universiti Sains Malaysia. I work where clinical medicine, health research and AI meet, and I turn what I learn into things you can use the same day.",
    "hero-reply": "Ask me anything — I reply by email, usually within 2–3 working days.",
    "hero-cta1": "Ask me",
    "hero-cta2": "Browse templates",
    "@ph-name": "Name",
    "@ph-email": "Email",
    "@ph-message": "What would you like to ask?",
  },
  BM: {
    "h-ask": "Tanya saya",
    "summary-ask": "Apa-apa — soalan penyelidikan, isu kesihatan awam, templat yang anda perlukan, atau sesi yang anda mahu saya kendalikan. Isi ini dan saya akan balas melalui emel.",
    "h-templates": "Templat prompt AI",
    "summary-templates": "Templat salin-tanam untuk kerja pejabat yang berulang — surat jemputan, laporan mingguan, minit mesyuarat. Isi [brackets], paste ke ChatGPT atau Claude, semak sebelum hantar.",
    "h-sessions": "Sesi langsung",
    "summary-sessions": "Sesi pendek dan praktikal tentang penyelidikan dan penggunaan AI. Terbuka kepada doktor, penyelidik dan sesiapa yang ingin belajar.",
    "label-nav-templates": "Templat",
    "label-nav-sessions": "Sesi",
    "label-nav-ask": "Tanya saya",
    "label-lang-en": "EN",
    "label-lang-bm": "BM",
    "role-desc": "Doktor kesihatan awam · calon doktor, USM",
    "addr": "Kota Bharu, Kelantan",
    "btn-sessions": "Mesan sesi",
    "btn-notify": "Beritahu saya",
    "btn-send": "Hantar",
    "reply-time": "Biasanya dalam 2–3 hari kerja",
    "hero-h1a": "Kesihatan awam,",
    "hero-h1b": "yang praktikal.",
    "hero-lead": "Saya <strong>Dr Khairi Safwan</strong> — pakar kesihatan awam dan calon DrPH di Universiti Sains Malaysia. Saya bekerja di persimpangan perubatan klinikal, penyelidikan kesihatan dan AI, dan menukar apa yang saya belajar kepada perkara yang boleh anda guna hari itu juga.",
    "hero-reply": "Tanya apa sahaja — saya balas melalui emel, biasanya dalam 2–3 hari bekerja.",
    "hero-cta1": "Tanya saya",
    "hero-cta2": "Lihat templat",
    "@ph-name": "Nama",
    "@ph-email": "Emel",
    "@ph-message": "Apa yang anda nak tanya?",
  }
};

function applyLang(lang) {
  const dict = I18N[lang];
  for (const [key, val] of Object.entries(dict)) {
    if (key.startsWith("@")) {
      const p = document.getElementById(key.slice(1));
      if (p) p.placeholder = val;
      continue;
    }
    const el = document.getElementById(key);
    if (!el) continue;
    if (/<[a-z]/i.test(val)) el.innerHTML = val; else el.textContent = val;
  }
  const label = document.getElementById("langToggle");
  label.textContent = lang === "EN" ? "BM" : "EN";
  document.documentElement.lang = lang === "EN" ? "en" : "ms";
  label.setAttribute("aria-label", `Switch to ${lang === "EN" ? "Bahasa Malaysia" : "English"}`);
}

langToggle.addEventListener("click", () => {
  const next = langToggle.textContent.trim() === "BM" ? "BM" : "EN"; // button shows the language you will switch to
  applyLang(next);
});

// Start EN
applyLang("EN");

// ── Mailto form: compose a real email to Khairi ───────────────────
const form = $("#contactForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = fd.get("name") || "";
    const email = fd.get("email") || "";
    const topic = fd.get("topic") || "";
    const message = fd.get("message") || "";

    const subject = encodeURIComponent(`Website enquiry — ${topic} (${name})`);
    const body = encodeURIComponent(
      `From: ${name} <${email}>\nTopic: ${topic}\n\n---\n${message}\n\n---\nSent via khairi ask-me endpoint`
    );
    window.location.href = `mailto:drkhairisafwan@gmail.com?subject=${subject}&body=${body}`;
  });
}

})();
