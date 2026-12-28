// ---------- App links ----------
// Every Sign in / Get started / Create an account link carries data-app-link and is written with
// the web app's address. app.ratiohealthapp.com isn't live yet (it doesn't resolve), so until it
// is, those links open the App Store instead — no button on the site leads nowhere. When the web
// app ships, set WEB_APP_LIVE to true and the links go back to their written address.
const WEB_APP_LIVE = false;
const APP_STORE_URL = "https://apps.apple.com/us/app/rati%C5%8D-ai-calorie-tracker/id6790632661";
if (!WEB_APP_LIVE) {
  document.querySelectorAll("a[data-app-link]").forEach((a) => {
    a.href = APP_STORE_URL;
    a.target = "_blank";
    a.rel = "noopener";
  });
  // Sentences that send people to the web app's address (account deletion, support, the FAQ) are
  // marked data-web-only and stay hidden until there is something at that address.
  document.querySelectorAll("[data-web-only]").forEach((el) => { el.hidden = true; });
}

// ---------- Nav: scrolled state, and dark-over-hero → light below it ----------
const nav = document.getElementById("nav");
const hero = document.querySelector(".hero");
if (nav) {
  const startsDark = nav.classList.contains("nav-dark");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 8);
    if (startsDark && hero) {
      const pastHero = y > hero.offsetHeight - nav.offsetHeight - 120;
      nav.classList.toggle("nav-dark", !pastHero);
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

// ---------- Scroll reveal ----------
const revealEls = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("in-view"));
}

// ---------- Mobile nav menu ----------
const navToggle = document.querySelector(".nav-toggle");
const mobileMenu = document.getElementById("mobile-menu");

function closeMobileMenu() {
  if (!navToggle || !mobileMenu) return;
  mobileMenu.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
}

if (navToggle && mobileMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });
  mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMobileMenu));
  document.addEventListener("click", (e) => {
    if (!mobileMenu.classList.contains("open")) return;
    if (!mobileMenu.contains(e.target) && !navToggle.contains(e.target)) closeMobileMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMobileMenu();
  });
}

// ---------- Hero: rotating sport photos ----------
const heroEl = document.querySelector(".hero");
const slides = heroEl ? [...heroEl.querySelectorAll(".hero-media .slide")] : [];
const ticks = heroEl ? [...heroEl.querySelectorAll(".tick-item")] : [];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SLIDE_MS = 6500;

if (slides.length) {
  heroEl.style.setProperty("--slide-ms", SLIDE_MS + "ms");
  let current = 0;
  let timer = null;
  let visible = true;

  // Only the first photo loads with the page; the rest load just before they're shown.
  const load = (i) => {
    const img = slides[i] && slides[i].querySelector("img[data-src]");
    if (img) { img.src = img.dataset.src; img.removeAttribute("data-src"); }
  };

  const show = (i) => {
    load(i);
    load((i + 1) % slides.length);
    slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
    ticks.forEach((t, k) => {
      t.classList.toggle("is-active", k === i);
      t.classList.toggle("is-done", k < i);
      t.setAttribute("aria-pressed", String(k === i));
      // restart the progress bar animation
      const bar = t.querySelector(".bar i");
      if (bar && k === i) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
    });
    current = i;
    // On narrow screens the ticker scrolls sideways; keep the active sport in view.
    const ticker = ticks[i] && ticks[i].parentElement;
    if (ticker && ticker.scrollWidth > ticker.clientWidth) {
      const t = ticks[i];
      ticker.scrollTo({ left: t.offsetLeft - (ticker.clientWidth - t.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  const schedule = () => {
    clearTimeout(timer);
    if (reduceMotion || !visible || document.hidden) return;
    timer = setTimeout(() => { show((current + 1) % slides.length); schedule(); }, SLIDE_MS);
  };

  ticks.forEach((t, i) => t.addEventListener("click", () => { show(i); schedule(); }));
  show(0);
  if (!reduceMotion) {
    // Warm the second photo once the page has settled.
    window.addEventListener("load", () => load(1));
    schedule();
  }

  // Pause when the hero is off screen or the tab is in the background.
  const setPaused = (paused) => { heroEl.classList.toggle("paused", paused); if (paused) clearTimeout(timer); else schedule(); };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; setPaused(!visible); }, { threshold: 0.15 }).observe(heroEl);
  }
  document.addEventListener("visibilitychange", () => setPaused(document.hidden || !visible));
}

// ---------- Moving strip of app screens ----------
// The track is duplicated once so the CSS loop (translateX -50%) is seamless.
document.querySelectorAll("[data-marquee] .marquee-track").forEach((track) => {
  [...track.children].forEach((child) => {
    const copy = child.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("img").forEach((img) => (img.alt = ""));
    track.appendChild(copy);
  });
});
