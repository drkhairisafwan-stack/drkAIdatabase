/* Khairi Safwan · personal site · v2.0
   Dependency-free: sticky nav, EN/BM toggle (data-bm), Hermes simulator, copy buttons, mailto form. */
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

const SIM = {
  EN: [
    { tab: "Weekly report", task: "Turn this week's raw notes into a one-page report for my supervisor.", plan: "1) Fast model reads the notes and groups them by project.\n2) Standard model drafts the report in formal Malay.\n3) Hermes lists open issues and next week's plan.", check: "Every item must trace to a line in the notes. Nothing invented. Draft is shown to me — it is not sent." },
    { tab: "Thesis statistics", task: "Choose and justify the regression model for my work-ability outcome.", plan: "1) drphbot drafts the analysis plan.\n2) Deep model reviews assumptions and model choice.\n3) friday re-checks every number against the data file.", check: "Second-opinion model critiques the plan. Output separates verified results from inference. No result is reported without a source." },
    { tab: "Café Reel", task: "Plan a Reel and caption for this week's new drink.", plan: "1) cremabot sets the angle and writes the BM caption.\n2) A production step prepares the visuals.\n3) cremabot reviews against the brand rules.", check: "Facts (prices, hours, names) are checked against café records. It waits for Hanani's and my approval — nothing is posted automatically." },
    { tab: "Literature check", task: "Verify the references in my draft chapter.", plan: "1) A reference bot looks up each citation.\n2) Standard model flags mismatches.\n3) Hermes reports what is verified and what is not.", check: "Unverifiable references are marked [CITATION NEEDED], never guessed. Final list goes to me for sign-off." }
  ],
  BM: [
    { tab: "Laporan mingguan", task: "Susun nota mentah minggu ini menjadi laporan satu muka surat untuk penyelia saya.", plan: "1) Model pantas baca nota dan kumpul ikut projek.\n2) Model standard tulis draf dalam BM formal.\n3) Hermes senaraikan isu terbuka dan pelan minggu depan.", check: "Setiap perkara mesti ada asal dalam nota. Tiada yang direka. Draf ditunjuk kepada saya — tidak dihantar." },
    { tab: "Statistik tesis", task: "Pilih dan justifikasikan model regresi untuk outcome keupayaan kerja saya.", plan: "1) drphbot draf pelan analisis.\n2) Model mendalam semak andaian dan pilihan model.\n3) friday semak semula setiap nombor dengan fail data.", check: "Model pendapat kedua mengkritik pelan. Output memisahkan keputusan disahkan daripada inferens. Tiada keputusan tanpa sumber." },
    { tab: "Reel kafe", task: "Rancang Reel dan kapsyen untuk minuman baharu minggu ini.", plan: "1) cremabot tetapkan sudut dan tulis kapsyen BM.\n2) Langkah produksi sediakan visual.\n3) cremabot semak ikut peraturan jenama.", check: "Fakta (harga, waktu, nama) disemak dengan rekod kafe. Menunggu kelulusan Hanani dan saya — tiada posting automatik." },
    { tab: "Semak literatur", task: "Sahkan rujukan dalam draf bab saya.", plan: "1) Bot rujukan semak setiap sitasi.\n2) Model standard tanda yang tidak sepadan.\n3) Hermes laporkan yang disahkan dan yang belum.", check: "Rujukan tidak dapat disahkan ditanda [CITATION NEEDED], tidak diteka. Senarai akhir diberi kepada saya untuk kelulusan." }
  ]
};
let simIdx = 0;
function renderSim(animate) {
  const items = SIM[lang];
  const tabs = $("#simTabs");
  tabs.innerHTML = "";
  items.forEach((it, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = it.tab; b.setAttribute("role", "tab");
    b.className = i === simIdx ? "on" : ""; b.setAttribute("aria-selected", i === simIdx);
    b.addEventListener("click", () => { simIdx = i; renderSim(true); });
    tabs.appendChild(b);
  });
  const it = items[simIdx];
  [["simTask", it.task], ["simPlan", it.plan], ["simCheck", it.check]].forEach(([id, t], k) => {
    const p = document.getElementById(id);
    p.textContent = t;
    p.classList.remove("fade");
    if (animate) { void p.offsetWidth; p.style.animationDelay = (k * 0.18) + "s"; p.classList.add("fade"); }
  });
}

function applyLang(next) {
  lang = next;
  $$("[data-bm]").forEach((el) => { el.innerHTML = next === "BM" ? el.getAttribute("data-bm") : el.dataset.en; });
  $$("[data-ph-bm]").forEach((el) => { el.placeholder = next === "BM" ? el.dataset.phBm : el.dataset.phEn; });
  const t = $("#langToggle");
  t.textContent = next === "EN" ? "BM" : "EN";           // button shows the language you will switch to
  t.setAttribute("aria-label", next === "EN" ? "Tukar ke Bahasa Melayu" : "Switch to English");
  document.documentElement.lang = next === "EN" ? "en" : "ms";
  $$(".copy").forEach((b) => { b.textContent = next === "EN" ? "Copy" : "Salin"; });
  renderSim(false);
}
$("#langToggle").addEventListener("click", () => applyLang(lang === "EN" ? "BM" : "EN"));

/* ── Copy buttons on prompt templates ── */
$$(".tpl-body").forEach((box) => {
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
