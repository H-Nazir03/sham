/* ==========================================================================
   motion.js — محرك الحركة (بلا مكتبات): ظهور عند التمرير، تقسيم العناوين،
   تقدّم مرتبط بالتمرير، عدّادات، ميلان ثلاثي الأبعاد، أزرار مغناطيسية،
   ضوء يتبع المؤشر، ومعاينة الصور عند المرور.
   كل شيء يحترم prefers-reduced-motion وزر «إيقاف الحركة».
   ========================================================================== */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  function off() { return reduce.matches || root.classList.contains("motion-off"); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var io = null, seen = typeof WeakSet !== "undefined" ? new WeakSet() : null;

  /* ---------- تقسيم الكلمات (لا تقسيم حروف: العربية متصلة) ---------- */
  function splitEl(el, cls, inner) {
    var text = el.getAttribute("data-text-src") || el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("data-text-src", text);
    var words = text.split(" ");
    var html = words.map(function (w, i) {
      var safe = w.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; });
      return inner
        ? '<span class="w"><span class="w-i" style="--wi:' + i + '">' + safe + "</span></span>"
        : '<span class="' + cls + '">' + safe + "</span>";
    }).join(" ");
    el.innerHTML = '<span class="sr">' + text + '</span><span aria-hidden="true">' + html + "</span>";
  }
  function splitAll() {
    $$("[data-split]").forEach(function (el) {
      if (el.querySelector(":scope > .sr")) return; // مقسّم سابقاً ولم تتغير الترجمة
      el.removeAttribute("data-text-src");
      splitEl(el, "w", true);
    });
    $$("[data-fill]").forEach(function (el) {
      if (el.querySelector(":scope > .sr")) return;
      el.removeAttribute("data-text-src");
      splitEl(el, "fw", false);
    });
  }

  /* ---------- ظهور عند التمرير ---------- */
  function reveal(el) {
    el.classList.add("is-in");
    var c = el.querySelector("[data-count-to]");
    if (c) countUp(c);
    if (el.matches("[data-count-to]")) countUp(el);
  }
  function observe() {
    if (!("IntersectionObserver" in window)) { $$("[data-reveal],[data-split],.constel,[data-count-to]").forEach(reveal); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting || en.boundingClientRect.top < 0) { reveal(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    }
    $$("[data-reveal],[data-split],.constel").forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      if (el.getAttribute("data-reveal") === "clip") return; // يُراقَب بحلقة التمرير: clip-path يجعل مساحته صفراً عند IO
      io.observe(el);
    });
  }

  /* ---------- عدّادات ---------- */
  function countUp(el) {
    if (el.dataset.animated === "1" || el.dataset.running === "1") return;
    var to = parseFloat(el.getAttribute("data-count-to"));
    if (isNaN(to)) return;
    var done = function () { el.textContent = to.toLocaleString("en-US"); el.dataset.animated = "1"; el.dataset.running = ""; };
    if (off()) { done(); return; }
    el.dataset.running = "1";
    var t0 = 0, dur = 2200;
    function step(now) {
      if (!t0) t0 = now;
      var p = clamp((now - t0) / dur, 0, 1), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = Math.round(to * e).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step); else done();
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }

  /* ---------- تقدّم مرتبط بالتمرير ---------- */
  var scrubs = [], parallax = [], steps = [], fills = [], clips = [], ticking = false;
  var lastProg = -1;
  function collect() {
    scrubs = $$("[data-scrub]");
    parallax = $$("[data-parallax]");
    steps = $$(".about .step");
    fills = $$("[data-fill]");
    clips = $$('[data-reveal="clip"]').filter(function (e) { return !e.classList.contains("is-in"); });
  }
  function update() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY;
    var max = document.documentElement.scrollHeight - vh;
    var prog = max > 0 ? clamp(y / max, 0, 1) : 0;
    if (prog !== lastProg) { root.style.setProperty("--prog", prog.toFixed(4)); lastProg = prog; }
    var header = document.getElementById("siteHeader");
    if (header) header.classList.toggle("is-solid", y > 24);

    if (clips.length) {
      clips = clips.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.9) { reveal(el); return false; }
        return true;
      });
    }

    scrubs.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = clamp((vh * 0.55 - r.top) / Math.max(1, r.height - vh * 0.2), 0, 1);
      el.style.setProperty("--p", p.toFixed(3));
    });

    if (!off()) {
      parallax.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var sp = parseFloat(el.getAttribute("data-parallax")) || 0.08;
        el.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * -sp).toFixed(1) + "px");
      });
    }

    // الخطوة الأقرب لمنتصف الشاشة
    if (steps.length) {
      var best = null, bd = 1e9;
      steps.forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var d = Math.abs(r.top + r.height / 2 - vh * 0.5);
        if (d < bd) { bd = d; best = s; }
      });
      steps.forEach(function (s) { s.classList.toggle("is-active", s === best); });
    }

    // تعبئة كلمات الجملة الختامية
    fills.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = clamp((vh * 0.9 - r.top) / (vh * 0.5), 0, 1);
      var words = el.querySelectorAll(".fw"), n = words.length;
      for (var i = 0; i < n; i++) words[i].classList.toggle("on", reduce.matches || p * (n + 1) > i + 0.5);
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  /* ---------- مؤشر: ميلان + ضوء + مغناطيس ---------- */
  var pending = null, tiltEl = null, raf2 = 0;
  function resetTilt(el) {
    if (!el) return;
    el.classList.remove("is-live");
    el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
  }
  function pointerFrame() {
    raf2 = 0;
    var e = pending; if (!e) return;
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var g = t.closest(".glass");
    if (g) {
      var r = g.getBoundingClientRect();
      g.style.setProperty("--mx", (e.clientX - r.left) + "px");
      g.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
    var tl = t.closest(".tilt");
    if (tl !== tiltEl) { resetTilt(tiltEl); tiltEl = tl; }
    if (tl && !off()) {
      var b = tl.getBoundingClientRect();
      var px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
      tl.classList.add("is-live");
      tl.style.setProperty("--ry", (px * 12).toFixed(2) + "deg");
      tl.style.setProperty("--rx", (-py * 10).toFixed(2) + "deg");
    }
    $$(".magnetic").forEach(function (m) {
      if (off()) { m.style.setProperty("--tx", "0px"); m.style.setProperty("--ty", "0px"); return; }
      var r2 = m.getBoundingClientRect();
      var dx = e.clientX - (r2.left + r2.width / 2), dy = e.clientY - (r2.top + r2.height / 2);
      var near = Math.abs(dx) < r2.width / 2 + 60 && Math.abs(dy) < r2.height / 2 + 60;
      m.style.setProperty("--tx", near ? (dx * 0.28).toFixed(1) + "px" : "0px");
      m.style.setProperty("--ty", near ? (dy * 0.38).toFixed(1) + "px" : "0px");
    });
  }
  function onPointer(e) {
    if (e.pointerType === "touch" || !fine.matches) return;
    pending = e;
    if (!raf2) raf2 = requestAnimationFrame(pointerFrame);
    peekMove(e);
  }

  /* ---------- معاينة صور التدريبات المجانية ---------- */
  var peek = null, peekImg = null, peekSrc = "";
  function peekMove(e) {
    if (!peek) { peek = document.getElementById("peek"); peekImg = peek && peek.querySelector("img"); }
    if (!peek) return;
    var l = e.target.closest ? e.target.closest(".star-link[data-img]") : null;
    if (!l || off()) { peek.classList.remove("is-on"); return; }
    var src = l.getAttribute("data-img");
    if (src !== peekSrc) { peekSrc = src; peekImg.src = src; peekImg.onerror = function () { peek.classList.remove("is-on"); }; }
    var w = 280, h = 210, x = e.clientX + 28, y = e.clientY - h / 2;
    if (x + w > window.innerWidth - 12) x = e.clientX - w - 28;
    y = clamp(y, 12, window.innerHeight - h - 12);
    peek.style.setProperty("--px", x + "px"); peek.style.setProperty("--py", y + "px");
    peek.classList.add("is-on");
  }

  function init() {
    splitAll();
    collect();
    observe();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    document.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerout", function (e) {
      if (!e.relatedTarget) { resetTilt(tiltEl); tiltEl = null; if (peek) peek.classList.remove("is-on"); }
    });
    update();
  }

  /* بعد إعادة التصيير (لغة / تصفية) */
  function refresh() {
    splitAll();
    collect();
    observe();
    update();
  }

  window.ShamMotion = { init: init, refresh: refresh, update: update };
})();
