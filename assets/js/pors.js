// PoRs page: interactive timeline, filterable gallery with lightbox, countries map hover.
(function () {
  "use strict";

  // ---------- timeline ----------
  document.querySelectorAll("[data-tl]").forEach(function (tl) {
    var nodes = Array.prototype.slice.call(tl.querySelectorAll(".tl-node"));
    function show(node) {
      nodes.forEach(function (n) {
        var on = n === node;
        n.classList.toggle("is-active", on);
        n.setAttribute("aria-selected", on ? "true" : "false");
        n.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(n.getAttribute("aria-controls"));
        if (panel) panel.classList.toggle("is-active", on);
      });
    }
    nodes.forEach(function (n, i) {
      n.tabIndex = n.classList.contains("is-active") ? 0 : -1;
      n.addEventListener("mouseenter", function () {
        if (window.matchMedia && window.matchMedia("(hover: hover)").matches) show(n);
      });
      n.addEventListener("focus", function () { show(n); });
      n.addEventListener("click", function () { show(n); });
      n.addEventListener("keydown", function (e) {
        var j = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % nodes.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + nodes.length) % nodes.length;
        if (j !== null) { e.preventDefault(); nodes[j].focus(); }
      });
    });
  });

  // ---------- gallery filters ----------
  var gal = document.querySelector("[data-gal]");
  document.querySelectorAll(".gal-chip").forEach(function (chip, _, chips) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) { c.classList.toggle("is-active", c === chip); });
      if (!gal) return;
      gal.querySelectorAll(".gal-item").forEach(function (item) {
        item.classList.toggle("is-hidden", f !== "all" && item.getAttribute("data-group") !== f);
      });
    });
  });

  // ---------- lightbox (any link inside .gal or .por-gallery) ----------
  var lb = document.querySelector(".lb");
  if (lb) {
    var img = lb.querySelector("img"), cap = lb.querySelector("figcaption");
    var list = [], idx = 0, lastFocus = null;
    function visibleLinks() {
      return Array.prototype.slice.call(document.querySelectorAll(".gal a, .por-gallery a")).filter(function (a) {
        return a.offsetParent !== null || !a.closest(".is-hidden");
      });
    }
    function render() {
      var a = list[idx];
      img.src = a.getAttribute("href");
      img.alt = (a.querySelector("img") || {}).alt || "";
      cap.textContent = a.getAttribute("data-caption") || "";
    }
    function open(a) {
      list = visibleLinks();
      idx = Math.max(0, list.indexOf(a));
      lastFocus = a;
      render();
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    function step(d) { idx = (idx + d + list.length) % list.length; render(); }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest(".gal a, .por-gallery a");
      if (!a) return;
      e.preventDefault();
      open(a);
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { step(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }

  // ---------- countries map ----------
  var map = document.querySelector(".countries-map");
  if (map) {
    var wrap = map.parentNode, tip = wrap.querySelector(".map-tip");
    var items = document.querySelectorAll(".map-list li");
    function focus(name) {
      map.classList.toggle("has-focus", !!name);
      map.querySelectorAll(".cm-visited").forEach(function (p) {
        p.classList.toggle("is-focus", p.getAttribute("data-country") === name);
      });
      items.forEach(function (li) { li.classList.toggle("is-focus", li.getAttribute("data-country") === name); });
    }
    map.querySelectorAll(".cm-visited").forEach(function (p) {
      var name = p.getAttribute("data-country");
      var t = p.querySelector("title");
      if (t) t.parentNode.removeChild(t); // use our own tooltip
      p.addEventListener("mouseenter", function () { focus(name); if (tip) { tip.textContent = name; tip.classList.add("is-on"); } });
      p.addEventListener("mousemove", function (e) {
        if (!tip) return;
        var r = wrap.getBoundingClientRect();
        tip.style.left = e.clientX - r.left + "px";
        tip.style.top = e.clientY - r.top + "px";
      });
      p.addEventListener("mouseleave", function () { focus(null); if (tip) tip.classList.remove("is-on"); });
    });
    items.forEach(function (li) {
      li.addEventListener("mouseenter", function () { focus(li.getAttribute("data-country")); });
      li.addEventListener("mouseleave", function () { focus(null); });
    });
  }
})();
