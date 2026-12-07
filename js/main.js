(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const EMAIL = "hello@crisfarrossi.com.br";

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

  /* Quote form: sends straight to my inbox through Web3Forms (the access key is public by design) */
  const WEB3FORMS_KEY = "440774f6-6292-4c4d-8fbc-11e704da7fb3";
  const form = $("#qform"), status = $("#q-status"), send = $("#q-send");
  const opened = Date.now();
  const msgs = {
    en: { "q-name": "Please enter your name.", "q-email": "Please enter an email I can reply to.", "q-msg": "Please tell me a little about what you need.", fix: "Please check the highlighted fields.", sending: "Sending…", ok: "Thanks! Your request is on its way. I'll reply by email soon.", fail: "Something went wrong and your message wasn't sent. Please email me at " + EMAIL + " or message me on WhatsApp." },
    pt: { "q-name": "Digite seu nome.", "q-email": "Digite um e-mail para eu responder.", "q-msg": "Conte um pouco do que você precisa.", fix: "Confira os campos destacados.", sending: "Enviando…", ok: "Obrigado! Seu pedido foi enviado. Respondo por e-mail em breve.", fail: "Algo deu errado e a mensagem não foi enviada. Escreva para " + EMAIL + " ou me chame no WhatsApp." },
  };
  const isEmail = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x);
  function validate(id) {
    const el = document.getElementById(id), err = document.getElementById(id + "-err");
    const val = el.value.trim();
    const bad = id === "q-email" ? !isEmail(val) : !val;
    el.closest(".field").classList.toggle("invalid", bad);
    el.setAttribute("aria-invalid", String(bad));
    err.textContent = bad ? msgs[lang][id] : "";
    return !bad;
  }
  const req = ["q-name", "q-email", "q-msg"];
  req.forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("blur", () => { if (el.closest(".field").classList.contains("invalid") || el.value) validate(id); });
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("invalid")) validate(id); });
  });
  const setStatus = (text, kind) => { status.textContent = text; status.dataset.kind = kind || ""; };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = req.map(validate);
    if (ok.includes(false)) { setStatus(msgs[lang].fix, "error"); document.getElementById(req[ok.indexOf(false)]).focus(); return; }
    const v = (id) => document.getElementById(id).value.trim();
    // Bots: the hidden checkbox gets ticked, or the form is sent in under 3 seconds. Pretend it worked.
    if ($("#q-hp").checked || Date.now() - opened < 3000) { form.reset(); setStatus(msgs[lang].ok, "ok"); return; }
    const biz = v("q-biz");
    const data = {
      access_key: WEB3FORMS_KEY,
      subject: "New quote request" + (biz ? " – " + biz : " from " + v("q-name")),
      from_name: "crisfarrossi.com.br",
      replyto: v("q-email"),
      Name: v("q-name"),
      Email: v("q-email"),
      Business: biz || "–",
      "Type of business": v("q-type") || "–",
      "Current website": v("q-site") || "–",
      Message: v("q-msg"),
      Language: lang === "pt" ? "Português" : "English",
      botcheck: false,
    };
    send.disabled = true; setStatus(msgs[lang].sending, "");
    try {
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.success) throw new Error(out.message || res.status);
      form.reset(); setStatus(msgs[lang].ok, "ok");
    } catch (err) {
      setStatus(msgs[lang].fail, "error");
    } finally { send.disabled = false; }
  });

  /* Hero showcase: cycles through the projects */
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
