// Research map: identity at the centre, research directions around it, projects that expand from them.
// Data comes from _data/research.yml (embedded as JSON in the page).
(function () {
  "use strict";
  var fig = document.querySelector("[data-rp-map]");
  var dataEl = document.getElementById("rp-data");
  if (!fig || !dataEl) return;
  var DATA = JSON.parse(dataEl.textContent);
  var NS = "http://www.w3.org/2000/svg";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var svg = fig.querySelector("svg");
  var dirByKey = {};
  DATA.directions.forEach(function (d, i) { d.i = i; dirByKey[d.key] = d; });
  var projects = DATA.projects.filter(function (p) { return p.directions && p.directions.length; });

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function wrap(str, max) {
    var words = String(str).split(" "), lines = [], cur = "";
    words.forEach(function (w) {
      if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function colVars(d) { return "--c:" + d.color + ";--cd:" + (d.color_dark || d.color); }

  var state = { expanded: {}, hover: null, focusProject: null, layout: null };
  var nodes = { dirs: [], projs: [] }, edges = [];

  // ---------- layout ----------
  function computeLayout() {
    var narrow = fig.clientWidth < 640;
    var L = narrow
      ? { W: 640, H: 680, rx: 185, ry: 210, ox: 250, oy: 292, cr: 80, wrap: 17, fs: 1.3, narrow: true }
      : { W: 1120, H: 650, rx: 292, ry: 214, ox: 405, oy: 300, cr: 84, wrap: 18, fs: 1.12, narrow: false };
    L.cx = L.W / 2; L.cy = narrow ? L.H / 2 + 6 : 330;
    var n = DATA.directions.length;
    DATA.directions.forEach(function (d, i) {
      d.a = (-90 + (360 / n) * i) * Math.PI / 180;
      d.x = L.cx + L.rx * Math.cos(d.a); d.y = L.cy + L.ry * Math.sin(d.a);
    });
    // single-direction projects go outside their direction; shared ones sit inside, between their directions
    var singles = {};
    projects.forEach(function (p) {
      if (p.directions.length === 1) (singles[p.directions[0]] = singles[p.directions[0]] || []).push(p);
    });
    projects.forEach(function (p) {
      if (p.directions.length === 1) {
        var d = dirByKey[p.directions[0]], sib = singles[d.key], k = sib.indexOf(p), m = sib.length;
        var spread = (narrow ? 22 : 15) * Math.PI / 180, a = d.a + (k - (m - 1) / 2) * spread;
        p.x = L.cx + L.ox * Math.cos(a); p.y = L.cy + L.oy * Math.sin(a); p.inner = false; p.a = a;
      } else {
        var vx = 0, vy = 0;
        p.directions.forEach(function (key) { var d = dirByKey[key]; vx += Math.cos(d.a); vy += Math.sin(d.a); });
        vx /= p.directions.length; vy /= p.directions.length;
        var mag = Math.hypot(vx, vy), a2 = Math.atan2(vy, vx), f = 0.42 + 0.22 * mag;
        if (p.map && p.map.angle !== undefined) a2 = p.map.angle * Math.PI / 180;   // optional manual placement
        if (p.map && p.map.r !== undefined) f = p.map.r;
        p.x = L.cx + L.rx * f * Math.cos(a2); p.y = L.cy + L.ry * f * Math.sin(a2); p.inner = true; p.a = a2;
      }
    });
    return L;
  }

  // ---------- drawing ----------
  var gEdges, gNodes, gLabels;
  function draw() {
    var L = state.layout = computeLayout();
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 " + L.W + " " + L.H);
    svg.style.setProperty("--fs", L.fs);
    edges = []; nodes = { dirs: [], projs: [] };
    gEdges = el("g", { class: "rp-edges" }, svg);
    gNodes = el("g", { class: "rp-nodes" }, svg);
    gLabels = el("g", { class: "rp-labels" }, svg);

    // centre: identity
    var core = el("g", { class: "rp-core" }, gNodes);
    el("circle", { cx: L.cx, cy: L.cy, r: L.cr + 10, class: "rp-core-halo" }, core);
    el("circle", { cx: L.cx, cy: L.cy, r: L.cr, class: "rp-core-disc" }, core);
    var lines = wrap(DATA.core || DATA.identity, DATA.core ? 9 : 16), lh = 24 * L.fs;
    var t = el("text", { x: L.cx, y: L.cy - (lines.length - 1) * lh / 2 + 7 * L.fs, class: "rp-core-text", "text-anchor": "middle" }, core);
    lines.forEach(function (ln, i) { var s = el("tspan", { x: L.cx, dy: i ? lh : 0 }, t); s.textContent = ln; });

    // edges: centre -> directions
    DATA.directions.forEach(function (d) {
      var e = el("path", { class: "rp-edge rp-edge-core", style: colVars(d) }, gEdges);
      edges.push({ el: e, kind: "core", a: { x: L.cx, y: L.cy, core: true }, b: d, dir: d.key });
    });
    // edges: directions -> projects
    projects.forEach(function (p) {
      p.directions.forEach(function (key) {
        var d = dirByKey[key];
        var e = el("path", { class: "rp-edge rp-edge-proj", style: colVars(d) }, gEdges);
        edges.push({ el: e, kind: "proj", a: d, b: p, dir: key, proj: p.id });
      });
    });

    // direction nodes
    DATA.directions.forEach(function (d) {
      var g = el("g", { class: "rp-dir", style: colVars(d), tabindex: 0, role: "button", "aria-expanded": "false",
        "aria-label": d.title + ": " + d.blurb + ". Show projects." }, gNodes);
      el("circle", { class: "rp-dir-ring", r: 17 }, g);
      el("circle", { class: "rp-dir-dot", r: 10 }, g);
      var below = Math.sin(d.a) < 0.5;            // top and side directions: label under the node
      var dl = wrap(d.title, L.wrap), lh = 17 * L.fs;
      var y0 = below ? 36 * L.fs : -26 * L.fs - (dl.length - 1) * lh;
      var lab = el("text", { class: "rp-dir-label", "text-anchor": "middle", x: 0, y: y0 }, g);
      dl.forEach(function (ln, i) { var s = el("tspan", { x: 0, dy: i ? lh : 0 }, lab); s.textContent = ln; });
      nodes.dirs.push({ d: d, g: g, phase: d.i * 1.7 });
      g.addEventListener("click", function () { toggleDir(d.key); });
      g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggleDir(d.key); } });
      g.addEventListener("mouseenter", function () { setHover({ dir: d.key }); showDirInfo(d); });
      g.addEventListener("mouseleave", function () { setHover(null); hideTip(); });
      g.addEventListener("focus", function () { setHover({ dir: d.key }); showDirInfo(d); });
      g.addEventListener("blur", function () { setHover(null); hideTip(); });
    });

    // project nodes
    projects.forEach(function (p, i) {
      var d0 = dirByKey[p.directions[0]];
      var g = el("g", { class: "rp-proj" + (p.status === "ongoing" ? " is-ongoing" : ""), style: colVars(d0), tabindex: 0, role: "link",
        "aria-label": p.title + (p.venue ? ", " + p.venue + (p.year ? " " + p.year : "") : "") + ". " + p.summary }, gNodes);
      el("circle", { class: "rp-proj-hit", r: 16 }, g);
      el("circle", { class: "rp-proj-dot", r: 6 }, g);
      var c = Math.cos(p.a);
      var anchor = p.inner ? (Math.abs(p.x - L.cx) < 30 ? "middle" : p.x >= L.cx ? "start" : "end") : (c > 0.3 ? "start" : c < -0.3 ? "end" : "middle");
      var dx = anchor === "start" ? 11 : anchor === "end" ? -11 : 0;
      var dy = anchor === "middle" ? (Math.sin(p.a) < 0 ? -13 : 22) : 4;
      var lab;
      if (L.narrow) {
        // small screens: short, centred, wrapped labels under the node
        var lines = wrap(p.label, 13), up = p.inner && p.y < L.cy;   // inner nodes above the centre: label above
        lab = el("text", { class: "rp-proj-label", "text-anchor": "middle", x: 0, y: up ? -12 - (lines.length - 1) * 15 * L.fs : 24 }, gLabels);
        lines.forEach(function (ln, j) { var s = el("tspan", { x: 0, dy: j ? 15 * L.fs : 0 }, lab); s.textContent = ln; });
      } else {
        lab = el("text", { class: "rp-proj-label", "text-anchor": anchor, x: dx, y: dy }, gLabels);
        lab.textContent = p.label + (p.status === "ongoing" ? " · ongoing" : "");
      }
      var n = { p: p, g: g, lab: lab, e: 0, phase: 0.6 + i * 1.3 };
      nodes.projs.push(n);
      g.addEventListener("mouseenter", function (ev) { setHover({ proj: p.id }); showTip(n); });
      g.addEventListener("mouseleave", function () { setHover(null); hideTip(); });
      g.addEventListener("focus", function () { setHover({ proj: p.id }); showTip(n); });
      g.addEventListener("blur", function () { setHover(null); hideTip(); });
      g.addEventListener("pointerup", function (ev) {
        if (ev.pointerType === "touch" && state.focusProject !== p.id) {
          // first tap on touch: preview; second tap: go
          state.focusProject = p.id; setHover({ proj: p.id }); showTip(n); ev.preventDefault();
          return;
        }
        go(p);
      });
      g.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); go(p); } });
    });
    applyState(true);
    frame(performance.now(), true);
  }

  // ---------- state ----------
  function anyExpanded() { for (var k in state.expanded) if (state.expanded[k]) return true; return false; }
  function projExpanded(p) { return p.directions.some(function (k) { return state.expanded[k]; }); }
  function toggleDir(key) {
    state.expanded[key] = !state.expanded[key];
    applyState();
    var btn = fig.querySelector(".rp-showall");
    if (btn) btn.textContent = allExpanded() ? "Collapse all" : "Show all projects";
  }
  function allExpanded() { return DATA.directions.every(function (d) { return state.expanded[d.key]; }); }
  function setHover(h) { state.hover = h; applyState(); }

  function applyState() {
    var h = state.hover, anyExp = anyExpanded();
    nodes.dirs.forEach(function (n) {
      var k = n.d.key, on = !!state.expanded[k];
      n.g.setAttribute("aria-expanded", on ? "true" : "false");
      n.g.setAttribute("aria-label", n.d.title + ": " + n.d.blurb + (on ? ". Hide projects." : ". Show projects."));
      var lit = h ? (h.dir === k || (h.proj && projById(h.proj).directions.indexOf(k) >= 0)) : false;
      n.g.classList.toggle("is-open", on);
      n.g.classList.toggle("is-lit", lit);
      n.g.classList.toggle("is-dim", !!h && !lit);
    });
    nodes.projs.forEach(function (n) {
      var p = n.p, exp = projExpanded(p);
      var lit = h ? (h.proj === p.id || (h.dir && p.directions.indexOf(h.dir) >= 0)) : false;
      n.target = exp || lit ? 1 : 0;
      n.g.classList.toggle("is-lit", lit);
      n.g.classList.toggle("is-dim", !!h && !lit);
      n.g.classList.toggle("is-open", exp);
      n.lab.classList.toggle("is-on", exp || lit);
      n.lab.classList.toggle("is-dim", !!h && !lit);
      if (reduced) n.e = n.target;
    });
    edges.forEach(function (e) {
      var lit = false, open = false;
      if (e.kind === "core") { open = !!state.expanded[e.dir]; lit = h && (h.dir === e.dir || (h.proj && projById(h.proj).directions.indexOf(e.dir) >= 0)); }
      else { open = !!state.expanded[e.dir] || projExpanded(projById(e.proj)); lit = h && (h.proj === e.proj || h.dir === e.dir); }
      e.el.classList.toggle("is-open", open);
      e.el.classList.toggle("is-lit", !!lit);
      e.el.classList.toggle("is-dim", !!h && !lit);
    });
    fig.classList.toggle("has-open", anyExp);
    kick();
  }
  var byId = {};
  projects.forEach(function (p) { byId[p.id] = p; });
  function projById(id) { return byId[id]; }

  // ---------- info panel (below the map) ----------
  var info = fig.querySelector(".rp-info");
  var infoDefault = info ? info.innerHTML : "";
  function setInfo(parts) {
    if (!info) return;
    info.innerHTML = "";
    if (!parts) { info.innerHTML = infoDefault; info.classList.remove("is-on"); return; }
    parts.forEach(function (pt) {
      var e = document.createElement(pt.href ? "a" : "span");
      e.className = pt.cls; e.textContent = pt.text;
      if (pt.href) { e.href = pt.href; e.addEventListener("click", function (ev) { ev.preventDefault(); pt.go(); }); }
      info.appendChild(e);
    });
    info.classList.add("is-on");
  }
  function showTip(n) {
    var p = n.p;
    var venue = p.status === "ongoing" ? "Ongoing research" : (p.venue || "") + (p.year ? " " + p.year : "");
    setInfo([
      { cls: "rp-info-venue", text: venue },
      { cls: "rp-info-title", text: p.title },
      { cls: "rp-info-sum", text: p.summary },
      { cls: "rp-info-go", text: "Go to project ↓", href: "#p-" + p.id, go: function () { go(p); } },
    ]);
  }
  function showDirInfo(d) {
    var n = projects.filter(function (p) { return p.directions.indexOf(d.key) >= 0; }).length;
    setInfo([
      { cls: "rp-info-venue", text: n + " project" + (n === 1 ? "" : "s") },
      { cls: "rp-info-title", text: d.title },
      { cls: "rp-info-sum", text: d.blurb },
    ]);
  }
  function hideTip() { if (!state.focusProject) setInfo(null); }
  function go(p) {
    var target = document.getElementById("p-" + p.id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", "#p-" + p.id);
    target.classList.add("is-flash");
    setTimeout(function () { target.classList.remove("is-flash"); }, 1600);
  }

  // ---------- animation loop (gentle float + expansion easing) ----------
  var running = false, visible = true, t0 = performance.now();
  function pos(node, t) {
    if (node.core) return { x: node.x, y: node.y };
    var amp = reduced ? 0 : 2.4, ph = node._phase || 0;
    return { x: node.x + amp * Math.sin(t / 2300 + ph), y: node.y + amp * Math.cos(t / 2900 + ph * 1.3) };
  }
  function curve(a, b) {
    var L = state.layout, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    var qx = mx + (L.cx - mx) * 0.12, qy = my + (L.cy - my) * 0.12;
    return "M" + a.x.toFixed(1) + "," + a.y.toFixed(1) + " Q" + qx.toFixed(1) + "," + qy.toFixed(1) + " " + b.x.toFixed(1) + "," + b.y.toFixed(1);
  }
  function frame(now, once) {
    var L = state.layout, t = now - t0, settling = false;
    DATA.directions.forEach(function (d, i) { d._phase = i * 1.7; });
    nodes.dirs.forEach(function (n) {
      var q = pos(n.d, t);
      n.d._x = q.x; n.d._y = q.y;
      n.g.setAttribute("transform", "translate(" + q.x.toFixed(1) + "," + q.y.toFixed(1) + ")");
    });
    nodes.projs.forEach(function (n) {
      n.p._phase = n.phase;
      if (Math.abs(n.target - n.e) > 0.002) { n.e += (n.target - n.e) * 0.14; settling = true; } else n.e = n.target;
      var q = pos(n.p, t), e = n.e;
      // collapsed projects rest a little closer to their first direction, then glide out when expanded
      var d0 = dirByKey[n.p.directions[0]];
      var x = d0.x + (q.x - d0.x) * (0.72 + 0.28 * e), y = d0.y + (q.y - d0.y) * (0.72 + 0.28 * e);
      n.p._x = x; n.p._y = y;
      n.g.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")");
      n.g.style.setProperty("--e", e.toFixed(3));
      n.lab.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")");
      n.lab.style.opacity = n.lab.classList.contains("is-dim") ? Math.min(e, 0.35) : e;
    });
    edges.forEach(function (e) {
      var a = e.a.core ? { x: L.cx, y: L.cy } : { x: e.a._x, y: e.a._y };
      var b = { x: e.b._x, y: e.b._y };
      if (e.a.core) { var ang = Math.atan2(b.y - a.y, b.x - a.x); a = { x: L.cx + (L.cr + 2) * Math.cos(ang), y: L.cy + (L.cr + 2) * Math.sin(ang) }; }
      e.el.setAttribute("d", curve(a, b));
      if (e.kind === "proj") {
        var n = nodesById[e.proj];
        e.el.style.setProperty("--e", n ? n.e.toFixed(3) : 0);
      }
    });
    if (once) return;
    if (visible && (!reduced || settling)) requestAnimationFrame(frame); else running = false;
  }
  var nodesById = {};
  function index() { nodes.projs.forEach(function (n) { nodesById[n.p.id] = n; }); }
  function kick() {
    index();
    if (!running && visible) { running = true; requestAnimationFrame(frame); }
  }

  // ---------- controls ----------
  var showAll = fig.querySelector(".rp-showall");
  if (showAll) showAll.addEventListener("click", function () {
    var all = !allExpanded();
    DATA.directions.forEach(function (d) { state.expanded[d.key] = all; });
    showAll.textContent = all ? "Collapse all" : "Show all projects";
    applyState();
  });
  document.addEventListener("pointerdown", function (ev) {
    if (!fig.contains(ev.target)) { state.focusProject = null; setHover(null); hideTip(); }
  });

  // ---------- boot ----------
  fig.classList.add("is-ready");
  draw();
  index();
  kick();
  var lastNarrow = state.layout.narrow;
  window.addEventListener("resize", function () {
    var narrow = fig.clientWidth < 640;
    if (narrow !== lastNarrow) { lastNarrow = narrow; draw(); index(); kick(); }
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(fig);
  }
})();
