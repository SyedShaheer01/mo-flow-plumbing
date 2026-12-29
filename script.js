/* ===== EDIT THESE ===== */
const PHONE = "";   // e.g. "(314) 555-0123"
const EMAIL = "";   // where form requests should go
/* ====================== */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const nav = $(".nav");
let lenis = null;

$("#year").textContent = new Date().getFullYear();

$$("[data-phone]").forEach((a) => {
  if (PHONE) {
    a.href = "tel:" + PHONE.replace(/[^\d+]/g, "");
    if (a.hasAttribute("data-show")) a.textContent = PHONE;
  } else {
    a.href = "#contact";
    if (a.hasAttribute("data-show")) a.textContent = "Phone number coming soon";
  }
});

/* Mobile menu */
const burger = $(".burger");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));

$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const href = a.getAttribute("href");
  if (href.length < 2) return;          // tel: placeholders
  e.preventDefault();
  setMenu(false);
  if (lenis) lenis.scrollTo(href, { offset: -80 });
  else $(href).scrollIntoView();
}));

addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 20), { passive: true });

/* Contact form: opens the visitor's email app */
$("#form").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const status = $(".status");
  if (!EMAIL) {
    status.textContent = "This form is not connected yet, so nothing was sent.";
    return;
  }
  const body = `Name: ${d.get("name")}\nPhone: ${d.get("phone")}\nService: ${d.get("service")}\n\n${d.get("message")}`;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Service request: " + d.get("service"))}&body=${encodeURIComponent(body)}`;
  status.textContent = "Your email app should open. Press send there to finish.";
});

/* Map highlight */
function highlight(area, on) {
  $$(`[data-area="${area}"]`).forEach((el) => el.classList.toggle("hl", on));
}
$$("[data-area]").forEach((el) => {
  el.addEventListener("pointerenter", () => highlight(el.dataset.area, true));
  el.addEventListener("pointerleave", () => highlight(el.dataset.area, false));
});

/* Animations */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (window.gsap && window.ScrollTrigger && !reduce) {
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.timeline({ defaults: { ease: "power4.out" } })
    .from(".nav", { yPercent: -100, duration: 0.7, clearProps: "transform" })
    .from(".line > span", { yPercent: 110, duration: 1, stagger: 0.12 }, "-=.3")
    .from(".pill, .lead, .actions", { y: 24, opacity: 0, stagger: 0.1, duration: 0.7 }, "-=.7")
    .from(".hero-art", { scale: 0.6, opacity: 0, duration: 1.1, ease: "back.out(1.5)" }, 0.3);

  gsap.to(".hero-logo", { y: -12, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
  gsap.to(".hero-art", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".w1", { x: -50, scaleX: 1.08, duration: 4, yoyo: true, repeat: -1, ease: "sine.inOut" });

  const track = $(".track");
  track.innerHTML += track.innerHTML + track.innerHTML + track.innerHTML;
  gsap.to(track, { xPercent: -25, duration: 18, repeat: -1, ease: "none" });

  $$(".reveal").forEach((el) => gsap.from(el, {
    y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 88%", once: true }
  }));

  gsap.from(".card", { y: 80, opacity: 0, duration: 0.9, stagger: 0.15, ease: "power3.out", clearProps: "all",
    scrollTrigger: { trigger: ".cards", start: "top 82%", once: true } });

  $$(".shot").forEach((shot) => {
    gsap.from(shot.querySelector(".frame"), { clipPath: "inset(100% 0 0 0)", duration: 1.1, ease: "power4.inOut",
      scrollTrigger: { trigger: shot, start: "top 80%", once: true } });
    gsap.fromTo(shot.querySelector("img"), { yPercent: -12 }, { yPercent: 0, ease: "none",
      scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true } });
  });

  gsap.from(".water", { scaleY: 0, ease: "none",
    scrollTrigger: { trigger: ".steps", start: "top 65%", end: "bottom 65%", scrub: true } });
  $$(".step").forEach((s) => ScrollTrigger.create({
    trigger: s, start: "top 65%",
    onEnter: () => s.classList.add("on"),
    onLeaveBack: () => s.classList.remove("on")
  }));

  gsap.from(".map path", { scale: 0.6, opacity: 0, transformOrigin: "center", stagger: 0.15, duration: 0.8, ease: "back.out(1.6)",
    scrollTrigger: { trigger: ".map", start: "top 80%", once: true } });

  addEventListener("load", () => ScrollTrigger.refresh());
} else {
  $$(".step").forEach((s) => s.classList.add("on"));
}

/* Scroll progress */
const progress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $(".progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener("scroll", progress, { passive: true });

/* Navbar: sliding highlight and current section */
const ink = $(".ink");
const links = $$(".links a");
function moveInk(a) {
  ink.style.opacity = a ? 1 : 0;
  if (a) { ink.style.width = a.offsetWidth + "px"; ink.style.translate = a.offsetLeft + "px 0"; }
}
links.forEach((a) => a.addEventListener("pointerenter", () => moveInk(a)));
$(".links").addEventListener("pointerleave", () => moveInk($(".links a.active")));
const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
  const a = $(`.links a[href="#${en.target.id}"]`);
  if (a) a.classList.toggle("active", en.isIntersecting);
  moveInk($(".links a.active"));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach((s) => spy.observe(s));

/* Cursor glow and magnetic buttons (mouse only) */
if (matchMedia("(pointer: fine)").matches && !reduce) {
  const hero = $(".hero");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", e.clientX - r.left + "px");
    hero.style.setProperty("--my", e.clientY - r.top + "px");
  });
  $$(".btn").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.15}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
    });
    b.addEventListener("pointerleave", () => (b.style.translate = ""));
  });
}

/* Footer reveal */
if (window.gsap && window.ScrollTrigger && !reduce) {
  gsap.from(".giant", { yPercent: 45, ease: "none",
    scrollTrigger: { trigger: ".giant", start: "top bottom", end: "bottom bottom", scrub: true } });
}
