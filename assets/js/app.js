/* Akshay Pimple Portfolio App (pure JS, zero deps) */
(function () {
  "use strict";
  var THEME_KEY = "ap_gh_theme_v1";
  var CAT_LABELS = {
    all: "All Tools",
    speed: "Speed & Input",
    audio: "Audio & Screen",
    calc: "Calculators",
    media: "Image & PDF",
    dev: "Dev & Text",
    auto: "Auto & Physics",
    fonts: "Fonts & Unicode",
    fun: "Timers & Fun"
  };
  var tools = Array.isArray(window.AKSHAY_TOOLS) ? window.AKSHAY_TOOLS : [];
  var activeCat = "all";
  var query = "";

  function $(id) { return document.getElementById(id); }

  function applyTheme(t) {
    var next = t === "night" ? "night" : "day";
    document.documentElement.setAttribute("data-theme", next);
    var btn = $("theme-toggle");
    if (btn) btn.textContent = next === "night" ? "Sun" : "Moon";
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  }

  function initTheme() {
    var saved = "day";
    try {
      var v = localStorage.getItem(THEME_KEY);
      if (v === "day" || v === "night") saved = v;
    } catch (e) {}
    applyTheme(saved);
    var btn = $("theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label", "Toggle Day and Night theme");
      btn.innerHTML = saved === "night" ? "&#9728;" : "&#9790;";
      btn.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "night" ? "day" : "night";
        applyTheme(next);
        btn.innerHTML = next === "night" ? "&#9728;" : "&#9790;";
      });
    }
  }

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderPills() {
    var wrap = $("cat-pills");
    if (!wrap) return;
    var counts = { all: tools.length };
    tools.forEach(function (t) {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    var order = ["all", "speed", "audio", "calc", "media", "dev", "auto", "fonts", "fun"];
    wrap.innerHTML = order.filter(function (k) { return counts[k]; }).map(function (k) {
      return '<button type="button" class="cat-pill' + (k === activeCat ? " active" : "") + '" data-cat="' + k + '">' +
        escapeHtml(CAT_LABELS[k]) + " (" + counts[k] + ")</button>";
    }).join("");
    wrap.querySelectorAll("[data-cat]").forEach(function (b) {
      b.addEventListener("click", function () {
        activeCat = b.getAttribute("data-cat") || "all";
        renderPills();
        renderTools();
      });
    });
  }

  function renderTools() {
    var grid = $("tools-grid");
    var count = $("tools-count");
    if (!grid) return;
    var q = query.trim().toLowerCase();
    var filtered = tools.filter(function (t) {
      var catOk = activeCat === "all" || t.category === activeCat;
      if (!catOk) return false;
      if (!q) return true;
      return (t.name + " " + t.desc + " " + t.slug + " " + t.category + " " + t.url).toLowerCase().indexOf(q) !== -1;
    });
    if (count) count.textContent = filtered.length + " of " + tools.length + " tools";
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">No tools matched "' + escapeHtml(query) + '". Try clearing the search or choosing All Tools.</div>';
      return;
    }
    grid.innerHTML = filtered.map(function (t) {
      var cleanHost = t.url.replace("https://", "").replace(/\/$/, "");
      return '<a class="tool-card" data-cat="' + escapeHtml(t.category) + '" href="' + escapeHtml(t.url) + '" target="_blank" rel="noopener noreferrer nofollow">' +
        '<div class="tool-card-top"><h3>' + escapeHtml(t.name) + '</h3><span class="tool-badge">' + escapeHtml(CAT_LABELS[t.category] || t.category) + '</span></div>' +
        "<p>" + escapeHtml(t.desc) + "</p>" +
        '<span class="tool-url">' + escapeHtml(cleanHost) + " &rarr;</span>" +
        "</a>";
    }).join("");
  }

  function initSearch() {
    var input = $("tools-search");
    if (!input) return;
    input.addEventListener("input", function () {
      query = input.value || "";
      renderTools();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== input && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        input.focus();
      }
    });
  }

  function initCopy() {
    var btn = $("copy-email-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var email = "akshaypimple880502@gmail.com";
      function ok() {
        var prev = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(function () { btn.textContent = prev; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(ok).catch(ok);
      } else {
        ok();
      }
    });
  }

  initTheme();
  renderPills();
  renderTools();
  initSearch();
  initCopy();
})();
