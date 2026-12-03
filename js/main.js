(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const EMAIL = "cristiano1997-11@hotmail.com";

  /* Language (shares the "case-lang" preference with the case studies on the same domain) */
  const titles = { en: "Cristiano Rossi · Custom Websites for Any Business", pt: "Cristiano Rossi · Sites sob medida para qualquer negócio" };
  const langBtns = $$("[data-lang]");
  let lang = "en";
  function setLang(l) {
    lang = l;
    root.lang = l === "pt" ? "pt-BR" : "en";
    document.title = titles[l];
    langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    $$("[data-ph-en]").forEach((el) => { el.placeholder = el.dataset["ph" + (l === "pt" ? "Pt" : "En")]; });
    $("#nav").setAttribute("aria-label", l === "pt" ? "Principal" : "Main");
    $$(".err").forEach((e) => { if (e.textContent) validate(e.id.replace("-err", "")); });
    try { localStorage.setItem("case-lang", l); } catch (e) {}
  }

  /* Header border on scroll */
  const bar = $("#top-bar");
  const onScroll = () => bar.classList.toggle("scrolled", window.scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Mobile menu */
  const menuBtn = $(".menu-btn"), nav = $("#nav");
  const mq = matchMedia("(max-width: 960px)");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("a", nav).focus();
  }
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a") && mq.matches) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (menuBtn.getAttribute("aria-expanded") !== "true") return;
    if (e.key === "Escape") { setMenu(false); menuBtn.focus(); }
    if (e.key === "Tab") {
      const items = [menuBtn, ...$$("a", nav)];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });
  mq.addEventListener("change", () => setMenu(false));

  /* Active nav link */
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => { const on = a.getAttribute("href") === "#" + en.target.id; a.classList.toggle("active", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["work", "compare", "services", "process", "about", "faq", "contact"].forEach((id) => io.observe(document.getElementById(id)));

  /* Accordion */
  $$(".acc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("open", open);
    });
  });

  /* Quote form: composes an email in the visitor's own mail app */
  const form = $("#qform"), status = $("#q-status");
  const msgs = {
    en: { "q-name": "Please enter your name.", "q-msg": "Please tell me a little about what you need.", fix: "Please check the highlighted fields.", ok: "Your email app should open now. If it doesn't, write to " + EMAIL + "." },
    pt: { "q-name": "Digite seu nome.", "q-msg": "Conte um pouco do que você precisa.", fix: "Confira os campos destacados.", ok: "Seu aplicativo de e-mail deve abrir agora. Se não abrir, escreva para " + EMAIL + "." },
  };
  function validate(id) {
    const el = document.getElementById(id), err = document.getElementById(id + "-err");
    const bad = !el.value.trim();
    el.closest(".field").classList.toggle("invalid", bad);
    el.setAttribute("aria-invalid", String(bad));
    err.textContent = bad ? msgs[lang][id] : "";
    return !bad;
  }
  ["q-name", "q-msg"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("blur", () => { if (el.closest(".field").classList.contains("invalid") || el.value) validate(id); });
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("invalid")) validate(id); });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = ["q-name", "q-msg"].map(validate);
    if (ok.includes(false)) { status.textContent = msgs[lang].fix; document.getElementById(ok[0] ? "q-msg" : "q-name").focus(); return; }
    const v = (id) => document.getElementById(id).value.trim();
    const biz = v("q-biz");
    const subject = "Website quote request" + (biz ? " – " + biz : "");
    const lines = [
      "Name: " + v("q-name"),
      biz ? "Business: " + biz : null,
      v("q-type") ? "Type of business: " + v("q-type") : null,
      v("q-site") ? "Current website: " + v("q-site") : null,
      "", v("q-msg"),
    ].filter((x) => x !== null);
    status.textContent = msgs[lang].ok;
    location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  });

  /* Hero showcase: cycles through the three projects */
  const show = $("#show");
  if (show) {
    const lap = $$(".lap-screen .slide", show), ph = $$(".ph-screen .slide", show), caps = $$(".cap", show), dots = $$(".dot", show), pauseBtn = $(".pause", show);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = 0, timer = null, paused = reduce, hover = false;
    const go = (i) => {
      cur = (i + lap.length) % lap.length;
      [lap, ph, caps].forEach((set) => set.forEach((el, j) => el.classList.toggle("on", j === cur)));
      dots.forEach((d, j) => d.setAttribute("aria-pressed", String(j === cur)));
    };
    const tick = () => { clearInterval(timer); if (!paused && !hover) timer = setInterval(() => go(cur + 1), 4500); };
    const setPaused = (p) => { paused = p; pauseBtn.setAttribute("aria-pressed", String(p)); $$(".sr", pauseBtn).forEach((el) => { el.textContent = el.classList.contains("pt") ? (p ? "Continuar" : "Pausar") : (p ? "Play" : "Pause"); }); tick(); };
    dots.forEach((d) => d.addEventListener("click", () => { go(+d.dataset.i); tick(); }));
    pauseBtn.addEventListener("click", () => setPaused(!paused));
    show.addEventListener("mouseenter", () => { hover = true; tick(); });
    show.addEventListener("mouseleave", () => { hover = false; tick(); });
    show.addEventListener("focusin", () => { hover = true; tick(); });
    show.addEventListener("focusout", () => { hover = false; tick(); });
    document.addEventListener("visibilitychange", () => { hover = document.hidden; tick(); });
    setPaused(paused);
  }

  /* Before / after slider */
  const ba = $("#ba");
  if (ba) {
    const range = $(".ba-range", ba);
    const set = (v) => ba.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => set(range.value));
    set(range.value);
  }

  /* Reveal on scroll */
  const rev = $$(".sec-head, .proj, .ba, .ba-points li, .svc-list li, .steps li, .about-in, .acc, .qform");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    rev.forEach((el) => el.classList.add("reveal"));
    const ro = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    rev.forEach((el) => ro.observe(el));
  }

  $("#year").textContent = new Date().getFullYear();

  let saved = null;
  try { saved = localStorage.getItem("case-lang"); } catch (e) {}
  setLang(saved === "en" || saved === "pt" ? saved : (navigator.language || "en").toLowerCase().startsWith("pt") ? "pt" : "en");
  langBtns.forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
})();
