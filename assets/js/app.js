/* ==========================================================================
   LUMEN 流明眼镜 — interactions
   ========================================================================== */
(function () {
  "use strict";

  var ROOT = document.documentElement.getAttribute("data-root") || "";
  var CATALOG = window.CATALOG || { collections: [], featured: [], stats: {} };
  var PAGE = document.body.getAttribute("data-page") || "home";
  var CONTACT_EMAIL = "anychew77@gmail.com";
  var PRICE_FALLBACK = "价格请询价";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var pad3 = function (n) { return String(n).padStart(3, "0"); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  function specText(m) {
    var parts = [];
    if (m.size) parts.push(m.size);
    if (m.material) parts.push(m.material);
    return parts.join(" · ") || "标准款";
  }
  function priceText(m) {
    return (m.price !== null && m.price !== undefined && m.price !== "") ? "¥" + m.price : PRICE_FALLBACK;
  }
  function cardHTML(coll, m, showColl) {
    var spec = [];
    if (showColl) spec.push(coll.zh);
    if (m.size) spec.push(m.size);
    if (m.material) spec.push(m.material);
    var specStr = spec.join(" · ");
    return (
      '<article class="model-card" data-n="' + m.n + '" data-key="' + coll.key + '">' +
        '<button class="model-card__btn" type="button" aria-label="查看 ' + esc(coll.zh) + ' MODEL ' + esc(m.model || m.n) + ' 详情">' +
          '<span class="model-card__media"><img src="' + imgPath(coll.key, m.n, "t") + '" width="440" height="' + (m.th || Math.round(440 * m.h / m.w)) + '" loading="lazy" decoding="async" alt="' + esc(coll.zh) + ' MODEL ' + esc(m.model || m.n) + '"></span>' +
          '<span class="model-card__info">' +
            '<span class="model-card__main">' +
              '<span class="model-card__model"><i>MODEL</i>' + esc(m.model || ("#" + pad3(m.n))) + '</span>' +
              '<span class="model-card__spec">' + esc(specStr || "标准款") + '</span>' +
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
    var view = $(".modal__view", modal), img = $("#mImg", modal);
    view.classList.add("is-loading");
    img.onload = function () { view.classList.remove("is-loading"); };
    img.src = imgPath(coll.key, m.n, "");
    img.alt = coll.zh + " MODEL " + (m.model || m.n);

    $(".modal__eyebrow", modal).innerHTML = '<i></i>' + esc(coll.zh) + " · " + esc(coll.en);
    $("#mModel", modal).innerHTML = '<small>MODEL</small>' + esc(m.model || ("#" + pad3(m.n)));

    var rows = "";
    var hasPrice = m.price !== null && m.price !== undefined && m.price !== "";
    var inquiry = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent("款型询价：" + coll.zh + " MODEL " + (m.model || m.n)) +
      "&body=" + encodeURIComponent("您好，我想咨询以下款型的报价：\n\n系列：" + coll.zh + "（" + coll.en + "）\n型号：" + (m.model || m.n) +
        (m.size ? "\n尺寸：" + m.size : "") + (m.material ? "\n材质：" + m.material : "") + "\n数量：\n\n请回复报价，谢谢。");
    rows += '<div class="spec__row"><dt>价格 PRICE</dt><dd><span class="price-ask' + (hasPrice ? "" : " is-ask") + '">' + esc(priceText(m)) + '</span><a class="price-mail" href="' + inquiry + '">邮件询价 →</a></dd></div>';
    if (m.size) {
      var sp = m.size.split("-");
      if (sp.length === 3) {
        rows += '<div class="spec__row"><dt>尺寸 SIZE</dt><dd><div class="size-nums">' + esc(sp[0]) + '<i>□</i>' + esc(sp[1]) + '<i>–</i>' + esc(sp[2]) + '</div>' +
          '<div class="size-labels"><span>镜片宽 ' + esc(sp[0]) + 'mm</span><span>鼻梁 ' + esc(sp[1]) + 'mm</span><span>镜腿 ' + esc(sp[2]) + 'mm</span></div></dd></div>';
      } else {
        rows += '<div class="spec__row"><dt>尺寸 SIZE</dt><dd>' + esc(m.size) + '</dd></div>';
      }
    }
    if (m.material) {
      var mats = m.material.split(/[+＋、\/]/).filter(Boolean);
      rows += '<div class="spec__row"><dt>材质 MATERIAL</dt><dd><div class="tags">' + mats.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") + '</div></dd></div>';
    }
    if (m.colors && m.colors.length) {
      rows += '<div class="spec__row"><dt>配色 COLOURS</dt><dd><div class="tags">' + m.colors.map(function (t) { return '<span class="tag tag--accent">' + esc(t) + '</span>'; }).join("") + '</div></dd></div>';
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
      (m.material || "").split(/[+＋、\/]/).forEach(function (t) {
        t = t.trim(); if (!t) return; freq[t] = (freq[t] || 0) + 1;
      });
    });
    var mats = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 9);
    chipsEl.innerHTML = '<button class="chip is-active" type="button" data-mat="">全部</button>' +
      mats.map(function (t) { return '<button class="chip" type="button" data-mat="' + esc(t) + '">' + esc(t) + '</button>'; }).join("");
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
        var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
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
      if (countEl) countEl.innerHTML = "共 <b>" + current.length + "</b> 款";
      if (empty) empty.classList.toggle("is-show", current.length === 0);
    }
    var t;
    input.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { state.q = input.value.trim(); apply(); }, 140); });
    sortEl.addEventListener("change", function () { state.sort = sortEl.value; apply(); });
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest(".model-card__btn"); if (!btn) return;
      var n = parseInt(btn.closest(".model-card").getAttribute("data-n"), 10);
      var idx = current.findIndex(function (it) { return it.m.n === n; });
      if (idx >= 0) openModal(current, idx, "collection");
    });
    if (empty) $("button", empty).addEventListener("click", function () {
      input.value = ""; state.q = ""; state.mat = "";
      $$(".chip", chipsEl).forEach(function (c, i) { c.classList.toggle("is-active", i === 0); });
      apply();
    });
    apply();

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

    chipsEl.innerHTML = '<button class="chip' + (state.coll ? "" : " is-active") + '" type="button" data-coll="">全部 ' + all.length + '</button>' +
      CATALOG.collections.map(function (c) {
        return '<button class="chip' + (state.coll === c.key ? " is-active" : "") + '" type="button" data-coll="' + c.key + '">' + esc(c.zh) + " " + c.count + '</button>';
      }).join("");
    if (input) input.value = state.q;

    function matches(item) {
      var c = item.coll, m = item.m;
      if (state.coll && c.key !== state.coll) return false;
      if (state.q) {
        var hay = [m.model, m.size, m.material, c.zh, c.en, (m.colors || []).join(" ")].join(" ").toLowerCase();
        var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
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
      if (countEl) countEl.innerHTML = "共 <b>" + current.length + "</b> 款";
      if (empty) empty.classList.toggle("is-show", current.length === 0);
    }
    chipsEl.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", chipsEl).forEach(function (c) { c.classList.remove("is-active"); });
      b.classList.add("is-active"); state.coll = b.getAttribute("data-coll") || ""; apply();
    });
    var t;
    if (input) input.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { state.q = input.value.trim(); apply(); }, 140); });
    if (sortEl) sortEl.addEventListener("change", function () { state.sort = sortEl.value; apply(); });
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest(".model-card__btn"); if (!btn) return;
      var card = btn.closest(".model-card");
      var n = parseInt(card.getAttribute("data-n"), 10);
      var idx = current.findIndex(function (it) { return it.m.n === n && it.coll.key === card.getAttribute("data-key"); });
      if (idx >= 0) openModal(current, idx, "all");
    });
    if (empty) $("button", empty).addEventListener("click", function () {
      input.value = ""; state.q = ""; state.coll = "";
      $$(".chip", chipsEl).forEach(function (c, i) { c.classList.toggle("is-active", i === 0); });
      apply();
    });
    apply();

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
      function done() { showToast("邮箱已复制：" + text); }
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
  if (selTrack && CATALOG.featured) {
    selTrack.innerHTML = CATALOG.featured.map(function (f) {
      var c = findColl(f.key); if (!c) return "";
      var m = null; for (var i = 0; i < c.models.length; i++) if (c.models[i].n === f.n) { m = c.models[i]; break; }
      if (!m) return "";
      return '<a class="sel-item" href="' + ROOT + "collections/" + c.key + '/#m=' + m.n + '">' +
        '<div class="sel-item__media"><img src="' + imgPath(c.key, m.n, "t") + '" width="440" height="' + (m.th || Math.round(440 * m.h / m.w)) + '" loading="lazy" decoding="async" alt="' + esc(c.zh) + " MODEL " + esc(m.model || m.n) + '"></div>' +
        '<div class="sel-item__meta"><span class="sel-item__model">MODEL<b>' + esc(m.model || m.n) + '</b></span><span class="sel-item__coll">' + esc(c.zh) + '</span></div>' +
        "</a>";
    }).join("");
    // re-evaluate carousel buttons after content injection
    $$("[data-carousel]").forEach(function (wrap) {
      var track = $(".sel-track", wrap); var next = $("[data-car-next]", wrap);
      if (track && next) { track.dispatchEvent(new Event("scroll")); }
    });
  }

  /* ---------------- Boot ---------------- */
  if (PAGE === "collection") initCollection();
  if (PAGE === "all") initAll();
})();
