/* ==========================================================================
   sky.js — سماء خلفية خفيفة (≈140 نجمة، Canvas واحد ثابت خلف الصفحة)
   تومض ببطء وتنزاح مع التمرير بعمق مختلف؛ تتوقف مع إيقاف الحركة أو إخفاء التبويب.
   اللون من --star-color في tokens.css
   ========================================================================== */
(function () {
  "use strict";
  var cv = document.getElementById("skyBg");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var W = 0, H = 0, stars = [], color = "#fff", raf = 0, running = false;

  function readColor() { color = getComputedStyle(root).getPropertyValue("--star-color").trim() || color; }
  function build() {
    var n = window.innerWidth < 700 ? 70 : 140;
    stars = [];
    for (var i = 0; i < n; i++) stars.push({ x: Math.random(), y: Math.random(), z: 0.25 + Math.random() * 0.75, p: Math.random() * 6.28, s: 0.4 + Math.random() * 1.1 });
  }
  function resize() {
    var dpr = 1;
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    build(); draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    var sy = window.scrollY;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = ((s.y * H - sy * s.z * 0.12) % H + H) % H;
      ctx.globalAlpha = (0.25 + 0.55 * s.z) * (0.55 + 0.45 * Math.sin(t * 0.0008 * s.s + s.p));
      var d = 0.8 + s.z * 1.4;
      ctx.fillRect(s.x * W, y, d, d);
    }
    ctx.globalAlpha = 1;
  }
  function frame(now) { raf = 0; if (!running) return; draw(now); raf = requestAnimationFrame(frame); }
  function sync() {
    var go = !document.hidden && !reduce.matches && !root.classList.contains("motion-off");
    if (go && !running) { running = true; raf = requestAnimationFrame(frame); }
    else if (!go && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; draw(0); }
  }
  function init() {
    readColor(); resize(); sync();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    window.addEventListener("scroll", function () { if (!running) draw(0); }, { passive: true });
  }
  window.ShamSky = { sync: sync, refreshColors: function () { readColor(); if (!running) draw(0); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
