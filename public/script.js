/* ===== SETTINGS: fill these in so the contact form and links work ===== */
const CONFIG = {
  email: "yuvrajvyuchu@gmail.com", // shown on the page and used as the form fallback
  phone: "+919741433177",          // used for the call link
  phoneLabel: "+91 97414 33177",   // how the number is displayed
  whatsapp: "919741433177",        // country code + number, no + or spaces
  web3formsKey: "", // free access key from web3forms.com. Sends form messages to your inbox
  formspreeUrl: ""  // or a Formspree endpoint URL, e.g. "https://formspree.io/f/xxxx"
};
/* ===== END OF SETTINGS ===== */

const $ = (s, r = document) => r.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* year */
$("#year").textContent = new Date().getFullYear();

/* header style on scroll */
const header = $(".site-header");
const onScroll = () => header.classList.toggle("scrolled", scrollY > 12);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* mobile menu */
const btn = $("#menuBtn"), nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
  btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") { setMenu(false); btn.focus(); } });

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* active nav link */
const links = [...document.querySelectorAll('.nav a[href^="#"]:not(.btn)')];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + e.target.id)));
}), { rootMargin: "-45% 0px -50% 0px" });
links.forEach(a => { const s = $(a.getAttribute("href")); if (s) spy.observe(s); });

/* card glow and tilt */
document.querySelectorAll(".glow, .tilt").forEach(c => {
  c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
    if (c.classList.contains("tilt") && !still && e.pointerType === "mouse") {
      const rx = ((y / r.height) - .5) * -6, ry = ((x / r.width) - .5) * 6;
      c.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    }
  });
  c.addEventListener("pointerleave", () => { c.style.transform = ""; });
});

/* direct contact links */
const direct = $("#direct");
if (CONFIG.email) direct.insertAdjacentHTML("beforeend", `<li><a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>`);
if (CONFIG.phone) direct.insertAdjacentHTML("beforeend", `<li><a href="tel:${CONFIG.phone}">${CONFIG.phoneLabel || CONFIG.phone}</a></li>`);
if (CONFIG.whatsapp) direct.insertAdjacentHTML("beforeend", `<li><a href="https://wa.me/${CONFIG.whatsapp}" rel="noopener">Message on WhatsApp</a></li>`);
if (!direct.children.length) direct.remove();

/* contact form */
const form = $("#form"), statusEl = $("#status"), send = $("#send");
const val = n => form.elements.namedItem(n).value;
const say = (msg, cls = "") => { statusEl.textContent = msg; statusEl.className = "status " + cls; };

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (val("website")) return; /* honeypot: bots fill this */
  if (!form.checkValidity()) { form.reportValidity(); say("Please fill in your name, a valid email and a message.", "err"); return; }
  const data = { name: val("name").trim(), email: val("email").trim(), role: val("role"), message: val("message").trim() };
  send.disabled = true; say("Sending…");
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
      say("Opening your email app. Just press send there.", "ok"); send.disabled = false; return;
    } else {
      say("The contact form is not connected yet. Add your email or form key in script.js.", "err"); send.disabled = false; return;
    }
    form.reset(); say("Thank you. Your message has been sent.", "ok");
  } catch {
    say("Something went wrong. Please try again or contact me directly.", "err");
  }
  send.disabled = false;
});
