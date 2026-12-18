/* Figures for _projects/5_project.html (genre steering for music generation) */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function small(t, size) { t.setAttribute("font-size", String(size || 12)); return t; }
  function bold(t) { t.setAttribute("font-weight", "600"); return t; }
  // genre styling: fill class, text class
  var G = {
    rock: { f: "f-warm", t: "t-warm", s: "s-warm", name: "Rock" },
    classical: { f: "f-accent", t: "t-accent", s: "s-accent", name: "Classical" },
    jazz: { f: "f-good", t: "t-ink", s: "s-good", name: "Jazz" },
    electronic: { f: "f-brand", t: "t-brand", s: "s-brand", name: "Electronic" }
  };
  function arrowHead(parent, x1, y1, x2, y2, cls, size) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = size || 10;
    return XP.el("path", { d: "M" + x2 + "," + y2 + " L" + (x2 - s * Math.cos(a - 0.4)) + "," + (y2 - s * Math.sin(a - 0.4)) + " L" + (x2 - s * Math.cos(a + 0.4)) + "," + (y2 - s * Math.sin(a + 0.4)) + " Z" }, parent, cls);
  }
  function setArrowHead(p, x1, y1, x2, y2, s) {
    var a = Math.atan2(y2 - y1, x2 - x1);
    p.setAttribute("d", "M" + x2 + "," + y2 + " L" + (x2 - s * Math.cos(a - 0.4)) + "," + (y2 - s * Math.sin(a - 0.4)) + " L" + (x2 - s * Math.cos(a + 0.4)) + "," + (y2 - s * Math.sin(a + 0.4)) + " Z");
  }

  /* ---------- Figure 1: generate, find direction, steer ---------- */
  (function () {
    var fig = document.getElementById("fig-ms-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var NT = 30, X0 = 40, X1 = 660, TY = 52;
    var tw = (X1 - X0) / NT;
    var STEER_AT = 14; // tokens from here on are steered

    small(XP.text(svg, X0, 16, "Music being generated, one token at a time →", "t-muted"), 12);
    var toks = [];
    for (var i = 0; i < NT; i++) {
      var h = 10 + 26 * Math.abs(Math.sin(i * 1.3) * 0.7 + Math.sin(i * 0.37) * 0.3);
      var x = X0 + i * tw + 2;
      toks.push({
        a: XP.el("rect", { x: x, y: TY - h / 2, width: tw - 4, height: h, rx: 2 }, svg, "f-warm"),
        b: XP.el("rect", { x: x, y: TY - h / 2, width: tw - 4, height: h, rx: 2 }, svg, "f-accent")
      });
    }
    var steerMark = XP.el("line", { x1: X0 + STEER_AT * tw, y1: 26, x2: X0 + STEER_AT * tw, y2: 80, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, svg, "s-ink");
    var steerLab = small(XP.text(svg, X0 + STEER_AT * tw + 6, 90, "steering switched on", "t-muted"), 11);

    // map panel
    var MX = 20, MY = 106, MW = 400, MH = 250;
    XP.el("rect", { x: MX, y: MY, width: MW, height: MH, rx: 12 }, svg, "f-panel");
    small(XP.text(svg, MX + 14, MY + 22, "Inside the model: a map of genres", "t-ink"), 13).setAttribute("font-weight", "600");
    var regions = XP.el("g", {}, svg);
    var C = { rock: [110, 260], classical: [330, 180], jazz: [300, 310], electronic: [150, 165] };
    Object.keys(C).forEach(function (k) {
      XP.el("ellipse", { cx: C[k][0], cy: C[k][1], rx: 62, ry: 36 }, regions, G[k].f).setAttribute("opacity", 0.18);
      bold(small(XP.text(regions, C[k][0], C[k][1] + 4, G[k].name, G[k].t, "middle"), 12));
    });
    var arrowG = XP.el("g", {}, svg);
    var arrLine = XP.el("line", { "stroke-width": 3, "stroke-linecap": "round" }, arrowG, "s-accent");
    var arrHead = arrowHead(arrowG, 0, 0, 1, 0, "f-accent", 12);
    var arrLab = small(XP.text(arrowG, 0, 0, "“classical” direction", "t-accent", "middle"), 11.5);
    var trail = XP.el("polyline", { points: "", fill: "none", "stroke-width": 1.5, "stroke-dasharray": "3 3" }, svg, "s-ink");
    var dot = XP.el("circle", { r: 8, "stroke-width": 2 }, svg, "f-bg s-ink");

    // meter panel
    var PX = 440, PW = 240;
    XP.el("rect", { x: PX, y: MY, width: PW, height: MH, rx: 12 }, svg, "f-panel");
    bold(small(XP.text(svg, PX + 14, MY + 22, "What the new music sounds like", "t-ink"), 13));
    var bars = ["rock", "classical"].map(function (k, j) {
      var y = MY + 60 + j * 60;
      small(XP.text(svg, PX + 14, y, G[k].name, G[k].t), 12.5);
      XP.el("rect", { x: PX + 14, y: y + 8, width: PW - 28, height: 14, rx: 7 }, svg, "f-bg");
      return XP.el("rect", { x: PX + 14, y: y + 8, width: 0, height: 14, rx: 7 }, svg, G[k].f);
    });
    var keep = small(XP.text(svg, PX + 14, MY + 210, "", "t-ink"), 12);
    var keep2 = small(XP.text(svg, PX + 14, MY + 228, "", "t-muted"), 11.5);

    var start = [C.rock[0] + 10, C.rock[1] - 6], end = [C.classical[0] - 24, C.classical[1] + 24];
    var dx = end[0] - start[0], dy = end[1] - start[1];

    XP.timeline(fig, {
      duration: 11.5,
      phases: [
        [0, "MusicGen writes music one small audio token at a time. This clip starts as rock."],
        [2.6, "Inside, the model’s state is a point on a hidden map where genres occupy different regions."],
        [4.8, "A probe trained on real clips points out the direction toward “classical”."],
        [6.6, "Steering nudges the state along that direction for every new token."],
        [9.4, "The new tokens take on the classical style. No retraining, no new prompt."]
      ],
      draw: function (t) {
        var gen = XP.clamp(t / 2.4, 0, 1) * STEER_AT; // first tokens
        var gen2 = XP.clamp((t - 6.8) / 3.0, 0, 1) * (NT - STEER_AT);
        var steer = XP.seg(t, 6.8, 9.2);
        for (var i = 0; i < NT; i++) {
          var shown = i < STEER_AT ? XP.clamp(gen - i, 0, 1) : XP.clamp(gen2 - (i - STEER_AT), 0, 1);
          var cls = i < STEER_AT ? 0 : XP.clamp((i - STEER_AT + 1) / 6, 0, 1); // gradual shift
          toks[i].a.setAttribute("opacity", shown * (1 - cls));
          toks[i].b.setAttribute("opacity", shown * cls);
        }
        var m = XP.seg(t, 6.6, 7.2);
        steerMark.setAttribute("opacity", m); steerLab.setAttribute("opacity", m);
        regions.setAttribute("opacity", XP.seg(t, 2.6, 3.8));
        // arrow
        var ap = XP.seg(t, 4.8, 6.2);
        var ax2 = start[0] + dx * 0.92 * ap, ay2 = start[1] + dy * 0.92 * ap;
        arrLine.setAttribute("x1", start[0]); arrLine.setAttribute("y1", start[1]);
        arrLine.setAttribute("x2", ax2); arrLine.setAttribute("y2", ay2);
        setArrowHead(arrHead, start[0], start[1], ax2 + dx * 0.001, ay2 + dy * 0.001, 12);
        arrowG.setAttribute("opacity", ap > 0 ? 1 - 0.55 * steer : 0);
        arrLab.setAttribute("x", (start[0] + end[0]) / 2 + 38); arrLab.setAttribute("y", (start[1] + end[1]) / 2 + 16);
        arrLab.setAttribute("opacity", XP.seg(t, 5.6, 6.4));
        // dot: wander in rock, then move
        var wob = t < 6.8 ? 1 : 1 - steer;
        var px = start[0] + dx * steer + 8 * Math.sin(t * 2.1) * wob, py = start[1] + dy * steer + 5 * Math.cos(t * 2.7) * wob;
        dot.setAttribute("cx", px); dot.setAttribute("cy", py);
        dot.setAttribute("opacity", XP.seg(t, 0.4, 1.2));
        trail.setAttribute("points", steer > 0 ? start[0] + "," + start[1] + " " + px.toFixed(1) + "," + py.toFixed(1) : "");
        // meter
        var full = PW - 28, shift = steer;
        bars[0].setAttribute("width", full * (0.85 - 0.6 * shift) * XP.seg(t, 0.4, 1.6));
        bars[1].setAttribute("width", full * (0.1 + 0.7 * shift) * XP.seg(t, 0.4, 1.6));
        var k = XP.seg(t, 9.4, 10.2);
        keep.textContent = "Kept: tempo and melodic line";
        keep2.textContent = "Changed: genre character";
        keep.setAttribute("opacity", k); keep2.setAttribute("opacity", k);
      }
    });
  })();

  /* ---------- Figure 2: step-through on a 2-D genre map ---------- */
  (function () {
    var svg = document.getElementById("ms-steps-svg");
    var steps = document.getElementById("ms-steps");
    if (!svg || !steps) return;
    var keys = ["rock", "classical", "jazz", "electronic"];
    var C = { rock: [170, 210], classical: [470, 110], jazz: [450, 240], electronic: [230, 90] };
    var pts = [], seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    XP.el("rect", { x: 20, y: 14, width: 660, height: 292, rx: 12 }, svg, "f-panel");
    keys.forEach(function (k) {
      for (var i = 0; i < 26; i++) {
        var r = 46 * Math.sqrt(rnd()), a = rnd() * 6.283;
        var c = XP.el("circle", { cx: C[k][0] + r * Math.cos(a) * 1.3, cy: C[k][1] + r * Math.sin(a) * 0.8, r: 4.2 }, svg, "f-muted");
        c.style.transition = "fill 0.5s ease";
        pts.push({ c: c, k: k });
      }
    });
    var all = [];
    function fade(e) { e.style.transition = "opacity 0.5s ease"; all.push(e); return e; }
    var lab0 = fade(small(XP.text(svg, 350, 296, "each dot = one 10-second clip, as the model sees it", "t-muted", "middle"), 12));
    var labels = fade(XP.el("g", {}, svg));
    keys.forEach(function (k) {
      var y = C[k][1] < 160 ? C[k][1] - 50 : C[k][1] + 62;
      bold(small(XP.text(labels, C[k][0], y, G[k].name, G[k].t, "middle"), 13));
    });
    // probe boundary + direction (rock -> classical)
    var probe = fade(XP.el("g", {}, svg));
    var mx = (C.rock[0] + C.classical[0]) / 2, my = (C.rock[1] + C.classical[1]) / 2;
    var dx = C.classical[0] - C.rock[0], dy = C.classical[1] - C.rock[1], L = Math.hypot(dx, dy);
    var ux = dx / L, uy = dy / L;
    XP.el("line", { x1: mx - uy * 150, y1: my + ux * 150, x2: mx + uy * 150, y2: my - ux * 150, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, probe, "s-ink");
    XP.el("line", { x1: mx - ux * 50, y1: my - uy * 50, x2: mx + ux * 50, y2: my + uy * 50, "stroke-width": 3.5 }, probe, "s-accent");
    arrowHead(probe, mx, my, mx + ux * 56, my + uy * 56, "f-accent", 13);
    small(XP.text(probe, mx + 2, my + 46, "probe direction r", "t-accent", "end"), 12);
    // steer: one point moving
    var steerG = fade(XP.el("g", {}, svg));
    var sx = C.rock[0] + 20, sy = C.rock[1] - 8;
    var ex = sx + ux * 250, ey = sy + uy * 250;
    XP.el("line", { x1: sx, y1: sy, x2: ex, y2: ey, "stroke-width": 1.6, "stroke-dasharray": "3 4" }, steerG, "s-ink");
    XP.el("circle", { cx: sx, cy: sy, r: 8, "stroke-width": 2 }, steerG, "f-bg s-warm");
    var mover = XP.el("circle", { cx: sx, cy: sy, r: 8, "stroke-width": 2.5 }, steerG, "f-bg s-accent");
    small(XP.text(steerG, ex + 12, ey + 30, "h + α·r, then rescale", "t-ink"), 12);
    var raf = 0;

    function show(i) {
      pts.forEach(function (p) { p.c.setAttribute("class", i >= 1 ? G[p.k].f : "f-muted"); p.c.setAttribute("opacity", i >= 3 ? 0.35 : i >= 1 ? 0.8 : 0.6); });
      lab0.setAttribute("opacity", i === 0 ? 1 : 0);
      labels.setAttribute("opacity", i >= 1 ? 1 : 0);
      probe.setAttribute("opacity", i >= 2 ? 1 : 0);
      steerG.setAttribute("opacity", i >= 3 ? 1 : 0);
      cancelAnimationFrame(raf);
      if (i >= 3) {
        var t0 = performance.now();
        (function tick(now) {
          var p = XP.reduced ? 1 : XP.ease(XP.clamp((now - t0) / 1400, 0, 1));
          mover.setAttribute("cx", sx + (ex - sx) * p); mover.setAttribute("cy", sy + (ey - sy) * p);
          if (p < 1) raf = requestAnimationFrame(tick);
        })(t0);
      } else {
        mover.setAttribute("cx", sx); mover.setAttribute("cy", sy);
      }
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: steering-strength slider ---------- */
  (function () {
    var svg = document.getElementById("ms-toy-svg");
    var input = document.getElementById("ms-alpha");
    var out = document.getElementById("ms-alpha-val");
    var pair = document.getElementById("ms-pair");
    if (!svg || !input || !pair) return;
    var PAIRS = [["rock", "classical"], ["classical", "electronic"], ["electronic", "jazz"], ["jazz", "rock"]];
    var O = [70, 240], S = 190; // origin and arrow length
    var hA = -0.35, rA = -1.35; // angles (radians, SVG y grows downward)
    var H = [O[0] + S * Math.cos(hA), O[1] + S * Math.sin(hA)];
    var Rv = [O[0] + S * Math.cos(rA), O[1] + S * Math.sin(rA)];

    XP.el("line", { x1: H[0], y1: H[1], x2: Rv[0], y2: Rv[1], "stroke-width": 1.4, "stroke-dasharray": "4 4" }, svg, "s-rule");
    var hLine = XP.el("line", { x1: O[0], y1: O[1], x2: H[0], y2: H[1], "stroke-width": 3 }, svg, "s-warm");
    var hHead = arrowHead(svg, O[0], O[1], H[0], H[1], "f-warm", 11);
    var rLine = XP.el("line", { x1: O[0], y1: O[1], x2: Rv[0], y2: Rv[1], "stroke-width": 3 }, svg, "s-accent");
    var rHead = arrowHead(svg, O[0], O[1], Rv[0], Rv[1], "f-accent", 11);
    var hLab = small(XP.text(svg, H[0] + 10, H[1] + 4, "", "t-warm"), 12);
    var rLab = small(XP.text(svg, Rv[0] + 10, Rv[1] - 2, "", "t-accent"), 12);
    var res = XP.el("line", { x1: O[0], y1: O[1], "stroke-width": 3.5 }, svg, "s-ink");
    var resHead = arrowHead(svg, O[0], O[1], O[0] + 1, O[1], "f-muted", 12);
    var resDot = XP.el("circle", { r: 6, "stroke-width": 2 }, svg, "f-bg s-ink");
    var resLab = bold(small(XP.text(svg, 0, 0, "steered state", "t-ink"), 12));
    XP.el("circle", { cx: O[0], cy: O[1], r: 3 }, svg, "f-muted");

    // mixing bar
    var BX = 380, BW = 290, BY = 90;
    bold(small(XP.text(svg, BX, 40, "What the steered state is made of", "t-ink"), 13));
    var barA = XP.el("rect", { x: BX, y: BY, height: 26, rx: 4 }, svg, "f-warm");
    var barB = XP.el("rect", { y: BY, height: 26, rx: 4 }, svg, "f-accent");
    var tA = small(XP.text(svg, BX, BY - 8, "", "t-warm"), 12);
    var tB = small(XP.text(svg, BX + BW, BY - 8, "", "t-accent", "end"), 12);
    // strength scale with the paper's search range shaded
    var SY = 175;
    small(XP.text(svg, BX, SY - 12, "strength α", "t-muted"), 11.5);
    XP.el("rect", { x: BX + 0.3 * BW, y: SY - 4, width: 0.7 * BW, height: 8, rx: 4 }, svg, "f-accent-soft");
    XP.el("line", { x1: BX, y1: SY, x2: BX + BW, y2: SY, "stroke-width": 1.5 }, svg, "s-ink");
    [0, 0.3, 1].forEach(function (v) { small(XP.text(svg, BX + v * BW, SY + 20, String(v), "t-muted", "middle"), 11); });
    small(XP.text(svg, BX + 0.65 * BW, SY + 38, "range searched in the paper", "t-accent", "middle"), 11);
    var knob = XP.el("circle", { cy: SY, r: 7, "stroke-width": 2 }, svg, "f-bg s-ink");

    function render() {
      var a = parseFloat(input.value), p = PAIRS[parseInt(pair.value, 10) || 0];
      var A = G[p[0]], B = G[p[1]];
      hLine.setAttribute("class", A.s); hHead.setAttribute("class", A.f);
      rLine.setAttribute("class", B.s); rHead.setAttribute("class", B.f);
      barA.setAttribute("class", A.f); barB.setAttribute("class", B.f);
      hLab.setAttribute("class", A.t); rLab.setAttribute("class", B.t);
      tA.setAttribute("class", A.t); tB.setAttribute("class", B.t);
      hLab.textContent = "now: " + A.name.toLowerCase() + " (h)";
      rLab.textContent = B.name.toLowerCase() + " direction (r)";
      var wA = 1 / (1 + a), wB = a / (1 + a);
      var px = O[0] + (H[0] - O[0]) * wA + (Rv[0] - O[0]) * wB, py = O[1] + (H[1] - O[1]) * wA + (Rv[1] - O[1]) * wB;
      res.setAttribute("x2", px); res.setAttribute("y2", py);
      setArrowHead(resHead, O[0], O[1], px, py, 12);
      resDot.setAttribute("cx", px); resDot.setAttribute("cy", py);
      resLab.setAttribute("x", px + 12); resLab.setAttribute("y", py - 8);
      barA.setAttribute("width", Math.max(0, BW * wA - 2));
      barB.setAttribute("x", BX + BW * wA); barB.setAttribute("width", BW * wB);
      tA.textContent = Math.round(wA * 100) + "% " + A.name.toLowerCase() + " state";
      tB.textContent = wB > 0.001 ? Math.round(wB * 100) + "% " + B.name.toLowerCase() + " push" : "";
      knob.setAttribute("cx", BX + a * BW);
      out.textContent = a.toFixed(2);
    }
    input.addEventListener("input", render);
    pair.addEventListener("change", render);
    render();
  })();

  /* ---------- Results: listening study (Table II) ---------- */
  (function () {
    var svg = document.getElementById("ms-pref-svg");
    if (!svg) return;
    var T = ["Rock → Classical", "Classical → Electronic", "Electronic → Jazz", "Jazz → Rock"];
    var MUS = [80.5, 73.8, 78.5, 80.5], GEN = [72.6, 59.5, 69.6, 70.0];
    var L = 200, R = 670, top = 40, rowH = 58;
    var x = function (v) { return L + (v / 100) * (R - L); };
    XP.el("rect", { x: L, y: 12, width: 12, height: 12, rx: 2 }, svg, "f-accent");
    small(XP.text(svg, L + 18, 22, "trained musicians (7)", "t-ink"), 12);
    XP.el("rect", { x: L + 170, y: 12, width: 12, height: 12, rx: 2 }, svg, "f-warm");
    small(XP.text(svg, L + 188, 22, "non-musicians (17)", "t-ink"), 12);
    [0, 25, 50, 75, 100].forEach(function (v) {
      XP.el("line", { x1: x(v), y1: top - 4, x2: x(v), y2: top + rowH * 4, "stroke-dasharray": v === 50 ? "5 4" : "2 4", "stroke-width": v === 50 ? 1.5 : 1 }, svg, v === 50 ? "s-ink" : "s-rule");
      small(XP.text(svg, x(v), top + rowH * 4 + 16, v + "%", "t-muted", "middle"), 11);
    });
    small(XP.text(svg, x(50), top + rowH * 4 + 32, "50% = no preference", "t-muted", "middle"), 11);
    T.forEach(function (name, i) {
      var y = top + i * rowH + 8;
      small(XP.text(svg, L - 10, y + 22, name, "t-ink", "end"), 12.5);
      [[MUS[i], "f-accent"], [GEN[i], "f-warm"]].forEach(function (d, j) {
        var yy = y + j * 20;
        XP.el("rect", { x: L, y: yy, width: x(d[0]) - L, height: 16, rx: 3 }, svg, d[1]);
        var lab = d[0].toFixed(1) + "%" + (i === 1 && j === 1 ? "  (not significant)" : "");
        small(XP.text(svg, x(d[0]) + 6, yy + 13, lab, "t-ink"), 11.5);
      });
    });
  })();

  /* ---------- Results: CLAP change (Table I) ---------- */
  (function () {
    var svg = document.getElementById("ms-clap-svg");
    if (!svg) return;
    var T = ["Rock →\nClassical", "Classical →\nElectronic", "Electronic →\nJazz", "Jazz →\nRock"];
    var ST = [0.1081, 0.2057, -0.0359, 0.1515], PR = [0.0963, 0.1276, -0.0878, 0.0466];
    var L = 80, R = 680, top = 40, bot = 240, VMAX = 0.25, VMIN = -0.1;
    var y = function (v) { return top + ((VMAX - v) / (VMAX - VMIN)) * (bot - top); };
    XP.el("rect", { x: L, y: 10, width: 12, height: 12, rx: 2 }, svg, "f-accent");
    small(XP.text(svg, L + 18, 20, "steered", "t-ink"), 12);
    XP.el("rect", { x: L + 100, y: 10, width: 12, height: 12, rx: 2 }, svg, "f-muted");
    small(XP.text(svg, L + 118, 20, "prompted", "t-ink"), 12);
    [-0.1, 0, 0.1, 0.2].forEach(function (v) {
      XP.el("line", { x1: L, y1: y(v), x2: R, y2: y(v), "stroke-dasharray": v === 0 ? "" : "2 4" }, svg, v === 0 ? "s-ink" : "s-rule");
      small(XP.text(svg, L - 8, y(v) + 4, (v > 0 ? "+" : "") + v.toFixed(1), "t-muted", "end"), 11);
    });
    var yl = small(XP.text(svg, 22, (top + bot) / 2, "change in CLAP score", "t-muted", "middle"), 11.5);
    yl.setAttribute("transform", "rotate(-90 22 " + (top + bot) / 2 + ")");
    var gw = (R - L) / 4;
    T.forEach(function (name, i) {
      var cx = L + gw * i + gw / 2;
      name.split("\n").forEach(function (part, j) { small(XP.text(svg, cx, bot + 22 + j * 15, part, "t-ink", "middle"), 12); });
      [[ST[i], "f-accent", -1], [PR[i], "f-muted", 1]].forEach(function (d) {
        var bx = cx + (d[2] < 0 ? -40 : 2), y0 = y(0), y1 = y(d[0]);
        XP.el("rect", { x: bx, y: Math.min(y0, y1), width: 38, height: Math.abs(y1 - y0), rx: 2 }, svg, d[1]);
        small(XP.text(svg, bx + 19, d[0] >= 0 ? y1 - 5 : y1 + 14, (d[0] >= 0 ? "+" : "−") + Math.abs(d[0]).toFixed(3), "t-ink", "middle"), 11);
      });
    });
  })();
})();
