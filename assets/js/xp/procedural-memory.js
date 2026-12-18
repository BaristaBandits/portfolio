/* Figures for _projects/procedural-memory.html */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function small(t, size) { t.setAttribute("font-size", String(size || 12)); return t; }

  /* ---------- Figure 1: notes pile up vs guides stay bounded ---------- */
  (function () {
    var fig = document.getElementById("fig-pm-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var FAM = ["Heat", "Clean", "Cool"];
    var OBJ = ["mug", "plate", "apple", "bowl", "cup", "lettuce"];
    var seq = [0, 1, 0, 2, 1, 0, 2, 0, 1, 1, 0, 2, 1, 0, 2, 0, 1, 2];
    var N = seq.length, T0 = 1.6, T1 = 8.4, dt = (T1 - T0) / N;
    var tArr = seq.map(function (f, i) { return T0 + i * dt; });

    // panels
    XP.el("rect", { x: 14, y: 60, width: 330, height: 232, rx: 12 }, svg, "f-panel");
    XP.el("rect", { x: 356, y: 60, width: 330, height: 232, rx: 12 }, svg, "f-panel");
    small(XP.text(svg, 179, 84, "One note per attempt", "t-ink", "middle"), 14).setAttribute("font-weight", "600");
    small(XP.text(svg, 521, 84, "One guide per task family", "t-ink", "middle"), 14).setAttribute("font-weight", "600");

    // incoming task chip
    var chipBox = XP.el("rect", { x: 230, y: 10, width: 240, height: 30, rx: 15 }, svg, "f-accent-soft");
    var chip = small(XP.text(svg, 350, 30, "", "t-ink", "middle"), 13);

    // left: grid of notes (6 columns x 3 rows)
    var notes = [], nw = 44, nh = 52;
    for (var i = 0; i < N; i++) {
      var col = i % 6, row = Math.floor(i / 6);
      var x = 30 + col * 51, y = 100 + row * 62;
      var g = XP.el("g", {}, svg);
      XP.el("rect", { x: x, y: y, width: nw, height: nh, rx: 4 }, g, "f-warm").setAttribute("opacity", 0.85);
      for (var l = 0; l < 3; l++) XP.el("line", { x1: x + 6, y1: y + 14 + l * 11, x2: x + nw - 6 - (l === 2 ? 12 : 0), y2: y + 14 + l * 11, "stroke-width": 2 }, g, "s-rule");
      small(XP.text(g, x + nw / 2, y + nh - 5, "#" + (i + 1), "t-ink", "middle"), 9);
      notes.push({ g: g, x: x + nw / 2, y: y + nh / 2 });
    }

    // right: three workflow cards whose lines fill up to a cap
    var cards = FAM.map(function (name, k) {
      var x = 372 + k * 104, y = 100, w = 94, h = 180;
      var box = XP.el("rect", { x: x, y: y, width: w, height: h, rx: 6, "stroke-width": 1.5 }, svg, "f-bg s-accent");
      small(XP.text(svg, x + w / 2, y + 18, name + " & place", "t-accent", "middle"), 11).setAttribute("font-weight", "600");
      var lines = [];
      for (var j = 0; j < 9; j++) lines.push(XP.el("line", { x1: x + 8, y1: y + 34 + j * 15, x2: x + 8, y2: y + 34 + j * 15, "stroke-width": 3, "stroke-linecap": "round" }, svg, "s-accent"));
      return { box: box, lines: lines, x: x, w: w, cx: x + w / 2, cy: y + h / 2 };
    });

    // flying dots for the current task
    var dotL = XP.el("circle", { r: 6 }, svg, "f-warm");
    var dotR = XP.el("circle", { r: 6 }, svg, "f-accent");

    // mini charts
    function chart(x0, label, cls) {
      var L = x0 + 40, R = x0 + 300, B = 380, T = 312;
      XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
      XP.el("line", { x1: L, y1: T, x2: L, y2: B }, svg, "s-ink");
      small(XP.text(svg, (L + R) / 2, B + 15, "tasks seen →", "t-muted", "middle"), 11);
      small(XP.text(svg, L - 6, T + 8, "memory", "t-muted", "end"), 11);
      var pl = XP.el("polyline", { points: "", fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round" }, svg, cls);
      var lab = small(XP.text(svg, R, T + 4, label, cls === "s-warm" ? "t-warm" : "t-accent", "end"), 11);
      return { pl: pl, lab: lab, L: L, R: R, B: B, T: T };
    }
    var cL = chart(14, "keeps growing", "s-warm"), cR = chart(356, "levels off", "s-accent");

    function lineCount(n) { return Math.min(9, 2 + Math.round(7 * (1 - Math.exp(-n / 2.2)))); }

    XP.timeline(fig, {
      duration: 11,
      phases: [
        [0, "A stream of chores arrives: heat a mug, clean a plate, cool an apple…"],
        [T0, "Left: every attempt is saved as its own note."],
        [4.6, "Right: each attempt is merged into the guide for its family."],
        [T1 + 0.2, "The pile of notes keeps growing. The guides stay about the same size."]
      ],
      draw: function (t) {
        var n = 0, cur = -1;
        for (var i = 0; i < N; i++) if (t >= tArr[i]) { n = i + 1; cur = i; }
        // chip
        var showIdx = cur < 0 ? 0 : cur;
        chip.textContent = "Task " + (showIdx + 1) + ": " + FAM[seq[showIdx]].toLowerCase() + " a " + OBJ[showIdx % OBJ.length];
        var chipOn = t < T1 + 0.4 ? 1 : 1 - XP.seg(t, T1 + 0.4, T1 + 1.0);
        chip.setAttribute("opacity", chipOn);
        chipBox.setAttribute("opacity", chipOn);
        // notes
        notes.forEach(function (nt, k) { nt.g.setAttribute("opacity", XP.seg(t, tArr[k] + dt * 0.6, tArr[k] + dt)); });
        // cards
        var counts = [0, 0, 0];
        for (i = 0; i < n; i++) counts[seq[i]]++;
        cards.forEach(function (c, k) {
          var m = lineCount(counts[k]);
          c.lines.forEach(function (ln, j) {
            var full = c.w - 16 - (j % 3 === 2 ? 22 : j % 3 === 1 ? 10 : 0);
            ln.setAttribute("x2", c.x + 8 + (j < m ? full : 0));
            ln.setAttribute("opacity", j < m ? 0.8 : 0);
          });
          var pulse = cur >= 0 && seq[cur] === k ? 1 - XP.clamp((t - tArr[cur]) / dt, 0, 1) : 0;
          c.box.setAttribute("stroke-width", 1.5 + 2.5 * pulse);
        });
        // flying dots
        if (cur >= 0 && t < tArr[cur] + dt && t < T1 + 0.1) {
          var p = XP.clamp((t - tArr[cur]) / (dt * 0.8), 0, 1);
          var tgtL = notes[cur], tgtR = cards[seq[cur]];
          dotL.setAttribute("cx", 300 + (tgtL.x - 300) * p); dotL.setAttribute("cy", 40 + (tgtL.y - 40) * p);
          dotR.setAttribute("cx", 400 + (tgtR.cx - 400) * p); dotR.setAttribute("cy", 40 + (tgtR.cy - 40) * p);
          dotL.setAttribute("opacity", 1 - p * 0.6); dotR.setAttribute("opacity", 1 - p * 0.6);
        } else {
          dotL.setAttribute("opacity", 0); dotR.setAttribute("opacity", 0);
        }
        // charts
        function pts(c, f) {
          var s = [];
          for (var k = 0; k <= n; k++) {
            var xx = c.L + (k / N) * (c.R - c.L), yy = c.B - f(k) * (c.B - c.T - 10);
            s.push(xx.toFixed(1) + "," + yy.toFixed(1));
          }
          return s.join(" ");
        }
        cL.pl.setAttribute("points", pts(cL, function (k) { return 0.12 + 0.88 * k / N; }));
        cR.pl.setAttribute("points", pts(cR, function (k) { return 0.12 + 0.22 * (1 - Math.exp(-k / 4)); }));
        var labOn = XP.seg(t, T1, T1 + 1);
        cL.lab.setAttribute("opacity", labOn); cR.lab.setAttribute("opacity", labOn);
      }
    });
  })();

  /* ---------- Figure 2: summarise -> merge -> caution -> use (step-through) ---------- */
  (function () {
    var svg = document.getElementById("pm-steps-svg");
    var steps = document.getElementById("pm-steps");
    if (!svg || !steps) return;
    var all = [];
    function fade(e) { e.style.transition = "opacity 0.45s ease"; all.push(e); return e; }
    function arrow(x1, y1, x2, y2) {
      var g = fade(XP.el("g", {}, svg));
      XP.el("line", { x1: x1, y1: y1, x2: x2, y2: y2, "stroke-width": 2 }, g, "s-ink");
      var a = Math.atan2(y2 - y1, x2 - x1), s = 8;
      XP.el("path", { d: "M" + x2 + "," + y2 + " L" + (x2 - s * Math.cos(a - 0.45)) + "," + (y2 - s * Math.sin(a - 0.45)) + " L" + (x2 - s * Math.cos(a + 0.45)) + "," + (y2 - s * Math.sin(a + 0.45)) + " Z" }, g, "f-muted");
      return g;
    }
    function lines(parent, x, y, arr, cls, size, gap) {
      return arr.map(function (s, i) { return small(XP.text(parent, x, y + i * (gap || 16), s, cls, null), size || 11.5); });
    }

    // attempt box (two versions: success, failure)
    var att = fade(XP.el("g", {}, svg));
    XP.el("rect", { x: 14, y: 14, width: 236, height: 136, rx: 8 }, att, "f-panel");
    small(XP.text(att, 26, 34, "One attempt (trajectory)", "t-ink"), 12.5).setAttribute("font-weight", "600");
    var okLines = fade(XP.el("g", {}, att));
    lines(okLines, 26, 56, ["> go to coffeemachine", "  You see a mug.", "> clean mug with sinkbasin", "> put mug on diningtable"], "t-muted");
    small(XP.text(okLines, 26, 138, "✓ task complete", "t-accent"), 12);
    var badLines = fade(XP.el("g", {}, att));
    lines(badLines, 26, 56, ["> open cabinet 1 … cabinet 10", "  No mug found.", "> open cabinet 1 (again)", "> open cabinet 2 (again) …"], "t-muted");
    small(XP.text(badLines, 26, 138, "✗ ran out of steps", "t-brand"), 12);

    var a1 = arrow(132, 152, 132, 172);

    // summary box
    var sum = fade(XP.el("g", {}, svg));
    XP.el("rect", { x: 14, y: 176, width: 236, height: 76, rx: 8, "stroke-dasharray": "4 3" }, sum, "f-bg s-ink");
    small(XP.text(sum, 26, 196, "Summary", "t-ink"), 12.5).setAttribute("font-weight", "600");
    var sumOk = fade(XP.el("g", {}, sum));
    lines(sumOk, 26, 216, ["mug | coffeemachine", "clean | sinkbasin"], "t-muted");
    var sumBad = fade(XP.el("g", {}, sum));
    lines(sumBad, 26, 216, ["failure: searched the same", "cabinets over and over"], "t-muted");

    var a2 = arrow(252, 214, 296, 150);

    // workflow card
    XP.el("rect", { x: 300, y: 14, width: 386, height: 238, rx: 10, "stroke-width": 1.5 }, svg, "f-bg s-accent");
    small(XP.text(svg, 316, 36, "Workflow: Clean & Place", "t-accent"), 13).setAttribute("font-weight", "600");
    function section(y, h, title) {
      var hl = fade(XP.el("rect", { x: 308, y: y, width: 370, height: h, rx: 6 }, svg, "f-accent-soft"));
      small(XP.text(svg, 318, y + 16, title, "t-ink"), 11.5).setAttribute("font-weight", "600");
      return hl;
    }
    var hlE = section(46, 66, "Knowledge (E)");
    lines(svg, 330, 78, ["plate | countertop, cabinet", "apple | fridge, countertop"], "t-muted", 11.5, 15);
    var newE = fade(small(XP.text(svg, 506, 78, "+ mug | coffeemachine", "t-accent"), 11.5));
    var hlP = section(116, 78, "Steps (P)");
    lines(svg, 330, 148, ["1. Search the likeliest places first", "2. Take it, then clean it at the sinkbasin", "3. Open the destination if needed, place it"], "t-muted", 11.5, 15);
    var hlF = section(198, 50, "Cautions (F)");
    lines(svg, 330, 230, ["• Clean before placing"], "t-muted", 11.5);
    var newF = fade(small(XP.text(svg, 470, 230, "+ Don't re-search the same places", "t-brand"), 11.5));

    // use: new task -> classifier -> card -> agent
    var use = fade(XP.el("g", {}, svg));
    XP.el("rect", { x: 14, y: 272, width: 236, height: 44, rx: 22 }, use, "f-accent-soft");
    small(XP.text(use, 132, 299, "New: put a clean mug on the table", "t-ink", "middle"), 11.5);
    XP.el("line", { x1: 252, y1: 294, x2: 290, y2: 294, "stroke-width": 2 }, use, "s-ink");
    XP.el("rect", { x: 292, y: 276, width: 116, height: 36, rx: 6 }, use, "f-panel");
    small(XP.text(use, 350, 299, "Which family?", "t-ink", "middle"), 11.5);
    XP.el("line", { x1: 350, y1: 276, x2: 350, y2: 256, "stroke-width": 2 }, use, "s-ink");
    XP.el("line", { x1: 560, y1: 256, x2: 560, y2: 274, "stroke-width": 2 }, use, "s-ink");
    XP.el("rect", { x: 436, y: 276, width: 250, height: 40, rx: 6 }, use, "f-panel");
    small(XP.text(use, 561, 293, "Agent reads the guide and acts", "t-ink", "middle"), 11.5);
    small(XP.text(use, 561, 308, "(model weights never change)", "t-muted", "middle"), 10.5);

    function show(i) {
      var on = function (e, v) { e.setAttribute("opacity", v ? 1 : 0); };
      var dim = function (e, v) { e.setAttribute("opacity", v); };
      dim(att, i === 3 ? 0.25 : 1); dim(sum, i === 3 ? 0.25 : 1);
      on(okLines, i !== 2); on(badLines, i === 2);
      on(sumOk, i !== 2); on(sumBad, i === 2);
      dim(a1, i === 3 ? 0.25 : 1);
      dim(a2, i === 0 ? 0.15 : i === 3 ? 0.25 : 1);
      on(hlE, i === 1); on(hlP, i === 1); on(hlF, i === 2);
      on(newE, i >= 1); on(newF, i >= 2);
      on(use, i === 3);
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: Table 1 explorer ---------- */
  (function () {
    var svg = document.getElementById("pm-results-svg");
    var box = document.getElementById("pm-results");
    if (!svg || !box) return;
    // [model][policy] -> {score: [nomem, memp, taskwf] per benchmark, tok: [memp, taskwf] per benchmark}
    var NOMEM = [[64.5, 57.9, 34.0], [71.9, 46.0, 23.5]];
    var D = [
      [ // Qwen2.5-32B-Instruct
        { memp: [79.5, 50.9, 33.6], wf: [80.0, 54.5, 31.1], mt: [42634, 33016, 33721], wt: [7430, 12894, 12528] },
        { memp: [78.3, 53.6, 31.7], wf: [78.8, 57.2, 33.0], mt: [39197, 19889, 16965], wt: [8435, 11901, 11785] }
      ],
      [ // GPT-5.1-mini
        { memp: [81.4, 52.0, 29.5], wf: [80.0, 47.4, 20.4], mt: [55016, 45651, 45381], wt: [6055, 25492, 26034] },
        { memp: [80.5, 53.5, 29.3], wf: [81.9, 48.8, 19.9], mt: [50139, 31160, 27310], wt: [5841, 23659, 25544] }
      ]
    ];
    var BENCH = ["ALFWorld", "SciWorld Easy", "SciWorld Diff."];
    var B = 270, T = 50;

    // legend
    var leg = [["No memory", "f-muted"], ["One note per attempt (MemP)", "f-warm"], ["Our workflows (TaskWF)", "f-accent"]];
    var lx = 60;
    leg.forEach(function (l) {
      XP.el("rect", { x: lx, y: 8, width: 12, height: 12, rx: 2 }, svg, l[1]);
      var tx = small(XP.text(svg, lx + 18, 18, l[0], "t-ink"), 12);
      lx += 18 + l[0].length * 6.6 + 22;
    });

    function panel(L, R, title, ticks, fmt, max) {
      small(XP.text(svg, (L + R) / 2, 42, title, "t-ink", "middle"), 12.5).setAttribute("font-weight", "600");
      ticks.forEach(function (v) {
        var y = B - (v / max) * (B - T - 10);
        XP.el("line", { x1: L, y1: y, x2: R, y2: y, "stroke-dasharray": "2 4" }, svg, "s-rule");
        small(XP.text(svg, L - 6, y + 4, fmt(v), "t-muted", "end"), 11);
      });
      XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
      var gw = (R - L) / 3;
      BENCH.forEach(function (b, k) { small(XP.text(svg, L + gw * k + gw / 2, B + 18, b, "t-muted", "middle"), 11.5); });
      return gw;
    }
    var L1 = 50, R1 = 350, L2 = 420, R2 = 690;
    var gw1 = panel(L1, R1, "Task success (higher is better)", [0, 25, 50, 75, 100], String, 100);
    var gw2 = panel(L2, R2, "Memory tokens at the end (lower is better)", [0, 20000, 40000, 60000], function (v) { return v / 1000 + "k"; }, 60000);

    function mkBar(cls) {
      return { r: XP.el("rect", { y: B, height: 0, rx: 2 }, svg, cls), t: small(XP.text(svg, 0, B, "", "t-ink", "middle"), 10.5), v: 0 };
    }
    var sBars = [], tBars = [], ratios = [];
    for (var k = 0; k < 3; k++) {
      ["f-muted", "f-warm", "f-accent"].forEach(function (cls, j) {
        var b = mkBar(cls), w = gw1 * 0.24;
        b.x = L1 + gw1 * k + gw1 * 0.14 + j * w; b.w = w - 3; b.max = 100; b.L = L1;
        b.r.setAttribute("x", b.x); b.r.setAttribute("width", b.w);
        sBars.push(b);
      });
      ["f-warm", "f-accent"].forEach(function (cls, j) {
        var b = mkBar(cls), w = gw2 * 0.3;
        b.x = L2 + gw2 * k + gw2 * 0.2 + j * w; b.w = w - 4; b.max = 60000;
        b.r.setAttribute("x", b.x); b.r.setAttribute("width", b.w);
        tBars.push(b);
      });
      ratios.push(small(XP.text(svg, L2 + gw2 * k + gw2 / 2, T, "", "t-accent", "middle"), 11.5));
    }

    function setBar(b, v, label, p) {
      var cur = b.from + (v - b.from) * p;
      var h = (cur / b.max) * (B - T - 10);
      b.r.setAttribute("y", B - h); b.r.setAttribute("height", Math.max(0, h));
      b.t.setAttribute("x", b.x + b.w / 2); b.t.setAttribute("y", B - h - 4);
      b.t.textContent = label;
    }
    var raf = 0;
    function render() {
      var m = parseInt((box.querySelector("input[name=pm-model]:checked") || { value: "0" }).value, 10);
      var pol = parseInt((box.querySelector("input[name=pm-policy]:checked") || { value: "0" }).value, 10);
      var d = D[m][pol], targets = [];
      for (var k = 0; k < 3; k++) {
        [NOMEM[m][k], d.memp[k], d.wf[k]].forEach(function (v, j) { targets.push([sBars[k * 3 + j], v, v.toFixed(1)]); });
        [d.mt[k], d.wt[k]].forEach(function (v, j) { targets.push([tBars[k * 2 + j], v, (v / 1000).toFixed(1) + "k"]); });
        var r = d.mt[k] / d.wt[k];
        ratios[k].setAttribute("y", B - (d.mt[k] / 60000) * (B - T - 10) - 18);
        ratios[k].textContent = r.toFixed(1) + "× less";
      }
      targets.forEach(function (x) { x[0].from = x[0].v; x[0].v = x[1]; });
      cancelAnimationFrame(raf);
      var t0 = performance.now();
      (function tick(now) {
        var p = XP.reduced ? 1 : XP.ease(XP.clamp((now - t0) / 500, 0, 1));
        targets.forEach(function (x) { setBar(x[0], x[1], x[2], p); });
        if (p < 1) raf = requestAnimationFrame(tick);
      })(t0);
    }
    box.querySelectorAll("input").forEach(function (inp) { inp.addEventListener("change", render); });
    render();
  })();
})();
