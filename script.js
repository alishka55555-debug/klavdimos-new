/* KLAVDIMOS — hero interactions */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const fine = window.matchMedia("(pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hero = $(".hero");
  requestAnimationFrame(() => hero && hero.classList.add("is-in"));

  /* reveal blocks on scroll */
  const blocks = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    blocks.forEach((el) => io.observe(el));
  } else {
    blocks.forEach((el) => el.classList.add("is-in"));
  }

  const bar = $(".bar");
  const onScroll = () => bar && bar.classList.toggle("is-stuck", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* подсветка активного раздела в меню */
  const navLinks = $$(".nav a");
  if (navLinks.length && "IntersectionObserver" in window) {
    const targets = navLinks
      .map((a) => ({ id: (a.getAttribute("href") || "").slice(1), a }))
      .filter((x) => x.id && document.getElementById(x.id));
    const setActive = (id) => {
      navLinks.forEach((a) => a.classList.toggle("is-active", (a.getAttribute("href") || "") === "#" + id));
    };
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-38% 0px -58% 0px" });
    targets.forEach((t) => spy.observe(document.getElementById(t.id)));
  }

  if (fine && !reduce) {
    const dot = $("#cursor");
    const ring = $("#ring");
    if (dot && ring) {
      document.documentElement.classList.add("has-cursor");
      let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
      window.addEventListener("pointermove", (e) => {
        x = e.clientX; y = e.clientY;
        if (!document.documentElement.classList.contains("cursor-on")) {
          rx = x; ry = y;
          document.documentElement.classList.add("cursor-on");
        }
      }, { passive: true });

      const loop = () => {
        rx += (x - rx) * 0.16;
        ry += (y - ry) * 0.16;
        dot.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
        ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);

      document.addEventListener("pointerover", (e) => {
        const t = e.target;
        if (!(t instanceof Element)) return;
        ring.classList.toggle("is-link", !!t.closest("a, button"));
      });
    }

    $$(".btn, .pill, .nav a").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = `translate3d(${dx * 7}px,${dy * 5}px,0)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- просмотр работы ---------- */
  const viewer = $("#viewer");
  if (viewer) {
    const vImg = $("#viewerImg");
    const vTitle = $("#viewerTitle");
    const vPlace = $("#viewerPlace");
    const closeBtn = $("#viewerClose");
    const prevBtn = $("#viewerPrev");
    const nextBtn = $("#viewerNext");
    const summary = $("#viewerSummary");
    const controls = $("#viewerControls");
    const count = $("#viewerCount");
    let opener;
    let list = [];
    let idx = 0;

    const render = () => {
      vImg.src = list[idx];
      vImg.alt = idx === 0 ? $("img", opener).alt : `${vTitle.textContent} — кадр ${idx + 1}`;
      count.textContent = `${idx + 1} из ${list.length}`;
    };

    const open = (btn) => {
      list = (btn.dataset.images || "").split(",").filter(Boolean);
      if (!list.length) return;
      idx = 0;
      vTitle.textContent = btn.dataset.title || "";
      vPlace.textContent = btn.dataset.place || "";
      opener = btn;
      summary.textContent = btn.dataset.summary || "";
      summary.hidden = !summary.textContent;
      controls.hidden = list.length < 2;
      render();
      viewer.showModal();
      document.body.classList.add("is-locked");
    };

    const close = () => {
      viewer.close();
      document.body.classList.remove("is-locked");
      opener.focus();
      vImg.removeAttribute("src");
    };

    const step = (dir) => {
      if (list.length < 2) return;
      idx = (idx + dir + list.length) % list.length;
      render();
    };

    $$(".work-card__plate").forEach((btn) => btn.addEventListener("click", () => open(btn)));
    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));
    viewer.addEventListener("click", (e) => { if (e.target === viewer) close(); });
    viewer.addEventListener("cancel", (e) => {
      e.preventDefault();
      close();
    });
    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
    });
  }
})();
/* =========================================================
   КНОПКА «НАВЕРХ»
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (!scrollTopBtn) return;

  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('is-visible', window.scrollY > 500);
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});