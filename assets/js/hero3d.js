/* ==========================================================================
   hero3d.js — كرة المعرفة ثلاثية الأبعاد (Canvas 2D بإسقاط منظوري يدوي، بلا مكتبات)
   • الألوان تُقرأ من متغيرات tokens.css (--sphere-dot / --sphere-line / --sphere-hot)
   • تتوقف عند الخروج من الشاشة أو إخفاء التبويب أو زر إيقاف الحركة
   • مع prefers-reduced-motion تُرسم لقطة واحدة ثابتة
   ========================================================================== */
(function () {
  "use strict";
  var cv = document.getElementById("heroCanvas");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0;
  var N = 0, pts = [], links = [], rings = [];
  var col = { dot: "#fff", line: "#fff", hot: "#fff" };
  var rotY = 0.6, rotX = -0.35, tx = 0, ty = 0, mx = 0, my = 0, scrollRot = 0;
  var running = false, visible = true, last = 0, raf = 0;

  function readColors() {
    var s = getComputedStyle(root);
    col.dot = s.getPropertyValue("--sphere-dot").trim() || col.dot;
    col.line = s.getPropertyValue("--sphere-line").trim() || col.line;
    col.hot = s.getPropertyValue("--sphere-hot").trim() || col.hot;
  }

  function build() {
    N = window.innerWidth < 700 ? 230 : 380;
    pts = []; links = []; rings = [];
    var ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
      pts.push({ x: Math.cos(th) * r, y: y, z: Math.sin(th) * r, hot: i % 17 === 0 });
    }
    var th2 = window.innerWidth < 700 ? 0.3 : 0.2; // عتبة الجوار
    for (var a = 0; a < N; a++) {
      var cnt = 0;
      for (var b = a + 1; b < N && cnt < 3; b++) {
        var dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y, dz = pts[a].z - pts[b].z;
        if (dx * dx + dy * dy + dz * dz < th2 * th2) { links.push([a, b]); cnt++; }
      }
    }
    rings = [
      { tilt: 0.35, roll: 0.0, k: 1.32, sat: 0, spd: 0.00028 },
      { tilt: 1.15, roll: 0.7, k: 1.55, sat: 1, spd: -0.0002 },
      { tilt: -0.55, roll: -0.9, k: 1.78, sat: 2, spd: 0.00016 }
    ];
  }

  function resize() {
    var r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var narrow = window.innerWidth <= 900;
    cx = narrow ? W * 0.5 : W * 0.5;
    cy = narrow ? H * 0.52 : H * 0.5;
    R = Math.min(W * (narrow ? 0.34 : 0.26), H * 0.34);
    build();
    draw(0);
  }

  function proj(x, y, z) {
    // دوران حول Y ثم X
    var cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);
    var x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
    var y1 = y * cX - z1 * sX, z2 = y * sX + z1 * cX;
    var f = 1 / (1 - z2 * 0.22);
    return [cx + x1 * R * f, cy + y1 * R * f, z2, f];
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    var P = new Array(N), i, p;
    for (i = 0; i < N; i++) { p = pts[i]; P[i] = proj(p.x, p.y, p.z); }

    // خطوط الشبكة (3 دفعات حسب العمق)
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = col.line;
    for (var band = 0; band < 3; band++) {
      ctx.globalAlpha = [0.1, 0.22, 0.4][band];
      ctx.beginPath();
      for (i = 0; i < links.length; i++) {
        var A = P[links[i][0]], B = P[links[i][1]], d = (A[2] + B[2]) / 2;
        var bnd = d < -0.25 ? 0 : d < 0.35 ? 1 : 2;
        if (bnd !== band) continue;
        ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
      }
      ctx.stroke();
    }

    // نقاط الكرة
    for (i = 0; i < N; i++) {
      p = P[i];
      var k = (p[2] + 1) / 2;
      ctx.globalAlpha = 0.18 + 0.82 * k;
      ctx.fillStyle = pts[i].hot ? col.hot : col.dot;
      var s = (pts[i].hot ? 1.5 : 0.8) + 1.7 * k;
      ctx.beginPath(); ctx.arc(p[0], p[1], s * p[3], 0, 6.2832); ctx.fill();
    }

    // المدارات والأقمار
    for (var r = 0; r < rings.length; r++) {
      var rg = rings[r], seg = 90, prev = null;
      var ang0 = t * rg.spd;
      ctx.lineWidth = 1;
      ctx.strokeStyle = r === 1 ? col.hot : col.dot;
      for (var j = 0; j <= seg; j++) {
        var a = (j / seg) * 6.2832;
        var X = Math.cos(a) * rg.k, Z = Math.sin(a) * rg.k, Y = 0;
        // إمالة المدار
        var y2 = Y * Math.cos(rg.tilt) - Z * Math.sin(rg.tilt), z2 = Y * Math.sin(rg.tilt) + Z * Math.cos(rg.tilt);
        var x3 = X * Math.cos(rg.roll) - y2 * Math.sin(rg.roll), y3 = X * Math.sin(rg.roll) + y2 * Math.cos(rg.roll);
        var q = proj(x3, y3, z2);
        if (prev) {
          ctx.globalAlpha = 0.12 + 0.5 * ((q[2] + rg.k) / (2 * rg.k));
          ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        }
        prev = q;
      }
      // القمر
      var sa = ang0 * 40 + r * 2.1;
      var sx = Math.cos(sa) * rg.k, sz = Math.sin(sa) * rg.k;
      var sy2 = -sz * Math.sin(rg.tilt), sz2 = sz * Math.cos(rg.tilt);
      var sx3 = sx * Math.cos(rg.roll) - sy2 * Math.sin(rg.roll), sy3 = sx * Math.sin(rg.roll) + sy2 * Math.cos(rg.roll);
      var sp = proj(sx3, sy3, sz2);
      ctx.globalAlpha = 1; ctx.fillStyle = col.hot;
      ctx.beginPath(); ctx.arc(sp[0], sp[1], 4.2 * sp[3], 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(sp[0], sp[1], 10 * sp[3], 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    var dt = Math.min(48, now - (last || now)); last = now;
    tx += (mx - tx) * 0.05; ty += (my - ty) * 0.05;
    rotY += dt * 0.00014;
    var targetY = rotY + tx * 0.9 + scrollRot, targetX = -0.35 + ty * 0.5;
    var saveY = rotY; rotY = targetY; rotX = targetX;
    draw(now);
    rotY = saveY;
    raf = requestAnimationFrame(frame);
  }

  function shouldRun() {
    return visible && !document.hidden && !reduce.matches && !root.classList.contains("motion-off");
  }
  function sync() {
    var go = shouldRun();
    if (go && !running) { running = true; last = 0; raf = requestAnimationFrame(frame); }
    else if (!go && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; draw(0); }
  }

  function bind() {
    readColors(); resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(cv.parentNode);
    else window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }).observe(cv);
    }
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    window.addEventListener("scroll", function () { scrollRot = window.scrollY * 0.0016; }, { passive: true });
    sync();
  }

  window.ShamHero = { sync: sync, refreshColors: function () { readColors(); if (!running) draw(0); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind); else bind();
})();
