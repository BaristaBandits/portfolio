/* Figures for _projects/6_project.html (RFconstruct) */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function hash(i, k) { var x = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return x - Math.floor(x); }
  function inPoly(x, y, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function pts(poly) { return poly.map(function (p) { return p.join(","); }).join(" "); }

  // side view of a car (schematic), ground at y = 200
  var CAR = [[185, 196], [183, 152], [200, 138], [268, 130], [312, 88], [418, 85], [462, 128], [518, 140], [532, 162], [528, 196]];
  var WHEELS = [[248, 196], [466, 196]];

  function radarIcon(parent, x, y, vertical, cls) {
    var g = XP.el("g", {}, parent);
    var w = vertical ? 14 : 30, h = vertical ? 30 : 14;
    XP.el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 2 }, g, cls);
    for (var i = 0; i < 4; i++) {
      var o = -10.5 + i * 7;
      XP.el("rect", vertical ? { x: x - 2.5, y: y + o - 1.5, width: 5, height: 3 } : { x: x + o - 1.5, y: y - 2.5, width: 3, height: 5 }, g, "f-bg");
    }
    return g;
  }

  /* ---------- Figure 2 (hero): sparse echoes -> fusion -> stacking -> completion ---------- */
  (function () {
    var fig = document.getElementById("rf-fig-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var GROUND = 214, ROAD = 300;

    XP.el("line", { x1: 30, y1: GROUND, x2: 670, y2: GROUND, "stroke-width": 1 }, svg, "s-rule");
    XP.el("line", { x1: 30, y1: ROAD + 22, x2: 670, y2: ROAD + 22, "stroke-width": 1 }, svg, "s-rule");
    var ghost = XP.el("polygon", { points: pts(CAR), fill: "none", "stroke-width": 1.3, "stroke-dasharray": "4 4" }, svg, "s-rule");
    WHEELS.forEach(function (w) { XP.el("circle", { cx: w[0], cy: w[1], r: 18, fill: "none", "stroke-width": 1.3, "stroke-dasharray": "4 4" }, svg, "s-rule"); });
    var ghostLab = XP.text(svg, 358, 70, "parked car (what is really there)", "t-muted", "middle");
    ghostLab.setAttribute("font-size", "12");

    // completed shape (drawn under the dots)
    var done = XP.el("g", {}, svg);
    var outline = XP.el("polygon", { points: pts(CAR), "stroke-width": 2.2, "fill-opacity": 0.12 }, done, "s-good f-good");
    WHEELS.forEach(function (w) { XP.el("circle", { cx: w[0], cy: w[1], r: 18, "stroke-width": 2.2, "fill-opacity": 0.25 }, done, "s-good f-good"); });

    // sample points on the car's side
    var dots = [];
    var k = 0;
    for (var y = 92; y < 196; y += 8) {
      for (var x = 188; x < 530; x += 8) {
        var jx = x + (hash(k, 1) - 0.5) * 5, jy = y + (hash(k, 2) - 0.5) * 5;
        k++;
        if (!inPoly(jx, jy, CAR)) continue;
        var h = (196 - jy) / 110; // 0 bottom .. 1 roof
        var sel = hash(k, 3) < 0.5 - 0.42 * h; // upper body / glass reflects back less often
        dots.push({ x: jx, y: jy, sel: sel });
      }
    }
    var fill = XP.el("g", {}, done);
    dots.forEach(function (d) { XP.el("circle", { cx: d.x, cy: d.y, r: 1.7 }, fill, "f-good"); });

    var EX0 = 230, EX1 = 520, WIN = 30;
    var first = dots.filter(function (d) { return d.sel && Math.abs(d.x - EX0) < WIN; });
    var later = dots.filter(function (d) { return d.sel && d.x - EX0 >= WIN; });
    var hS = [], vS = [], fD = [];
    var gH = XP.el("g", {}, svg), gV = XP.el("g", {}, svg), gF = XP.el("g", {}, svg);
    first.forEach(function (d, i) {
      // streak centres are offset in their blurry direction
      hS.push(XP.el("ellipse", { cx: d.x, cy: d.y + (hash(i, 5) - 0.5) * 16, rx: 2.4, ry: 15 }, gH, "f-accent"));
      vS.push(XP.el("ellipse", { cx: d.x + (hash(i, 6) - 0.5) * 16, cy: d.y, rx: 15, ry: 2.4 }, gV, "f-warm"));
      fD.push(XP.el("circle", { cx: d.x, cy: d.y, r: 2.8 }, gF, "f-brand"));
    });
    var lD = later.map(function (d) { return XP.el("circle", { cx: d.x, cy: d.y, r: 2.8 }, gF, "f-brand"); });

    // ego vehicle with two radars
    var ego = XP.el("g", {}, svg);
    var beam = XP.el("polygon", { "fill-opacity": 0.35 }, svg, "f-accent-soft");
    svg.insertBefore(beam, ghost);
    XP.el("rect", { x: -34, y: ROAD - 6, width: 68, height: 22, rx: 7 }, ego, "f-panel s-ink");
    XP.el("circle", { cx: -20, cy: ROAD + 18, r: 6 }, ego, "f-muted");
    XP.el("circle", { cx: 20, cy: ROAD + 18, r: 6 }, ego, "f-muted");
    var rH = radarIcon(ego, -12, ROAD - 16, false, "f-accent");
    var rV = radarIcon(ego, 16, ROAD - 22, true, "f-warm");
    var egoLab = XP.text(ego, 0, ROAD + 42, "our car: two radars", "t-muted", "middle");
    egoLab.setAttribute("font-size", "12");
    var odo = XP.text(svg, 0, ROAD + 2, "→ odometry tracks every move", "t-ink");
    odo.setAttribute("font-size", "12");

    var keyH = XP.text(svg, 30, 30, "▮ normal radar: sharp left–right, blurry up–down", "t-accent"); keyH.setAttribute("font-size", "12");
    var keyV = XP.text(svg, 30, 48, "▬ rotated radar: sharp up–down, blurry left–right", "t-warm"); keyV.setAttribute("font-size", "12");
    var keyC = XP.text(svg, 670, 30, "network's completed shape", "t-ink", "end"); keyC.setAttribute("font-size", "12");

    XP.timeline(fig, {
      duration: 12,
      phases: [
        [0, "A parked car. The dashed outline shows what is really there."],
        [1.0, "One snapshot from the normal radar: a few echoes, sharp left–right but smeared up–down."],
        [3.0, "The radar turned on its side gives echoes that are sharp up–down but smeared left–right."],
        [4.8, "Where the two radars agree, we get sharp 3D dots."],
        [6.0, "As our car drives past, odometry lines up each new snapshot, and the dots pile up."],
        [9.3, "The network fills in what the radar never saw, such as the roof and windows."]
      ],
      draw: function (t) {
        var hIn = XP.seg(t, 1.2, 2.2), vIn = XP.seg(t, 3.2, 4.2), fuse = XP.seg(t, 5.0, 5.9);
        var drive = XP.seg(t, 6.2, 9.0), comp = XP.seg(t, 9.5, 11.2);
        var ex = lerp(EX0, EX1, drive);
        ego.setAttribute("transform", "translate(" + ex + ",0)");
        rH.setAttribute("opacity", 0.35 + 0.65 * Math.max(hIn, fuse));
        rV.setAttribute("opacity", 0.35 + 0.65 * Math.max(vIn, fuse));
        var beamOn = Math.max(hIn, vIn) * (1 - comp);
        beam.setAttribute("points", [ex - 10, ROAD - 20, ex - WIN - 15, 88, ex + WIN + 15, 88, ex + 10, ROAD - 20].join(" "));
        beam.setAttribute("opacity", beamOn);
        hS.forEach(function (e) { e.setAttribute("opacity", 0.8 * hIn * (1 - fuse)); e.setAttribute("ry", lerp(15, 2.8, fuse)); });
        vS.forEach(function (e) { e.setAttribute("opacity", 0.8 * vIn * (1 - fuse)); e.setAttribute("rx", lerp(15, 2.8, fuse)); });
        var fade = 1 - 0.6 * comp;
        fD.forEach(function (e) { e.setAttribute("opacity", fuse * fade); });
        lD.forEach(function (e, i) {
          var d = later[i];
          e.setAttribute("opacity", drive > 0 ? XP.clamp((ex + WIN - d.x) / 12, 0, 1) * fade : 0);
        });
        odo.setAttribute("x", ex + 42);
        odo.setAttribute("opacity", XP.seg(t, 6.0, 6.6) * (1 - XP.seg(t, 9.0, 9.6)));
        done.setAttribute("opacity", comp);
        fill.setAttribute("opacity", comp);
        outline.setAttribute("opacity", comp);
        keyH.setAttribute("opacity", hIn);
        keyV.setAttribute("opacity", vIn);
        keyC.setAttribute("opacity", comp);
        ghostLab.setAttribute("opacity", 1 - XP.seg(t, 9.3, 10));
      }
    });
  })();

  /* ---------- Method figure (driven by the step-through) ---------- */
  (function () {
    var svg = document.getElementById("rf-svg-method");
    var steps = document.getElementById("rf-steps");
    var cap = document.getElementById("rf-method-cap");
    if (!svg || !steps) return;
    var raf = 0;
    var caps = [
      "Schematic. Each radar alone turns one echo into a streak. Overlapping the two streaks pins the echo down to a single sharp dot.",
      "Schematic. Three snapshots taken from different spots (left) are shifted back into place using odometry and merged into one denser cloud (right).",
      "Schematic of the network. The classifier branch (dashed) is used only during training, to help the network tell cars, bikes and people apart.",
      "Real numbers from the paper: the 3D models used to build the training set (left) and the real radar recordings used for fine-tuning and testing (right)."
    ];
    function animate(dur, fn) {
      cancelAnimationFrame(raf);
      if (XP.reduced) { fn(1); return; }
      var t0 = performance.now();
      (function tick(now) {
        var p = Math.min(1, (now - t0) / dur);
        fn(p);
        if (p < 1) raf = requestAnimationFrame(tick);
      })(t0);
    }
    function label(x, y, s, cls, anchor, size) { var t = XP.text(svg, x, y, s, cls || "t-muted", anchor || "middle"); if (size) t.setAttribute("font-size", size); return t; }

    function twoRadars() {
      var cy = 150;
      radarIcon(svg, 110, 60, false, "f-accent");
      label(110, 34, "normal radar", "t-accent");
      radarIcon(svg, 350, 60, true, "f-warm");
      label(350, 30, "rotated 90°", "t-warm");
      var a = XP.el("ellipse", { cx: 110, cy: cy, rx: 6, ry: 42 }, svg, "f-accent");
      var b = XP.el("ellipse", { cx: 350, cy: cy, rx: 42, ry: 6 }, svg, "f-warm");
      label(110, 222, "knows left–right,", "t-muted", "middle", "12.5"); label(110, 238, "not height", "t-muted", "middle", "12.5");
      label(350, 222, "knows height,", "t-muted", "middle", "12.5"); label(350, 238, "not left–right", "t-muted", "middle", "12.5");
      label(230, cy + 8, "+", "t-ink", "middle", "26");
      label(470, cy + 8, "=", "t-ink", "middle", "26");
      var a2 = XP.el("ellipse", { cx: 590, cy: cy, rx: 6, ry: 42, "fill-opacity": 0.45 }, svg, "f-accent");
      var b2 = XP.el("ellipse", { cx: 590, cy: cy, rx: 42, ry: 6, "fill-opacity": 0.45 }, svg, "f-warm");
      var dot = XP.el("circle", { cx: 590, cy: cy, r: 7 }, svg, "f-brand");
      label(590, 222, "matched echo:", "t-ink", "middle", "12.5"); label(590, 238, "one sharp 3D dot", "t-ink", "middle", "12.5");
      animate(1500, function (p) {
        a.setAttribute("opacity", XP.seg(p, 0, 0.3)); b.setAttribute("opacity", XP.seg(p, 0.2, 0.5));
        var q = XP.seg(p, 0.5, 0.8);
        a2.setAttribute("opacity", q); b2.setAttribute("opacity", q);
        dot.setAttribute("opacity", XP.seg(p, 0.75, 1)); dot.setAttribute("r", lerp(14, 7, XP.seg(p, 0.75, 1)));
      });
    }

    function stack() {
      // the same (schematic) object outline seen in three snapshots
      var base = [];
      for (var i = 0; i < 60; i++) {
        var u = i / 60, x, y;
        if (u < 0.5) { x = -60 + 240 * u; y = 22; } else if (u < 0.65) { x = 60; y = 22 - 300 * (u - 0.5); } else if (u < 0.85) { x = 60 - 400 * (u - 0.65) + 0; y = -23 - 40 * (u - 0.65); } else { x = -20 - 270 * (u - 0.85); y = -31 + 330 * (u - 0.85); }
        base.push([x + (hash(i, 9) - 0.5) * 6, y + (hash(i, 8) - 0.5) * 6]);
      }
      var cls = ["f-accent", "f-warm", "f-brand"], off = [[-115, -45, -8], [-5, 25, 6], [-125, 62, -4]];
      function snap(s, parent, op) {
        var g = XP.el("g", { opacity: op }, parent);
        base.forEach(function (p, i) {
          var u = i / base.length;
          if (u > s / 3 - 0.08 && u < (s + 1) / 3 + 0.08) XP.el("circle", { cx: p[0], cy: p[1], r: 3 }, g, cls[s]);
        });
        return g;
      }
      [0, 1, 2].forEach(function (s) {
        var o = off[s];
        snap(s, svg, 0.75).setAttribute("transform", "translate(" + (170 + o[0] + 60) + "," + (150 + o[1] - 10) + ") rotate(" + o[2] + ") scale(0.7)");
        label(170 + o[0] + 60 + 75, 150 + o[1] - 10, "snapshot " + (s + 1), cls[s].replace("f-", "t-").replace("t-brand", "t-brand"), "start", "11.5");
      });
      var groups = [0, 1, 2].map(function (s) { return snap(s, svg, 1); });
      label(160, 30, "three snapshots, three viewpoints", "t-muted");
      label(560, 30, "lined up and merged", "t-ink");
      var arrow = label(390, 150, "odometry →", "t-ink", "middle", "15");
      animate(1800, function (p) {
        var m = XP.seg(p, 0.3, 1);
        groups.forEach(function (g, s) {
          var o = off[s];
          var tx = lerp(230 + o[0], 570, m), ty = lerp(140 + o[1], 150, m), r = lerp(o[2], 0, m);
          g.setAttribute("transform", "translate(" + tx + "," + ty + ") rotate(" + r + ") scale(" + lerp(0.7, 1, m) + ")");
          g.setAttribute("opacity", XP.seg(p, 0.05, 0.3));
        });
        arrow.setAttribute("opacity", XP.seg(p, 0.1, 0.35));
      });
    }

    function network() {
      var cy = 140, items = [];
      function grp() { var g = XP.el("g", {}, svg); items.push(g); return g; }
      var g0 = grp();
      for (var i = 0; i < 18; i++) XP.el("circle", { cx: 40 + hash(i, 1) * 70, cy: cy - 30 + hash(i, 2) * 60, r: 2.6 }, g0, "f-brand");
      XP.text(g0, 75, cy + 58, "partial dots", "t-muted", "middle");
      var g1 = grp();
      XP.el("polygon", { points: "135,85 215,115 215,165 135,195" }, g1, "f-accent-soft s-accent");
      XP.text(g1, 175, cy + 4, "encoder", "t-accent", "middle");
      var g2 = grp();
      XP.el("rect", { x: 232, y: cy - 22, width: 92, height: 44, rx: 8 }, g2, "f-panel s-ink");
      XP.text(g2, 278, cy - 2, "shape", "t-ink", "middle"); XP.text(g2, 278, cy + 14, "summary", "t-ink", "middle");
      var g3 = grp();
      XP.el("polygon", { points: "340,115 420,85 420,195 340,165" }, g3, "f-accent-soft s-accent");
      XP.text(g3, 380, cy + 4, "decoder", "t-accent", "middle");
      var g4 = grp();
      for (i = 0; i < 40; i++) {
        var u = hash(i, 4), v = hash(i, 5), x = 440 + u * 100, top = cy - 10 - 25 * Math.sin(Math.PI * XP.clamp((u - 0.2) / 0.6, 0, 1));
        XP.el("circle", { cx: x, cy: lerp(top, cy + 28, v), r: 2 }, g4, "f-good");
      }
      XP.text(g4, 490, cy + 58, "rough draft", "t-muted", "middle");
      var g5 = grp();
      for (i = 0; i < 160; i++) {
        var u2 = hash(i, 6), v2 = hash(i, 7), x2 = 560 + u2 * 110, top2 = cy - 10 - 25 * Math.sin(Math.PI * XP.clamp((u2 - 0.2) / 0.6, 0, 1));
        XP.el("circle", { cx: x2, cy: lerp(top2, cy + 28, v2), r: 1.4 }, g5, "f-good");
      }
      XP.text(g5, 615, cy + 58, "detailed shape", "t-ink", "middle");
      var g6 = grp();
      XP.el("line", { x1: 278, y1: cy - 22, x2: 278, y2: 52, "stroke-dasharray": "4 3", "stroke-width": 1.4 }, g6, "s-ink");
      XP.el("rect", { x: 208, y: 22, width: 140, height: 30, rx: 8, fill: "none", "stroke-dasharray": "4 3" }, g6, "s-ink");
      XP.text(g6, 278, 42, "car, bike or person?", "t-muted", "middle");
      [[112, 133], [218, 230], [326, 338], [424, 436], [544, 556]].forEach(function (a) {
        var l = XP.el("line", { x1: a[0], y1: cy, x2: a[1], y2: cy, "stroke-width": 1.5 }, svg, "s-ink");
        items.push(l);
      });
      var order = [0, 7, 1, 8, 2, 6, 9, 3, 10, 4, 11, 5];
      animate(2200, function (p) {
        order.forEach(function (idx, j) { items[idx].setAttribute("opacity", XP.clamp(p * order.length - j, 0, 1)); });
      });
    }

    function data() {
      function chart(x0, title, rows, max) {
        label(x0, 34, title, "t-ink", "start").setAttribute("font-weight", "600");
        var bars = [];
        rows.forEach(function (r, i) {
          var y = 64 + i * 56;
          label(x0, y + 4, r[0], "t-muted", "start", "13");
          var b = XP.el("rect", { x: x0, y: y + 12, height: 20, rx: 4, width: 0 }, svg, r[2]);
          var v = label(x0, y + 27, r[1].toLocaleString("en-US"), "t-ink", "start", "13");
          bars.push([b, v, r[1]]);
        });
        return function (p) {
          bars.forEach(function (b) { var w = (b[2] / max) * 230 * p; b[0].setAttribute("width", w); b[1].setAttribute("x", x0 + w + 8); b[1].setAttribute("opacity", p); });
        };
      }
      var a = chart(30, "3D models for training (2,573)", [["cars", 1697, "f-accent"], ["bikes and motorbikes", 396, "f-warm"], ["people", 480, "f-good"]], 1697);
      var b = chart(380, "Real radar recordings (305)", [["cars", 162, "f-accent"], ["bikes", 91, "f-warm"], ["people", 52, "f-good"]], 162);
      label(30, 258, "16 scans per model = 41,168 examples", "t-muted", "start", "12.5");
      label(380, 258, "80% for fine-tuning, 20% for testing", "t-muted", "start", "12.5");
      animate(1200, function (p) { var e = XP.ease(p); a(e); b(e); });
    }

    var draws = [twoRadars, stack, network, data];
    function show(i) { cancelAnimationFrame(raf); clear(svg); draws[i](); if (cap) cap.textContent = caps[i]; }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Results bar chart (Table 1) with metric / setting toggles ---------- */
  (function () {
    var svg = document.getElementById("rf-svg-bars");
    if (!svg) return;
    var names = ["ODGNet", "AdaPoinTr", "PCN", "Medoid baseline", "RFconstruct", "RFconstruct, fine-tuned"];
    var D = {
      box: { cd: [3.89, 3.42, 4.58, 2.52, 3.52, 2.01], emd: [16.07, 14.94, 13.03, 9.16, 11.7, 6.25] },
      nobox: { cd: [52.2, 43, 42.1, null, 28.8, 15.3], emd: [108, 91.46, 90.8, null, 82.7, 49.9] }
    };
    var metric = "cd", setting = "box";
    var L = 200, R = 610, T = 40, RH = 40, raf = 0;
    var head = XP.text(svg, L, 22, "", "t-ink");
    head.setAttribute("font-weight", "600");
    XP.el("line", { x1: L, y1: T - 6, x2: L, y2: T + RH * names.length - 6 }, svg, "s-ink");
    var rows = names.map(function (n, i) {
      var y = T + i * RH, ours = i >= 4;
      var lab = XP.text(svg, L - 10, y + 19, n, ours ? "t-accent" : "t-muted", "end");
      if (ours) lab.setAttribute("font-weight", "600");
      var bar = XP.el("rect", { x: L, y: y + 4, height: 22, rx: 4, width: 0 }, svg, ours ? "f-accent" : "f-muted");
      var val = XP.text(svg, L + 8, y + 20, "", "t-ink");
      return { bar: bar, val: val, w: 0 };
    });
    var btn = { cd: document.getElementById("rf-m-cd"), emd: document.getElementById("rf-m-emd"), box: document.getElementById("rf-s-box"), nobox: document.getElementById("rf-s-nobox") };
    function mark() {
      Object.keys(btn).forEach(function (k) {
        var b = btn[k]; if (!b) return;
        var on = k === metric || k === setting;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.style.borderColor = on ? "var(--xp-accent)" : "";
        b.style.color = on ? "var(--xp-accent)" : "";
      });
    }
    function render() {
      var vals = D[setting][metric], max = 0;
      vals.forEach(function (v) { if (v !== null && v > max) max = v; });
      head.textContent = "mean " + (metric === "cd" ? "Chamfer" : "Earth Mover's") + " distance (cm), " + (setting === "box" ? "object box known" : "no box given") + "  ·  lower is better";
      var from = rows.map(function (r) { return r.w; });
      var to = vals.map(function (v) { return v === null ? 0 : (v / max) * (R - L); });
      rows.forEach(function (r, i) { r.val.textContent = vals[i] === null ? "needs the box: no score" : String(vals[i]); r.val.setAttribute("class", vals[i] === null ? "t-muted" : "t-ink"); });
      mark();
      cancelAnimationFrame(raf);
      function step(p) {
        var e = XP.ease(p);
        rows.forEach(function (r, i) {
          r.w = lerp(from[i], to[i], e);
          r.bar.setAttribute("width", Math.max(0, r.w));
          r.val.setAttribute("x", L + r.w + 8);
        });
      }
      if (XP.reduced) { step(1); return; }
      var t0 = performance.now();
      (function tick(now) { var p = Math.min(1, (now - t0) / 700); step(p); if (p < 1) raf = requestAnimationFrame(tick); })(t0);
    }
    [["cd", "m"], ["emd", "m"], ["box", "s"], ["nobox", "s"]].forEach(function (k) {
      if (btn[k[0]]) btn[k[0]].addEventListener("click", function () { if (k[1] === "m") metric = k[0]; else setting = k[0]; render(); });
    });
    // start from zero when the chart scrolls into view
    rows.forEach(function (r) { r.bar.setAttribute("width", 0); });
    mark();
    var vals0 = D[setting][metric];
    rows.forEach(function (r, i) { r.val.textContent = String(vals0[i]); r.val.setAttribute("x", L + 8); });
    head.textContent = "mean Chamfer distance (cm), object box known  ·  lower is better";
    XP.onVisible(svg, render, 0.3);
  })();
})();
