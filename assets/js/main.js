/* ==========================================================================
   main.js — الترجمة، توليد المحتوى من data.js، الوضع الفاتح/الداكن، التنقل،
   التصفية، الشريط الأفقي، لوحات الخدمات
   ========================================================================== */
(function () {
  "use strict";

  var D = window.SITE_DATA;
  var I = window.I18N;
  var root = document.documentElement;
  var state = { lang: root.lang === "en" ? "en" : "ar", filter: "all" };
  var pendingLinks = [];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- أدوات ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function t(key, vars) {
    var s = (I[state.lang] && I[state.lang][key]) || (I.ar && I.ar[key]) || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function L(obj) { return obj[state.lang] || obj.ar; }
  function icon(id, cls) {
    return '<svg class="ico ' + (cls || "") + '" aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>';
  }
  function initial(name) { return esc(String(name).trim().charAt(0).toUpperCase()); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  /* ---------- الصور مع بديل عند التعذر ---------- */
  function imgTag(src, alt, eager) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '" ' +
      (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
  }
  function setMedia(el, src, alt, eager) {
    if (!el) return;
    el.classList.remove("is-fallback", "is-loaded");
    el.innerHTML = imgTag(src, alt, eager);
    watchImg($("img", el));
  }
  function fail(img) {
    var box = img.closest(".media");
    if (box) box.classList.add("is-fallback");
    img.remove();
  }
  function watchImg(img) {
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth === 0) fail(img); else markLoaded(img);
      return;
    }
    img.addEventListener("load", function () { markLoaded(img); }, { once: true });
    img.addEventListener("error", function () { fail(img); }, { once: true });
  }
  function markLoaded(img) {
    var box = img.closest(".media");
    if (box) box.classList.add("is-loaded");
  }

  function isLive(link) { return typeof link === "string" && link.trim() !== ""; }
  function notePending(what) { pendingLinks.push(what); }

  /* ---------- الشعار: مكان فارغ، يظهر الملف تلقائياً عند وضعه ---------- */
  function initLogo() {
    $$("[data-logo-slot]").forEach(function (slot) {
      if (slot.dataset.ready) return;
      slot.dataset.ready = "1";
      var img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.onload = function () { slot.appendChild(img); slot.classList.add("has-logo"); };
      img.src = D.logo;
    });
  }

  /* ---------- الترجمة ---------- */
  function applyI18n() {
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    document.title = t("meta.title");
    var md = $('meta[name="description"]');
    if (md) md.setAttribute("content", t("meta.desc"));
    var og = $('meta[property="og:title"]');
    if (og) og.setAttribute("content", t("meta.title"));
    var brand = $(".brand");
    if (brand) brand.setAttribute("aria-label", t("brand.name"));
  }

  function setLang(lang, persist) {
    state.lang = lang;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    if (persist) { try { localStorage.setItem("sham-lang", lang); } catch (e) {} }
    applyI18n();
    renderAll();
    syncMotionLabel();
    if (window.ShamMotion) window.ShamMotion.refresh();
    updateCarousel();
  }

  /* ---------- التصيير ---------- */
  function renderHero() {
    var total = D.paid.length + D.free.length;
    $("#heroCount").innerHTML = "<strong>" + total + "</strong>" + esc(t("hero.count", { free: D.free.length }));
    $$("[data-count-text]").forEach(function (el) {
      var n = D[el.getAttribute("data-count-text")].length;
      el.textContent = t("avail.count", { n: n });
    });
    /* أسماء حقيقية من البيانات تدور حول الكرة */
    var ids = ["ai", "excel", "powerbi", "english", "montage"];
    $("#orbitChips").innerHTML = ids.map(function (id) {
      var it = byId(D.paid, id);
      return it ? "<li>" + esc(L(it.name)) + "</li>" : "";
    }).join("");
    /* الشريط المتحرك: مجموعتان متطابقتان لحلقة بلا فواصل */
    function row(list, el) {
      var one = list.map(function (it) { return '<span class="chip-item">' + esc(L(it.name)) + "</span>"; }).join("");
      el.innerHTML = '<div class="marquee-set" style="display:contents">' + one + "</div>" +
        '<div class="marquee-set" style="display:contents" aria-hidden="true">' + one + "</div>";
    }
    row(D.paid, $("#marqueeA"));
    row(D.free, $("#marqueeB"));
  }

  function renderPaid() {
    var ul = $("#paidList");
    ul.innerHTML = D.paid.map(function (it, i) {
      var name = L(it.name);
      var live = isLive(it.link);
      var body =
        '<span class="media" data-initial="' + initial(name) + '">' + imgTag(it.image, "") + "</span>" +
        '<span class="card-body"><span class="card-name">' + esc(name) + "</span>" +
        '<span class="card-go ' + (live ? "" : "is-soon") + '">' +
        (live ? esc(t("paid.join")) + icon("i-out", "ico-dir") : esc(t("pending"))) + "</span></span>";
      var card = live
        ? '<a class="card glass tilt" href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer">' + body + "</a>"
        : '<div class="card glass tilt is-pending" aria-disabled="true" role="group" aria-label="' + esc(name + " — " + t("pending")) + '">' + body + "</div>";
      if (!live) notePending("paid/" + it.id);
      return '<li class="car-item" data-reveal="up" style="--d:' + Math.min(i, 5) * 70 + '">' + card + "</li>";
    }).join("");
    $$(".media img", ul).forEach(watchImg);
  }

  function renderFreeFilters() {
    var box = $("#freeFilters");
    var cats = [{ id: "all" }].concat(D.freeCategories);
    box.innerHTML = cats.map(function (c) {
      var on = c.id === state.filter;
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + on + '">' +
        esc(c.id === "all" ? t("free.all") : c[state.lang]) + "</button>";
    }).join("");
  }

  function renderFree() {
    var sky = $("#freeGrid");
    var shown = 0;
    var cats = D.freeCategories.filter(function (c) { return state.filter === "all" || c.id === state.filter; });
    sky.className = "sky" + (cats.length === 1 ? " is-one" : "");
    sky.innerHTML = cats.map(function (c, ci) {
      var items = D.free.filter(function (it) { return it.cat === c.id; });
      shown += items.length;
      return '<section class="constel glass" style="--d:' + ci * 120 + '" aria-labelledby="cat-' + c.id + '">' +
        '<h3 class="constel-title" id="cat-' + c.id + '">' + esc(c[state.lang]) + "</h3>" +
        '<ul class="stars">' + items.map(function (it, i) {
          var name = L(it.name), live = isLive(it.link);
          var inner =
            '<span class="star-thumb media" data-initial="' + initial(name) + '">' + imgTag(it.image, "") + "</span>" +
            '<span class="star-name">' + esc(name) + "</span>" +
            (live ? icon("i-out", "ico-dir") : '<span class="star-soon">' + esc(t("pending")) + "</span>");
          var d = ' style="--d:' + (ci * 120 + 200 + i * 80) + '" data-img="' + esc(it.image) + '"';
          if (live) return '<li><a class="star-link"' + d + ' href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(name + " — " + t("free.join")) + '">' + inner + "</a></li>";
          notePending("free/" + it.id);
          return '<li><div class="star-link is-pending"' + d + ' aria-disabled="true" role="group" aria-label="' + esc(name + " — " + t("pending")) + '">' + inner + "</div></li>";
        }).join("") + "</ul></section>";
    }).join("");
    $$(".star-thumb img", sky).forEach(watchImg);
    $("#freeStatus").textContent = t("free.shown", { n: shown, total: D.free.length });
  }

  function renderServices() {
    var ul = $("#servicesList");
    ul.innerHTML = D.services.map(function (s, i) {
      var name = L(s.name);
      var href = isLive(s.link) ? s.link : "#contact";
      var ext = isLive(s.link);
      return '<li class="panel' + (i === 0 ? " is-active" : "") + '" data-reveal="up" style="--d:' + i * 100 + '">' +
        '<span class="media" data-initial="' + initial(name) + '">' + imgTag(s.image, "") + "</span>" +
        '<div class="panel-text"><h3 class="panel-name">' + esc(name) + "</h3>" +
        '<a class="btn btn--primary" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
        esc(t("services.ask")) + icon("i-arrow", "ico-dir") + "</a></div></li>";
    }).join("");
    $$(".media img", ul).forEach(watchImg);
    setActivePanel(0);
  }

  function setActivePanel(idx) {
    var ul = $("#servicesList"), ps = $$(".panel", ul);
    if (!ps.length) return;
    ps.forEach(function (p, i) { p.classList.toggle("is-active", i === idx); });
    ul.style.gridTemplateColumns = ps.map(function (_, i) { return i === idx ? "2.8fr" : "1fr"; }).join(" "); /* تبديل فوري: الحركة على الصورة والزر */
  }

  function renderJobs() {
    setMedia($("#jobsPhoto"), D.jobs.image, t("jobs.alt"));
    $("#jobChannels").innerHTML = D.jobs.channels.map(function (c) {
      var name = L(c.name);
      var inner = '<span class="channel-ico">' + icon("b-" + c.id) + "</span>" +
        '<span class="channel-name">' + esc(t("jobs.follow", { name: name })) + "</span>" +
        (isLive(c.link) ? icon("i-out", "ico-dir channel-go") : '<span class="channel-soon">' + esc(t("pending")) + "</span>");
      if (isLive(c.link)) {
        return '<li><a class="channel" href="' + esc(c.link) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a></li>";
      }
      notePending("jobs/" + c.id);
      return '<li><div class="channel is-pending" aria-disabled="true" role="group">' + inner + "</div></li>";
    }).join("");
  }

  function renderSocial() {
    $("#socialList").innerHTML = D.social.map(function (s, i) {
      var name = L(s.name);
      var inner = '<span class="social-ico">' + icon("b-" + s.id) + '</span><span class="social-name">' + esc(name) + "</span>" +
        (isLive(s.link) ? "" : '<span class="social-soon">' + esc(t("pending")) + "</span>");
      var d = ' data-reveal="up" style="--d:' + i * 80 + '"';
      if (isLive(s.link)) {
        return "<li" + d + '><a class="social-link" href="' + esc(s.link) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a></li>";
      }
      notePending("social/" + s.id);
      return "<li" + d + '><div class="social-link is-pending" aria-disabled="true" role="group">' + inner + "</div></li>";
    }).join("");

    $("#footerSocial").innerHTML = D.social.map(function (s) {
      var name = L(s.name);
      if (isLive(s.link)) {
        return '<li><a href="' + esc(s.link) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(name) + '">' + icon("b-" + s.id) + "</a></li>";
      }
      return '<li><span class="is-pending" role="img" aria-label="' + esc(name + " — " + t("pending")) + '">' + icon("b-" + s.id) + "</span></li>";
    }).join("");
  }

  function renderContact() {
    var c = D.contact, html = "";
    if (isLive(c.phone)) {
      html += '<a class="btn btn--primary" href="tel:' + esc(c.phone.replace(/\s+/g, "")) + '">' + icon("i-phone") +
        "<span>" + esc(t("contact.call")) + '</span><bdi class="phone-num" dir="ltr">' + esc(c.phone) + "</bdi></a>";
    } else {
      notePending("contact/phone");
      html += '<div class="btn btn--off" aria-disabled="true" role="group">' + icon("i-phone") +
        "<span>" + esc(t("contact.callPending")) + "</span></div>";
    }
    [["whatsapp", "WhatsApp", "واتساب"], ["telegram", "Telegram", "تيليجرام"]].forEach(function (p) {
      if (isLive(c[p[0]])) {
        html += '<a class="btn btn--ghost" href="' + esc(c[p[0]]) + '" target="_blank" rel="noopener noreferrer">' +
          icon("b-" + p[0]) + "<span>" + esc(t("contact.chat", { name: state.lang === "ar" ? p[2] : p[1] })) + "</span></a>";
      }
    });
    $("#contactActions").innerHTML = html;
    $("#footerContact").innerHTML = isLive(c.phone)
      ? '<a href="tel:' + esc(c.phone.replace(/\s+/g, "")) + '" dir="ltr">' + esc(c.phone) + "</a>" : "";
  }

  function renderAchievements() {
    $("#achDate").textContent = D.achievements.date;
    $("#achDate").setAttribute("datetime", D.achievements.date.replace(/\//g, "-"));
    var b = $("#countB"), e = $("#countE");
    b.setAttribute("data-count-to", String(D.achievements.beneficiaries));
    e.setAttribute("data-count-to", String(D.achievements.employed));
    if (!b.dataset.animated && !b.dataset.running) b.textContent = D.achievements.beneficiaries.toLocaleString("en-US");
    if (!e.dataset.animated && !e.dataset.running) e.textContent = D.achievements.employed.toLocaleString("en-US");
  }

  /* ---------- مناطق التغطية: خريطة SVG من الإحداثيات ---------- */
  var MAP = { lon0: 25.5, lon1: 43.5, lat0: 32.0, lat1: 42.6, w: 1000 };
  MAP.k = MAP.w / (MAP.lon1 - MAP.lon0);
  MAP.ky = MAP.k / Math.cos(37.3 * Math.PI / 180);
  MAP.h = Math.round((MAP.lat1 - MAP.lat0) * MAP.ky);
  function px(lon, lat) { return [(lon - MAP.lon0) * MAP.k, (MAP.lat1 - lat) * MAP.ky]; }

  function renderCoverage() {
    var C = D.coverage, stage = $("#mapStage"), list = $("#cityList");
    if (!C || !stage) return;
    var g = "";
    for (var lo = 26; lo <= 43; lo += 2) { var a = px(lo, MAP.lat1), b = px(lo, MAP.lat0); g += '<line x1="' + a[0] + '" y1="0" x2="' + b[0] + '" y2="' + MAP.h + '"/>'; }
    for (var la = 33; la <= 42; la += 1) { var c = px(MAP.lon0, la); g += '<line x1="0" y1="' + c[1] + '" x2="' + MAP.w + '" y2="' + c[1] + '"/>'; }
    function poly(id) { return C.shapes[id].map(function (p) { var q = px(p[0], p[1]); return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "); }
    var routes = C.routes.map(function (r, i) {
      var a = px(C.cities[r[0]].lon, C.cities[r[0]].lat), b = px(C.cities[r[1]].lon, C.cities[r[1]].lat);
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      var nx = dy / len, ny = -dx / len; if (ny > 0) { nx = -nx; ny = -ny; }
      var bow = Math.min(90, len * 0.28);
      return '<path class="route" pathLength="1" style="--i:' + i + '" d="M' + a[0].toFixed(1) + " " + a[1].toFixed(1) + " Q" + (mx + nx * bow).toFixed(1) + " " + (my + ny * bow).toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1) + '"/>';
    }).join("");
    var marks = "", labels = "", n = 0;
    Object.keys(C.cities).forEach(function (id) {
      var ct = C.cities[id], p = px(ct.lon, ct.lat);
      marks += '<g class="pin" data-city="' + id + '" style="--i:' + n + '" transform="translate(' + p[0].toFixed(1) + " " + p[1].toFixed(1) + ')"><circle class="pin-ring" r="9"/><circle class="pin-ring pin-ring--2" r="9"/><circle class="pin-core" r="6"/></g>';
      labels += '<span class="pin-label pin-label--' + ct.label + '" data-city="' + id + '" style="left:' + (p[0] / MAP.w * 100).toFixed(2) + "%;top:" + (p[1] / MAP.h * 100).toFixed(2) + "%;--i:" + n + '">' + esc(L(ct.name)) + "</span>";
      n++;
    });
    stage.style.aspectRatio = MAP.w + " / " + MAP.h;
    stage.innerHTML = '<svg viewBox="0 0 ' + MAP.w + " " + MAP.h + '" role="img" aria-label="' + esc(t("coverage.map")) + '">' +
      '<g class="graticule">' + g + "</g>" +
      '<polygon class="land land--tr" points="' + poly("tr") + '"/><polygon class="land land--sy" points="' + poly("sy") + '"/>' +
      '<g class="routes">' + routes + "</g>" + marks + "</svg>" + labels;
    list.innerHTML = C.countries.map(function (co, ci) {
      return '<div class="country" data-reveal="up" style="--d:' + (ci * 140) + '"><h3 class="country-name">' + esc(L(co.name)) + "</h3><ul>" +
        co.cities.map(function (id) { return '<li><button type="button" class="city" data-city="' + id + '">' + esc(L(C.cities[id].name)) + "</button></li>"; }).join("") + "</ul></div>";
    }).join("");
    function hot(id, on) { $$('[data-city="' + id + '"]', $("#coverage")).forEach(function (e) { e.classList.toggle("is-hot", on); }); }
    $$("[data-city]", $("#coverage")).forEach(function (e) {
      var id = e.getAttribute("data-city");
      e.addEventListener("pointerenter", function () { hot(id, true); });
      e.addEventListener("pointerleave", function () { hot(id, false); });
      e.addEventListener("focus", function () { hot(id, true); });
      e.addEventListener("blur", function () { hot(id, false); });
    });
  }

  /* ---------- آراء المتدربين (من data.js؛ الحالية تجريبية وموسومة بذلك) ---------- */
  var QUOTE = '<svg class="quote-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M26 14H12a4 4 0 0 0-4 4v16a4 4 0 0 0 4 4h10c0 8-4 12-10 12v6c12 0 18-8 18-20V18a4 4 0 0 0-4-4zm30 0H42a4 4 0 0 0-4 4v16a4 4 0 0 0 4 4h10c0 8-4 12-10 12v6c12 0 18-8 18-20V18a4 4 0 0 0-4-4z"/></svg>';
  function renderVoices() {
    var list = $("#voicesList"), items = D.testimonials || [];
    if (!list) return;
    var empty = !items.length;
    $("#voicesDemo").hidden = empty || !D.testimonialsDemo;
    $("#voicesCtl").hidden = empty;
    $("#voicesBarWrap").hidden = empty;
    if (empty) {
      list.innerHTML = '<li class="voice-empty glass">' + QUOTE + "<p>" + esc(t("voices.empty")) + "</p></li>";
      return;
    }
    list.innerHTML = items.map(function (it, i) {
      var r = Math.max(1, Math.min(5, Math.round(it.rating || 5))), stars = "";
      for (var s = 1; s <= 5; s++) stars += '<svg class="rstar' + (s <= r ? " on" : "") + '" aria-hidden="true"><use href="#i-star"/></svg>';
      var name = L(it.name), src = it.link ? '<a class="voice-src" href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer">' + esc(t("voices.source")) + "</a>" : "";
      return '<li class="voice-item" data-reveal="up" style="--d:' + Math.min(i, 4) * 80 + '"><figure class="voice glass tilt">' +
        '<div class="voice-top">' + QUOTE + '<span class="rating" role="img" aria-label="' + esc(t("voices.rating", { n: r })) + '">' + stars + "</span></div>" +
        "<blockquote><p>" + esc(L(it.text)) + "</p></blockquote>" +
        '<figcaption><span class="voice-av" aria-hidden="true">' + initial(name) + '</span><span class="voice-who"><strong>' + esc(name) + "</strong>" +
        (it.field ? "<span>" + esc(L(it.field)) + "</span>" : "") + src + "</span></figcaption></figure></li>";
    }).join("");
    updateVoices();
  }
  function updateVoices() {
    var tr = $("#voicesTrack"); if (!tr || !$("#vBar")) return;
    var max = tr.scrollWidth - tr.clientWidth, pos = Math.abs(tr.scrollLeft), p = max > 0 ? Math.min(1, pos / max) : 0;
    $("#vBar").style.setProperty("--cp", String(0.1 + 0.9 * p));
    $("#vPrev").disabled = pos < 4;
    $("#vNext").disabled = pos > max - 4;
  }
  function initVoices() {
    var tr = $("#voicesTrack"); if (!tr) return;
    function go(sign) { tr.scrollBy({ left: sign * carDir() * tr.clientWidth * 0.8, behavior: reduce.matches ? "auto" : "smooth" }); }
    $("#vPrev").addEventListener("click", function () { go(-1); });
    $("#vNext").addEventListener("click", function () { go(1); });
    tr.addEventListener("scroll", updateVoices, { passive: true });
    window.addEventListener("resize", updateVoices);
  }

  function renderStatic() {
    var im = D.images;
    if (!$("#aboutPhoto img") && !$("#aboutPhoto").classList.contains("is-fallback")) {
      setMedia($("#aboutPhoto"), im.about, t("about.alt"));
      setMedia($("#availPaid"), im.availPaid, "");
      setMedia($("#availFree"), im.availFree, "");
    } else {
      var c = $("#aboutPhoto img"); if (c) c.alt = t("about.alt");
    }
  }

  function renderAll() {
    renderStatic();
    renderHero();
    renderPaid();
    renderFreeFilters();
    renderFree();
    renderServices();
    renderJobs();
    renderSocial();
    renderContact();
    renderAchievements();
    renderCoverage();
    renderVoices();
    $("#copyright").textContent = t("footer.rights", { year: new Date().getFullYear() });
  }

  /* ---------- التصفية ---------- */
  function initFilters() {
    $("#freeFilters").addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      state.filter = b.getAttribute("data-cat");
      $$(".chip", $("#freeFilters")).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      renderFree();
      if (window.ShamMotion) window.ShamMotion.refresh();
    });
  }

  /* ---------- لوحات الخدمات (أكورديون) ---------- */
  function initPanels() {
    var ul = $("#servicesList");
    function idxOf(e) { var p = e.target.closest(".panel"); return p ? $$(".panel", ul).indexOf(p) : -1; }
    ul.addEventListener("pointerenter", function () {}, true);
    ul.addEventListener("mouseover", function (e) { var i = idxOf(e); if (i > -1) setActivePanel(i); });
    ul.addEventListener("focusin", function (e) { var i = idxOf(e); if (i > -1) setActivePanel(i); });
    ul.addEventListener("click", function (e) { var i = idxOf(e); if (i > -1) setActivePanel(i); });
  }

  /* ---------- الشريط الأفقي ---------- */
  function carDir() { return getComputedStyle(root).direction === "rtl" ? -1 : 1; }
  function updateCarousel() {
    var tr = $("#paidTrack"); if (!tr) return;
    var max = tr.scrollWidth - tr.clientWidth, pos = Math.abs(tr.scrollLeft);
    var p = max > 0 ? Math.min(1, pos / max) : 0;
    $("#carBar").style.setProperty("--cp", String(0.1 + 0.9 * p));
    $("#carPrev").disabled = pos < 4;
    $("#carNext").disabled = pos > max - 4;
  }
  function initCarousel() {
    var tr = $("#paidTrack");
    function go(sign) {
      tr.scrollBy({ left: sign * carDir() * tr.clientWidth * 0.8, behavior: reduce.matches ? "auto" : "smooth" });
    }
    $("#carPrev").addEventListener("click", function () { go(-1); });
    $("#carNext").addEventListener("click", function () { go(1); });
    tr.addEventListener("scroll", updateCarousel, { passive: true });
    window.addEventListener("resize", updateCarousel);
    updateCarousel();
  }

  /* ---------- الوضع الفاتح/الداكن وإيقاف الحركة ---------- */
  function setTheme(th, persist) {
    root.setAttribute("data-theme", th);
    if (persist) { try { localStorage.setItem("sham-theme", th); } catch (e) {} }
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute("content", th === "dark" ? "#080D1B" : "#F4F6FD");
    if (window.ShamHero) window.ShamHero.refreshColors();
    if (window.ShamSky) window.ShamSky.refreshColors();
  }
  function syncMotionLabel() {
    var off = root.classList.contains("motion-off");
    var b = $("#motionBtn");
    if (b) b.setAttribute("aria-pressed", String(off));
  }
  function initTools() {
    $("#themeBtn").addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
    $("#motionBtn").addEventListener("click", function () {
      var off = root.classList.toggle("motion-off");
      try { localStorage.setItem("sham-motion", off ? "off" : "on"); } catch (e) {}
      syncMotionLabel();
      if (window.ShamHero) window.ShamHero.sync();
      if (window.ShamSky) window.ShamSky.sync();
    });
    $("#langBtn").addEventListener("click", function () { setLang(state.lang === "ar" ? "en" : "ar", true); });
    syncMotionLabel();
    setTheme(root.getAttribute("data-theme") || "dark", false);
  }

  /* ---------- القائمة وإبراز القسم ---------- */
  function initHeader() {
    var burger = $("#burger"), menu = $("#menu");
    function setMenu(open) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", t(open ? "nav.close" : "nav.menu"));
      menu.classList.toggle("open", open);
      menu.setAttribute("aria-hidden", String(!open));
      if (open) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
      document.body.classList.toggle("no-scroll", open);
      if (open) { var f = $("a", menu); if (f) f.focus(); }
    }
    setMenu(false);
    burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); burger.focus(); }
    });
    window.matchMedia("(min-width: 1101px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });

    var map = { home: "home", about: "about", training: "training", paid: "training", free: "training",
      services: "services", jobs: "jobs", achievements: "achievements", coverage: "achievements", contact: "contact", voices: "contact" };
    var links = $$("[data-nav]");
    function mark(id) {
      links.forEach(function (a) {
        var on = a.getAttribute("data-nav") === map[id];
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
      }, { rootMargin: "-45% 0px -50% 0px" });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------- بدء التشغيل ---------- */
  function start() {
    initLogo();
    applyI18n();
    renderAll();
    initFilters();
    initPanels();
    initCarousel();
    initVoices();
    initTools();
    initHeader();
    if (window.ShamMotion) window.ShamMotion.init();
    if (pendingLinks.length && window.console && console.info) {
      console.info("[Sham Academy] روابط لم تُضبط بعد في assets/js/data.js (" + pendingLinks.length + "):", pendingLinks.join(", "));
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
