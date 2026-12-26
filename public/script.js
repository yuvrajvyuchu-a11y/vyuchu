/* ===== SETTINGS: edit these to change contact details and form delivery ===== */
const CONFIG = {
  email: "yuvrajvyuchu@gmail.com",
  phone: "+919741433177",
  phoneLabel: "+91 97414 33177",
  whatsapp: "919741433177", // country code + number, no + or spaces. Leave empty to hide WhatsApp buttons
  waMessage: "Hi Yuvraj! I'm interested in getting a portfolio website. Can you share more details?",
  web3formsKey: "",         // free key from web3forms.com: sends form messages straight to your inbox
  formspreeUrl: ""          // or a Formspree endpoint, e.g. "https://formspree.io/f/xxxx"
};
/* ===== END OF SETTINGS ===== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
$("#year").textContent = new Date().getFullYear();

/* WhatsApp, email and phone links */
const waUrl = CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(CONFIG.waMessage)}` : "";
$$("[data-wa]").forEach(a => {
  if (waUrl) { a.href = waUrl; a.target = "_blank"; a.rel = "noopener"; }
  else if (a.classList.contains("fab")) a.remove();
  else a.href = "#contact";
});
$$("[data-mail]").forEach(a => { if (CONFIG.email) a.href = "mailto:" + CONFIG.email; });
const direct = $("#direct");
if (CONFIG.email) direct.insertAdjacentHTML("beforeend", `<li><a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>`);
if (CONFIG.phone) direct.insertAdjacentHTML("beforeend", `<li><a href="tel:${CONFIG.phone}">${CONFIG.phoneLabel || CONFIG.phone}</a></li>`);

/* header, mobile menu */
const header = $(".site-header");
const onScroll = () => header.classList.toggle("scrolled", scrollY > 12);
const btn = $("#menuBtn"), nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
  btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") { setMenu(false); btn.focus(); } });

/* fade-up reveals */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.12 });
$$(".reveal").forEach(el => io.observe(el));

/* active nav link */
const links = $$('.nav a[href^="#"]:not(.btn)');
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + e.target.id)));
}), { rootMargin: "-45% 0px -50% 0px" });
links.forEach(a => { const s = $(a.getAttribute("href")); if (s) spy.observe(s); });

/* parallax */
const layers = $$("[data-speed]");
let tick = false;
function update() { tick = false; if (!still) layers.forEach(el => { el.style.transform = `translate3d(0,${scrollY * Number(el.dataset.speed)}px,0)`; }); }
addEventListener("scroll", () => { onScroll(); if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
onScroll(); update();

/* card glow and tilt */
$$(".glow, .tilt").forEach(c => {
  c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
    if (c.classList.contains("tilt") && !still && e.pointerType === "mouse") {
      c.style.transform = `perspective(900px) rotateX(${((y / r.height) - .5) * -5}deg) rotateY(${((x / r.width) - .5) * 5}deg) translateY(-4px)`;
    }
  });
  c.addEventListener("pointerleave", () => { c.style.transform = ""; });
});

/* custom cursor (mouse only) */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !still) {
  document.body.classList.add("has-cursor");
  const dot = $(".cur-dot"), ring = $(".cur-ring");
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  addEventListener("mousemove", e => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    ring.classList.toggle("hot", !!e.target.closest("a,button,summary,input,select,textarea,label"));
  });
  (function loop() { rx += (x - rx) * .16; ry += (y - ry) * .16; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; requestAnimationFrame(loop); })();
}

/* contact form */
const form = $("#form"), statusEl = $("#status"), send = $("#send"), sendTxt = $("#sendTxt");
const val = n => form.elements.namedItem(n).value;
const say = (msg, cls = "") => { statusEl.textContent = msg; statusEl.className = "status " + cls; };
const rules = {
  name: v => v.trim().length > 1 || "Please enter your name.",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Please enter a valid email address.",
  message: v => v.trim().length > 9 || "Please write a short message (at least 10 characters)."
};
function validate() {
  let first = null;
  for (const n in rules) {
    const el = form.elements.namedItem(n), r = rules[n](el.value), err = $("#e-" + n);
    err.textContent = r === true ? "" : r;
    el.setAttribute("aria-invalid", String(r !== true));
    if (r !== true && !first) first = el;
  }
  if (first) first.focus();
  return !first;
}
Object.keys(rules).forEach(n => form.elements.namedItem(n).addEventListener("input", e => { e.target.setAttribute("aria-invalid", "false"); $("#e-" + n).textContent = ""; }));
function busy(on) { send.disabled = on; send.classList.toggle("loading", on); sendTxt.textContent = on ? "Sending…" : "Send message"; }

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (val("website")) return; /* honeypot: bots fill this */
  if (!validate()) { say("Please fix the highlighted fields.", "err"); return; }
  const data = { name: val("name").trim(), email: val("email").trim(), role: val("role"), message: val("message").trim() };
  busy(true); say("");
  try {
    if (CONFIG.web3formsKey) {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: CONFIG.web3formsKey, subject: "New portfolio enquiry from " + data.name, ...data })
      });
      if (!(await r.json()).success) throw new Error("rejected");
    } else if (CONFIG.formspreeUrl) {
      const r = await fetch(CONFIG.formspreeUrl, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      if (!r.ok) throw new Error("rejected");
    } else if (CONFIG.email) {
      const body = `${data.message}\n\nName: ${data.name}\nEmail: ${data.email}\nI am a: ${data.role}`;
      location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Portfolio enquiry from " + data.name)}&body=${encodeURIComponent(body)}`;
      say("Opening your email app. Press send there to finish.", "ok"); busy(false); return;
    } else { say("The contact form is not connected yet. Please use WhatsApp.", "err"); busy(false); return; }
    form.reset(); say("Thank you! Your message has been sent. I’ll get back to you soon.", "ok");
  } catch {
    say("Something went wrong. Please try again or message me on WhatsApp.", "err");
  }
  busy(false);
});
