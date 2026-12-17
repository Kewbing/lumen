/* ==========================================================================
   LUMEN 流明眼镜 — interactions + i18n
   ========================================================================== */
(function () {
  "use strict";

  var ROOT = document.documentElement.getAttribute("data-root") || "";
  var CATALOG = window.CATALOG || { collections: [], featured: [], stats: {} };
  var PAGE = document.body.getAttribute("data-page") || "home";
  var CONTACT_EMAIL = "anychew77@gmail.com";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var pad3 = function (n) { return String(n).padStart(3, "0"); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ======================================================================
     i18n
     ====================================================================== */
  var I18N = window.I18N || { zh: {} };
  var I18N_LANGS = window.I18N_LANGS || [{ code: "zh", label: "中文", short: "中文" }];
  var I18N_SEARCH = window.I18N_SEARCH || {};
  var LANG_TAG = { zh: "zh-CN", en: "en", ja: "ja", ko: "ko", es: "es" };
  var LANG_KEY = "lumen-lang";
  var LANG = (function () {
    var saved = "";
    try { saved = localStorage.getItem(LANG_KEY) || ""; } catch (e) {}
    var m = /[?&]lang=(zh|en|ja|ko|es)\b/.exec(location.search);
    if (m) {
      saved = m[1];
      try { localStorage.setItem(LANG_KEY, saved); } catch (e) {}
      try {
        var u = new URL(location.href);
        u.searchParams.delete("lang");
        history.replaceState(null, "", u.pathname + (u.search || "") + u.hash);
      } catch (e) {}
    }
    return I18N[saved] ? saved : "zh";
  })();

  function dict() { return I18N[LANG] || I18N.zh || {}; }
  function t(key, vars) {
    var s = dict()[key];
    if (s === undefined || s === null) s = (I18N.zh || {})[key];
    if (s === undefined || s === null) return key;
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (m, k) { return (vars[k] !== undefined && vars[k] !== null) ? vars[k] : ""; });
    return s;
  }
  function fmtNum(n) { return Number(n || 0).toLocaleString("en-US"); }
  function statsVars(extra) {
    var st = CATALOG.stats || {};
    var v = { series: st.series, models: st.models, n: st.models, colors: fmtNum(st.colors) };
    if (extra) for (var k in extra) v[k] = extra[k];
    return v;
  }
  function collLabel(coll) {
    var key = "coll." + (typeof coll === "string" ? coll : coll.key) + ".name";
    var v = dict()[key] || (I18N.zh || {})[key];
    if (v) return v;
    return typeof coll === "string" ? coll : coll.zh;
  }
  function collDesc(coll) {
    var key = "coll." + (typeof coll === "string" ? coll : coll.key) + ".desc";
    var v = dict()[key] || (I18N.zh || {})[key];
    if (v) return v;
    return typeof coll === "string" ? "" : coll.desc;
  }
  function matLabel(m) {
    var key = "mat." + m;
    return dict()[key] || (I18N.zh || {})[key] || m;
  }
  function matLabelStr(str) {
    return String(str || "").split(/[+＋]/).map(function (x) { return x.trim(); }).filter(Boolean).map(matLabel).join("+");
  }
  function queryTerms(q) {
    var raw = String(q || "").toLowerCase().trim();
    if (!raw) return [];
    var map = I18N_SEARCH[LANG];
    if (LANG !== "zh" && map) {
      if (map[raw]) return [map[raw]];
      return raw.split(/\s+/).filter(Boolean).map(function (w) { return map[w] || w; });
    }
    return raw.split(/\s+/).filter(Boolean);
  }

  function applyI18n(scope) {
    var base = scope || document;
    $$("[data-i18n]", base).forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var vars = statsVars();
      if (el.hasAttribute("data-n")) vars.n = el.getAttribute("data-n");
      var val = t(key, vars);
      if (el.tagName === "OPTION" || el.tagName === "TITLE") el.textContent = val; else el.innerHTML = val;
    });
    $$("[data-i18n-ph]", base).forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"), statsVars())); });
    $$("[data-i18n-aria]", base).forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"), statsVars())); });
    $$("[data-i18n-title]", base).forEach(function (el) { el.setAttribute("title", t(el.getAttribute("data-i18n-title"), statsVars())); });
  }

  function updateMeta() {
    var st = CATALOG.stats || {};
    var title = "", desc = "";
    if (PAGE === "home") {
      title = t("meta.home.title"); desc = t("meta.home.desc", statsVars());
    } else if (PAGE === "all") {
      title = t("meta.all.title", statsVars()); desc = t("meta.all.desc", statsVars());
    } else if (PAGE === "about") {
      title = t("meta.about.title"); desc = t("meta.about.desc", statsVars());
    } else if (PAGE === "contact") {
      title = t("meta.contact.title"); desc = t("meta.contact.desc", statsVars());
    } else if (PAGE === "collection") {
      var coll = findColl(document.body.getAttribute("data-collection"));
      if (coll) {
        var v = statsVars({ name: collLabel(coll), en: coll.en, count: coll.count, desc: collDesc(coll) });
        title = t("meta.coll.title", v); desc = t("meta.coll.desc", v);
      }
    } else if (PAGE === "404") {
      title = t("meta.nf.title"); desc = t("nf.p");
    }
    if (title) document.title = title;
    var md = $('meta[name="description"]'); if (md && desc) md.setAttribute("content", desc);
    var ogt = $('meta[property="og:title"]'); if (ogt && title) ogt.setAttribute("content", title);
    var ogd = $('meta[property="og:description"]'); if (ogd && desc) ogd.setAttribute("content", desc);
  }

  function updateLangUI() {
    document.documentElement.setAttribute("data-lang", LANG);
    document.documentElement.lang = LANG_TAG[LANG] || "zh-CN";
    var cur = $("#langCur");
    if (cur) {
      var info = I18N_LANGS.filter(function (l) { return l.code === LANG; })[0];
      cur.textContent = info ? info.short : LANG;
    }
    $$("button[data-lang]").forEach(function (b) {
      var on = b.getAttribute("data-lang") === LANG;
      b.classList.toggle("is-active", on);
      if (b.getAttribute("role") === "option") b.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function updateMailLinks() {
    var write = $("[data-mail-write]");
    if (write) write.setAttribute("href", "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(t("contact.mailSubject")));
    var qc = $("#quickChips");
    if (qc) {
      qc.innerHTML = CATALOG.collections.map(function (c) {
        var subject = t("mail.quickSubject", { coll: collLabel(c) });
        return '<a href="mailto:' + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + '">' + esc(collLabel(c)) + "</a>";
      }).join("");
    }
  }

  var viewRefresh = null;

  function refreshAll() {
    updateLangUI();
    applyI18n(document);
    updateMeta();
    updateMailLinks();
    if (viewRefresh) viewRefresh();
    renderFeatured();
    if (modal && modal.classList.contains("is-open")) renderModal();
  }

  function setLang(code) {
    if (!I18N[code]) return;
    LANG = code;
    try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
    refreshAll();
  }

  var langBox = $("#lang"), langBtn = $("#langBtn");
  function closeLangMenu() {
    if (!langBox || !langBtn) return;
    langBox.classList.remove("is-open");
    langBtn.setAttribute("aria-expanded", "false");
  }
  if (langBox && langBtn) {
    langBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = langBox.classList.toggle("is-open");
      langBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (langBox.classList.contains("is-open") && !langBox.contains(e.target)) closeLangMenu();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLangMenu(); });
  }
  $$("button[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(b.getAttribute("data-lang"));
      closeLangMenu();
    });
  });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function imgPath(key, n, kind) {
    return ROOT + "assets/catalog/" + key + "/" + pad3(n) + (kind || "") + ".webp";
  }
  function findColl(key) {
    for (var i = 0; i < CATALOG.collections.length; i++) if (CATALOG.collections[i].key === key) return CATALOG.collections[i];
    return null;
  }

  /* ---------------- Nav & mobile menu ---------------- */
  var nav = $("#nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 30) nav.classList.add("is-scrolled"); else nav.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = $("#burger"), mmenu = $("#mmenu");
  if (burger && mmenu) {
    burger.addEventListener("click", function () {
      var open = mmenu.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", mmenu).forEach(function (a) {
      a.addEventListener("click", function () {
        mmenu.classList.remove("is-open"); burger.classList.remove("is-open");
        document.body.style.overflow = "";
      });
    });
  }

  /* ---------------- Hero intro ---------------- */
  window.addEventListener("load", function () {
    requestAnimationFrame(function () { document.body.classList.add("is-loaded"); });
  });
  setTimeout(function () { document.body.classList.add("is-loaded"); }, 600);

  /* ---------------- Reveal on scroll ---------------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------- Count up ---------------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) { el.textContent = target.toLocaleString("en-US") + suffix; return; }
    var start = null, dur = 1300;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased).toLocaleString("en-US") + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var ioCount = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); ioCount.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    $$("[data-count]").forEach(function (el) { ioCount.observe(el); });
  } else {
    $$("[data-count]").forEach(animateCount);
  }

  /* ---------------- Marquee (seamless duplicate) ---------------- */
  $$(".marquee__track").forEach(function (track) {
    track.innerHTML = track.innerHTML + track.innerHTML;
  });

  /* ---------------- Hero parallax ---------------- */
  var stage = $(".hero__stage");
  if (stage && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var cards = $$(".hero__card", stage);
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    stage.addEventListener("pointermove", function (ev) {
      var r = stage.getBoundingClientRect();
      tx = ((ev.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((ev.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    stage.addEventListener("pointerleave", function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
    function loop() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      cards.forEach(function (c) {
        var d = parseFloat(c.getAttribute("data-depth") || "18");
        var rot = c.getAttribute("data-rot") || "0deg";
        c.style.transform = "translate3d(" + (-cx * d) + "px," + (-cy * d) + "px,0) rotate(" + rot + ")";
      });
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(loop); else raf = null;
    }
  }

  /* ---------------- Selected carousel ---------------- */
  $$("[data-carousel]").forEach(function (wrap) {
    var track = $(".sel-track", wrap);
    var prev = $("[data-car-prev]", wrap), next = $("[data-car-next]", wrap);
    if (!track) return;
    function step() {
      var item = $(".sel-item", track);
      return item ? item.getBoundingClientRect().width + 20 : 320;
    }
    function update() {
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    }
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step() * 2, behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step() * 2, behavior: "smooth" }); });
    track.addEventListener("scroll", update, { passive: true });
    update();
    // drag to scroll (desktop)
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.classList.add("is-dragging");
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; track.classList.remove("is-dragging");
      if (moved) { var stop = function (ev) { ev.preventDefault(); ev.stopPropagation(); track.removeEventListener("click", stop, true); }; track.addEventListener("click", stop, true); }
    });
  });

  /* ---------------- Card builders ---------------- */
  function priceText(m) {
    return (m.price !== null && m.price !== undefined && m.price !== "") ? "¥" + m.price : t("price.ask");
  }
  function cardHTML(coll, m, showColl) {
    var name = collLabel(coll);
    var spec = [];
    if (showColl) spec.push(name);
    if (m.size) spec.push(m.size);
    if (m.material) spec.push(matLabelStr(m.material));
    var specStr = spec.join(" · ") || t("spec.std");
    var modelName = m.model || m.n;
    return (
      '<article class="model-card" data-n="' + m.n + '" data-key="' + coll.key + '">' +
        '<button class="model-card__btn" type="button" aria-label="' + esc(t("card.aria", { coll: name, model: modelName })) + '">' +
          '<span class="model-card__media"><img src="' + imgPath(coll.key, m.n, "t") + '" width="440" height="' + (m.th || Math.round(440 * m.h / m.w)) + '" loading="lazy" decoding="async" alt="' + esc(name) + ' MODEL ' + esc(modelName) + '"></span>' +
          '<span class="model-card__info">' +
            '<span class="model-card__main">' +
              '<span class="model-card__model"><i>MODEL</i>' + esc(m.model || ("#" + pad3(m.n))) + '</span>' +
              '<span class="model-card__spec">' + esc(specStr) + '</span>' +
              '<span class="model-card__price' + (m.price !== null && m.price !== undefined && m.price !== "" ? "" : " is-ask") + '">' + esc(priceText(m)) + '</span>' +
            '</span>' +
            '<span class="model-card__go" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 8h11M9 3.5 13.5 8 9 12.5"/></svg></span>' +
          '</span>' +
        '</button>' +
      '</article>'
    );
  }

  /* ---------------- Lightbox ---------------- */
  var modal = $("#modal"), modalState = { list: [], idx: -1, key: "collection" };
  function renderModal() {
    var item = modalState.list[modalState.idx];
    if (!item) return;
    var coll = item.coll, m = item.m;
    var name = collLabel(coll);
    var modelName = m.model || m.n;
    var view = $(".modal__view", modal), img = $("#mImg", modal);
    view.classList.add("is-loading");
    img.onload = function () { view.classList.remove("is-loading"); };
    img.src = imgPath(coll.key, m.n, "");
    img.alt = name + " MODEL " + modelName;

    $(".modal__eyebrow", modal).innerHTML = '<i></i>' + esc(name) + (LANG === "en" ? "" : " · " + esc(coll.en));
    $("#mModel", modal).innerHTML = '<small>MODEL</small>' + esc(m.model || ("#" + pad3(m.n)));

    var rows = "";
    var hasPrice = m.price !== null && m.price !== undefined && m.price !== "";
    var matStr = m.material ? matLabelStr(m.material) : "—";
    var subject = t("mail.subject", { coll: name, model: modelName });
    var body = t("mail.body", { coll: name, model: modelName, size: m.size || "—", material: matStr });
    var inquiry = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    rows += '<div class="spec__row"><dt>' + esc(t("modal.price")) + '</dt><dd><span class="price-ask' + (hasPrice ? "" : " is-ask") + '">' + esc(priceText(m)) + '</span><a class="price-mail" href="' + inquiry + '">' + esc(t("modal.inquiry")) + '</a></dd></div>';
    if (m.size) {
      var sp = m.size.split("-");
      if (sp.length === 3) {
        rows += '<div class="spec__row"><dt>' + esc(t("modal.size")) + '</dt><dd><div class="size-nums">' + esc(sp[0]) + '<i>□</i>' + esc(sp[1]) + '<i>–</i>' + esc(sp[2]) + '</div>' +
          '<div class="size-labels"><span>' + esc(t("modal.lens")) + ' ' + esc(sp[0]) + 'mm</span><span>' + esc(t("modal.bridge")) + ' ' + esc(sp[1]) + 'mm</span><span>' + esc(t("modal.temple")) + ' ' + esc(sp[2]) + 'mm</span></div></dd></div>';
      } else {
        rows += '<div class="spec__row"><dt>' + esc(t("modal.size")) + '</dt><dd>' + esc(m.size) + '</dd></div>';
      }
    }
    if (m.material) {
      var mats = m.material.split(/[+＋、\/]/).filter(Boolean);
      rows += '<div class="spec__row"><dt>' + esc(t("modal.material")) + '</dt><dd><div class="tags">' + mats.map(function (x) { return '<span class="tag">' + esc(matLabel(x.trim())) + '</span>'; }).join("") + '</div></dd></div>';
    }
    if (m.colors && m.colors.length) {
      rows += '<div class="spec__row"><dt>' + esc(t("modal.colors")) + '</dt><dd><div class="tags">' + m.colors.map(function (x) { return '<span class="tag tag--accent">' + esc(x) + '</span>'; }).join("") + '</div></dd></div>';
    }
    $(".spec", modal).innerHTML = rows;

    var counter = $(".modal__counter", modal);
    counter.innerHTML = "<b>" + pad3(m.n) + "</b> / " + modalState.list.length;
    $(".mnav-btn--prev", modal).disabled = modalState.idx <= 0;
    $(".mnav-btn--next", modal).disabled = modalState.idx >= modalState.list.length - 1;

    var hash = modalState.key === "collection" ? "#m=" + m.n : "#m=" + coll.key + "-" + m.n;
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }
  function openModal(list, idx, key) {
    if (!list || !list.length) return;
    modalState.list = list; modalState.idx = Math.max(0, Math.min(idx, list.length - 1)); modalState.key = key || "collection";
    modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    renderModal();
    $(".modal__close", modal).focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (location.hash.indexOf("#m=") === 0) history.replaceState(null, "", location.pathname + location.search);
  }
  function stepModal(d) {
    var ni = modalState.idx + d;
    if (ni < 0 || ni >= modalState.list.length) return;
    modalState.idx = ni; renderModal();
  }
  if (modal) {
    $(".modal__backdrop", modal).addEventListener("click", closeModal);
    $(".modal__close", modal).addEventListener("click", closeModal);
    $(".mnav-btn--prev", modal).addEventListener("click", function () { stepModal(-1); });
    $(".mnav-btn--next", modal).addEventListener("click", function () { stepModal(1); });
    document.addEventListener("keydown", function (e) {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeModal();
      else if (e.key === "ArrowLeft") stepModal(-1);
      else if (e.key === "ArrowRight") stepModal(1);
    });
  }

  /* ======================================================================
     COLLECTION PAGE
     ====================================================================== */
  function initCollection() {
    var key = document.body.getAttribute("data-collection");
    var coll = findColl(key);
    if (!coll) return;
    var all = coll.models.map(function (m) { return { coll: coll, m: m }; });
    var grid = $("#grid"), empty = $("#empty"), countEl = $("#tbCount");
    var input = $("#tbSearch"), chipsEl = $("#tbChips"), sortEl = $("#tbSort");
    var state = { q: "", mat: "", sort: "default" };

    // material chips
    var freq = {};
    coll.models.forEach(function (m) {
      (m.material || "").split(/[+＋、\/]/).forEach(function (x) {
        x = x.trim(); if (!x) return; freq[x] = (freq[x] || 0) + 1;
      });
    });
    var mats = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 9);
    function buildChips() {
      chipsEl.innerHTML = '<button class="chip' + (state.mat ? "" : " is-active") + '" type="button" data-mat="">' + esc(t("chip.all")) + '</button>' +
        mats.map(function (x) { return '<button class="chip' + (state.mat === x ? " is-active" : "") + '" type="button" data-mat="' + esc(x) + '">' + esc(matLabel(x)) + '</button>'; }).join("");
    }
    chipsEl.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", chipsEl).forEach(function (c) { c.classList.remove("is-active"); });
      b.classList.add("is-active"); state.mat = b.getAttribute("data-mat") || ""; apply();
    });

    function matches(item) {
      var m = item.m;
      if (state.mat && (m.material || "").indexOf(state.mat) === -1) return false;
      if (state.q) {
        var hay = [m.model, m.size, m.material, (m.colors || []).join(" ")].join(" ").toLowerCase();
        var terms = queryTerms(state.q);
        for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) === -1) return false;
      }
      return true;
    }
    var current = [];
    function apply() {
      current = all.filter(matches);
      if (state.sort === "model") {
        current = current.slice().sort(function (a, b) {
          return String(a.m.model).localeCompare(String(b.m.model), "zh", { numeric: true });
        });
      } else if (state.sort === "colors") {
        current = current.slice().sort(function (a, b) { return (b.m.colors || []).length - (a.m.colors || []).length; });
      }
      grid.innerHTML = current.map(function (it) { return cardHTML(it.coll, it.m, false); }).join("");
      if (countEl) countEl.innerHTML = t("tb.count", { n: current.length });
      if (empty) empty.classList.toggle("is-show", current.length === 0);
    }
    var timer;
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { state.q = input.value.trim(); apply(); }, 140); });
    sortEl.addEventListener("change", function () { state.sort = sortEl.value; apply(); });
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest(".model-card__btn"); if (!btn) return;
      var n = parseInt(btn.closest(".model-card").getAttribute("data-n"), 10);
      var idx = current.findIndex(function (it) { return it.m.n === n; });
      if (idx >= 0) openModal(current, idx, "collection");
    });
    if (empty) $("button", empty).addEventListener("click", function () {
      input.value = ""; state.q = ""; state.mat = "";
      buildChips(); apply();
    });
    buildChips();
    apply();
    viewRefresh = function () { buildChips(); apply(); };

    // deep link #m=12
    function fromHash() {
      var mt = /^#m=(\d+)/.exec(location.hash);
      if (!mt) return;
      var n = parseInt(mt[1], 10);
      var idx = all.findIndex(function (it) { return it.m.n === n; });
      if (idx >= 0) openModal(all, idx, "collection");
    }
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  /* ======================================================================
     ALL MODELS PAGE
     ====================================================================== */
  function initAll() {
    var grid = $("#grid"), empty = $("#empty"), countEl = $("#tbCount");
    var input = $("#tbSearch"), chipsEl = $("#tbChips"), sortEl = $("#tbSort");
    var all = [];
    CATALOG.collections.forEach(function (c) { c.models.forEach(function (m) { all.push({ coll: c, m: m }); }); });
    var params = new URLSearchParams(location.search);
    var state = { q: params.get("q") || "", coll: params.get("c") || "", sort: "default" };

    function buildChips() {
      chipsEl.innerHTML = '<button class="chip' + (state.coll ? "" : " is-active") + '" type="button" data-coll="">' + esc(t("chip.all")) + ' ' + all.length + '</button>' +
        CATALOG.collections.map(function (c) {
          return '<button class="chip' + (state.coll === c.key ? " is-active" : "") + '" type="button" data-coll="' + c.key + '">' + esc(collLabel(c)) + " " + c.count + '</button>';
        }).join("");
    }
    if (input) input.value = state.q;

    function matches(item) {
      var c = item.coll, m = item.m;
      if (state.coll && c.key !== state.coll) return false;
      if (state.q) {
        var hay = [m.model, m.size, m.material, c.zh, c.en, collLabel(c), (m.colors || []).join(" ")].join(" ").toLowerCase();
        var terms = queryTerms(state.q);
        for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) === -1) return false;
      }
      return true;
    }
    var current = [];
    function apply() {
      current = all.filter(matches);
      if (state.sort === "model") {
        current = current.slice().sort(function (a, b) { return String(a.m.model).localeCompare(String(b.m.model), "zh", { numeric: true }); });
      } else if (state.sort === "colors") {
        current = current.slice().sort(function (a, b) { return (b.m.colors || []).length - (a.m.colors || []).length; });
      }
      grid.innerHTML = current.map(function (it) { return cardHTML(it.coll, it.m, true); }).join("");
      if (countEl) countEl.innerHTML = t("tb.count", { n: current.length });
      if (empty) empty.classList.toggle("is-show", current.length === 0);
    }
    chipsEl.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", chipsEl).forEach(function (c) { c.classList.remove("is-active"); });
      b.classList.add("is-active"); state.coll = b.getAttribute("data-coll") || ""; apply();
    });
    var timer;
    if (input) input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { state.q = input.value.trim(); apply(); }, 140); });
    if (sortEl) sortEl.addEventListener("change", function () { state.sort = sortEl.value; apply(); });
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest(".model-card__btn"); if (!btn) return;
      var card = btn.closest(".model-card");
      var n = parseInt(card.getAttribute("data-n"), 10);
      var idx = current.findIndex(function (it) { return it.m.n === n && it.coll.key === card.getAttribute("data-key"); });
      if (idx >= 0) openModal(current, idx, "all");
    });
    if (empty) $("button", empty).addEventListener("click", function () {
      if (input) input.value = "";
      state.q = ""; state.coll = "";
      buildChips(); apply();
    });
    buildChips();
    apply();
    viewRefresh = function () { buildChips(); apply(); };

    function fromHash() {
      var mt = /^#m=([a-z]+)-(\d+)/.exec(location.hash);
      if (!mt) return;
      var key = mt[1], n = parseInt(mt[2], 10);
      var idx = all.findIndex(function (it) { return it.coll.key === key && it.m.n === n; });
      if (idx >= 0) openModal(all, idx, "all");
    }
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  /* ======================================================================
     Copy to clipboard (contact page)
     ====================================================================== */
  var toastEl = null, toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2200);
  }
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      function done() { showToast(t("toast.copied", { email: text })); }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta); done();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else { fallback(); }
    });
  });

  /* ======================================================================
     HOME: quick find
     ====================================================================== */
  $$("[data-qf]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = $("input", form).value.trim();
      location.href = ROOT + "all.html" + (q ? "?q=" + encodeURIComponent(q) : "");
    });
  });

  /* ======================================================================
     HOME: featured items
     ====================================================================== */
  var selTrack = $("#selTrack");
  function renderFeatured() {
    if (!selTrack || !CATALOG.featured) return;
    selTrack.innerHTML = CATALOG.featured.map(function (f) {
      var c = findColl(f.key); if (!c) return "";
      var m = null; for (var i = 0; i < c.models.length; i++) if (c.models[i].n === f.n) { m = c.models[i]; break; }
      if (!m) return "";
      return '<a class="sel-item" href="' + ROOT + "collections/" + c.key + '/#m=' + m.n + '">' +
        '<div class="sel-item__media"><img src="' + imgPath(c.key, m.n, "t") + '" width="440" height="' + (m.th || Math.round(440 * m.h / m.w)) + '" loading="lazy" decoding="async" alt="' + esc(collLabel(c)) + " MODEL " + esc(m.model || m.n) + '"></div>' +
        '<div class="sel-item__meta"><span class="sel-item__model">MODEL<b>' + esc(m.model || m.n) + '</b></span><span class="sel-item__coll">' + esc(collLabel(c)) + '</span></div>' +
        "</a>";
    }).join("");
    // re-evaluate carousel buttons after content injection
    $$("[data-carousel]").forEach(function (wrap) {
      var track = $(".sel-track", wrap);
      if (track) track.dispatchEvent(new Event("scroll"));
    });
  }

  /* ---------------- Boot ---------------- */
  updateLangUI();
  applyI18n(document);
  updateMeta();
  updateMailLinks();
  if (PAGE === "collection") initCollection();
  if (PAGE === "all") initAll();
  renderFeatured();
})();
