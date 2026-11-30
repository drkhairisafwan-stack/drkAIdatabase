/* Khairi Safwan · knowledge base · 0.1
  Dependency-free: sticky header scroll, mobile nav, BM/EN toggle, copy. */

(function () {
 "use strict";

 const $ = (s) => document.querySelector(s);
 const langToggle = $("#langToggle");
 const navBtn = $("#navBtn");
 const nav = $("#nav");
 const hero = $(".hero");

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
     "h-about": "About",
     "h-knowledge": "Knowledge base",
     "h-format": "The signature format",
     "h-sessions": "Live sessions",
     "h-contact": "Contact",
    "h-templates": "AI prompt templates",
    "summary-templates": "Copy-paste prompts for recurring office work — invitation letters, weekly reports, meeting minutes. Fill the [brackets], paste into ChatGPT or Claude, then review before sending.",
     "h-method": "Method",
     "h-schedule": "Schedule",
     "label-nav-about": "About",
     "label-nav-knowledge": "Knowledge",
     "label-nav-sessions": "Sessions",
     "label-nav-contact": "Contact",
     "label-lang-en": "EN",
     "label-lang-bm": "BM",
     "lead": "I'm a public-health physician (DoPH) and DrPH candidate at Universiti Sains Malaysia. This site is the working base for my research, teaching loop, and the projects I ship.",
     "summary-know": "The archive behind what I do. Each entry is a building block — research, method, and the loop I turn them into.",
     "summary-format": "One way of teaching, every time. It works because it is predictable — the audience always knows what they will get.",
     "summary-sessions": "Short, hands-on sessions on the research and the teaching loop. Open to clinicians, researchers, and anyone who wants to apply the method.",
     "addr": "Kota Bharu, Kelantan · the clinic, the lab, and my desk",
     "role-desc": "Public-health physician · DrPH candidate, USM",
     "btn-read": "Read the knowledge base",
     "btn-sessions": "Book a session",
     "btn-notify": "Notify me",
     "note": "Research questions, session invites, or a conversation about Kelantan's health system. I read everything that comes through.",
   },
   BM: {
     "h-about": "Mengenai",
     "h-knowledge": "Dasar",
     "h-format": "Format utama",
     "h-sessions": "Sesi langsung",
     "h-contact": "Kontak",
    "h-templates": "Templat prompt AI",
    "summary-templates": "Templat salin-tanam untuk kerja pejabat yang berulang — surat jemputan, laporan mingguan, minit mesyuarat. Isi [brackets], paste ke ChatGPT atau Claude, semak sebelum hantar.",
     "h-method": "Kaedah",
     "h-schedule": "Jadual",
     "label-nav-about": "Mengenai",
     "label-nav-knowledge": "Dasar",
     "label-nav-sessions": "Sesi",
     "label-nav-contact": "Kontak",
     "label-lang-en": "EN",
     "label-lang-bm": "BM",
     "lead": "Saya doktor kesihatan awam (DoPH) dan calon doktor (DrPH) di Universiti Sains Malaysia. Laman web ini ialah pangkalan kerja untuk penyelidikan, litar pengajian, dan projek yang saya hasilkan.",
     "summary-know": "Arsip di balik apa yang saya lakukan. Setiap masukkan ialah satu blok pembina — penyelidikan, kaedah, dan litar yang saya guna.",
     "summary-format": "Satu cara mengajarkan, setiap kali. Berfungsi kerana ramah — audiens sentiasa tahu apa yang akan mereka dapat.",
     "summary-sessions": "Sesi pendek dan praktikal tentang penyelidikan dan litar pengajian. Bukan sahaja untuk clinician, tetapi juga untuk mana-mana yang ingin mengaplikasi kaedah ini.",
     "addr": "Kota Bharu, Kelantan · klinik, makmal, dan meja mine",
     "role-desc": "Doktor kesihatan awam · calon doktor, USM",
     "btn-read": "Baca dasa wurusi",
     "btn-sessions": "Mesan sesi",
     "btn-notify": "Beritahu saya",
     "note": "Soalan penyelidikan, temujanji sesi, atau perbincangan tentang sistem kesihatan Kelantan. Saya baca semua yang masuk.",
   }
 };

 function applyLang(lang) {
   const dict = I18N[lang];
   for (const [key, val] of Object.entries(dict)) {
     const el = document.getElementById(key);
     if (el) el.textContent = val;
   }
   const label = document.getElementById("langToggle");
   label.textContent = lang === "EN" ? "BM" : "EN";
   document.documentElement.lang = lang === "EN" ? "en" : "ms";
  label.setAttribute("aria-label", `Switch to ${lang === "EN" ? "Bahasa Malaysia" : "English"}`);
 }

 langToggle.addEventListener("click", () => {
   const next = langToggle.textContent === "EN" ? "BM" : "EN";
   applyLang(next);
 });

 // Start EN
 applyLang("EN");
})();