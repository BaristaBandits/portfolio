/* Figures for _projects/1_project.html (Semantic smoothing) */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function kl(p, q) {
    var s = 0;
    for (var i = 0; i < p.length; i++) if (p[i] > 0) s += p[i] * Math.log(p[i] / q[i]);
    return s;
  }

  /* ---------- Figure 1: borrow counts from neighbours on the meaning map ---------- */
  (function () {
    var fig = document.getElementById("fig-ss-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var words = ["amount", "number", "crowd", "house", "success"];
    var raw = [2 / 3, 1 / 3, 0, 0, 0];
    var nbs = [
      { w: "huge", x: 196, y: 134, p: [0.3, 0.3, 0.2, 0.05, 0.15], wt: 0.4 },
      { w: "large", x: 204, y: 208, p: [0.25, 0.4, 0.2, 0.1, 0.05], wt: 0.35 },
      { w: "big", x: 108, y: 214, p: [0.2, 0.25, 0.15, 0.25, 0.15], wt: 0.25 }
    ];
    var nb = words.map(function (_, j) { return nbs.reduce(function (s, n) { return s + n.wt * n.p[j]; }, 0); });
    var blend = words.map(function (_, j) { return 0.35 * raw[j] + 0.65 * nb[j]; });
    var E = { x: 150, y: 172 };

    // meaning map
    XP.el("rect", { x: 16, y: 40, width: 292, height: 276, rx: 12, "stroke-width": 1 }, svg, "f-panel s-rule");
    XP.text(svg, 28, 30, "meaning map (schematic)", "t-muted").setAttribute("font-size", "12");
    var far = [["seven", 56, 76], ["quickly", 250, 74], ["table", 60, 288], ["banana", 252, 290]];
    var farEls = [];
    far.forEach(function (f) {
      farEls.push(XP.el("circle", { cx: f[1], cy: f[2], r: 5 }, svg, "f-muted"));
      farEls.push(XP.text(svg, f[1] + 9, f[2] + 4, f[0], "t-muted"));
    });
    var ring = XP.el("circle", { cx: E.x, cy: E.y, r: 0, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "5 4" }, svg, "s-accent");
    var links = nbs.map(function (n) { return XP.el("line", { x1: E.x, y1: E.y, x2: n.x, y2: n.y, "stroke-width": 1.5 }, svg, "s-brand"); });
    var nbDots = nbs.map(function (n) {
      var d = XP.el("circle", { cx: n.x, cy: n.y, r: 6 }, svg, "f-brand");
      var t = XP.text(svg, n.x + 10, n.y + 5, n.w, "t-brand");
      return [d, t];
    });
    XP.el("circle", { cx: E.x, cy: E.y, r: 7.5 }, svg, "f-accent");
    var eLab = XP.text(svg, E.x - 12, E.y + 5, "enormous", "t-accent", "end");
    eLab.setAttribute("font-weight", "600");

    // next-word chart
    var L = 380, R = 684, T = 86, B = 286, PMAX = 0.75, slot = (R - L) / words.length;
    var yOf = function (p) { return B - (p / PMAX) * (B - T); };
    XP.text(svg, L, 30, "next word after “enormous”", "t-ink").setAttribute("font-weight", "600");
    var sub = XP.text(svg, L, 52, "", "t-muted");
    sub.setAttribute("font-size", "13");
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    var bars = [], ghosts = [], zeroMarks = [];
    words.forEach(function (w, j) {
      var x = L + j * slot;
      ghosts.push(XP.el("rect", { x: x + slot * 0.18, width: slot * 0.64, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "4 3" }, svg, "s-brand"));
      bars.push(XP.el("rect", { x: x + slot * 0.18, width: slot * 0.64, rx: 3 }, svg, "f-accent"));
      XP.text(svg, x + slot / 2, B + 18, w, "t-muted", "middle").setAttribute("font-size", "12");
      zeroMarks.push(XP.text(svg, x + slot / 2, B - 8, "0", "t-warm", "middle"));
    });
    var ghostLab = XP.text(svg, R, T - 10, "dashed: neighbours' guess", "t-brand", "end");
    ghostLab.setAttribute("font-size", "12");

    // particles travelling from neighbours to the chart
    var parts = [];
    nbs.forEach(function (n, i) {
      for (var k = 0; k < 4; k++) parts.push({ el: XP.el("circle", { r: 3.5 }, svg, "f-brand"), n: n, d: (i * 4 + k) * 0.13 });
    });
    var target = { x: L + 60, y: 190 };

    var subState = "";
    function setSub(s) { if (s !== subState) { subState = s; sub.textContent = s; } }

    XP.timeline(fig, {
      duration: 11,
      phases: [
        [0, "“enormous” appeared only 3 times in training. Counting alone gives a patchy guess."],
        [2.6, "On the meaning map, “enormous” sits close to “huge”, “large” and “big”."],
        [5.0, "Similar words are followed by similar words, so borrow their counts."],
        [7.6, "Blend: sensible words that were never seen now get some probability."]
      ],
      draw: function (t) {
        var grow = XP.seg(t, 0.2, 1.6), near = XP.seg(t, 2.8, 4.2), mix = XP.seg(t, 7.8, 9.6);
        ring.setAttribute("r", 70 * near);
        ring.setAttribute("opacity", near);
        links.forEach(function (l, i) {
          var p = XP.seg(t, 3.0 + i * 0.3, 3.8 + i * 0.3);
          var n = nbs[i];
          l.setAttribute("x2", E.x + (n.x - E.x) * p);
          l.setAttribute("y2", E.y + (n.y - E.y) * p);
          l.setAttribute("opacity", p > 0 ? 1 : 0);
        });
        nbDots.forEach(function (d) { d[1].setAttribute("font-weight", near > 0.5 ? "600" : "400"); });
        farEls.forEach(function (e) { e.setAttribute("opacity", 1 - 0.5 * near); });
        for (var j = 0; j < words.length; j++) {
          var v = raw[j] * grow * (1 - mix) + blend[j] * mix;
          bars[j].setAttribute("y", yOf(v));
          bars[j].setAttribute("height", Math.max(0, B - yOf(v)));
          ghosts[j].setAttribute("y", yOf(nb[j]));
          ghosts[j].setAttribute("height", Math.max(0, B - yOf(nb[j])));
          ghosts[j].setAttribute("opacity", XP.seg(t, 6.0, 7.0));
          zeroMarks[j].setAttribute("opacity", raw[j] === 0 ? grow * (1 - XP.seg(t, 7.8, 8.4)) : 0);
        }
        ghostLab.setAttribute("opacity", XP.seg(t, 6.0, 7.0));
        parts.forEach(function (p) {
          var u = XP.clamp((t - 5.2 - p.d) / 1.1, 0, 1);
          var on = t > 5.2 + p.d && t < 5.2 + p.d + 1.1;
          var e = XP.ease(u);
          p.el.setAttribute("cx", p.n.x + (target.x - p.n.x) * e);
          p.el.setAttribute("cy", p.n.y + (target.y - p.n.y) * e - 40 * Math.sin(Math.PI * e));
          p.el.setAttribute("opacity", on ? 1 - 0.6 * u : 0);
        });
        setSub(t < 5 ? "counted from 3 sightings" : t < 7.8 ? "neighbours' counts arrive" : "own counts blended with neighbours'");
      }
    });
  })();

  /* ---------- Figure 2: error vs sightings (step-through) ---------- */
  (function () {
    var svg = document.getElementById("svg-ss-steps");
    var steps = document.getElementById("steps-ss");
    if (!svg || !steps) return;
    var L = 80, R = 640, T = 24, B = 240;
    var x = function (n) { return L + (Math.log10(n) / 4) * (R - L); };
    var y = function (e) { return T + ((1 - Math.log10(e)) / 4) * (B - T); };
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    XP.el("line", { x1: L, y1: T, x2: L, y2: B }, svg, "s-ink");
    [1, 10, 100, 1000, 10000].forEach(function (n) { XP.text(svg, x(n), B + 18, n.toLocaleString("en-US"), "t-muted", "middle"); });
    XP.text(svg, (L + R) / 2, B + 42, "how many times the word was seen (log scale)", "t-muted", "middle");
    XP.text(svg, 30, (T + B) / 2, "error", "t-muted", "middle").setAttribute("transform", "rotate(-90 30 " + (T + B) / 2 + ")");
    XP.text(svg, L - 8, T + 10, "high", "t-muted", "end").setAttribute("font-size", "12");
    XP.text(svg, L - 8, B - 4, "low", "t-muted", "end").setAttribute("font-size", "12");

    function curve(f, cls, w) {
      var d = "";
      for (var i = 0; i <= 80; i++) {
        var n = Math.pow(10, (i / 80) * 4);
        var e = Math.min(10, Math.max(0.001, f(n)));
        d += (i ? "L" : "M") + x(n).toFixed(1) + " " + y(e).toFixed(1);
      }
      var p = XP.el("path", { d: d, fill: "none", "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg, cls);
      p.style.transition = "opacity 0.5s ease";
      return p;
    }
    function lab(xx, yy, s, cls, anchor) { var e = XP.text(svg, xx, yy, s, cls, anchor); e.style.transition = "opacity 0.5s ease"; return e; }
    var own = function (n) { return 9.5 / n; };
    var D1 = 0.05, Ds = [0.05, 0.3, 0.012];
    var ownC = curve(own, "s-ink", 2.5);
    var ownL = lab(x(2.2), y(own(2.2)) - 10, "own counts: error ∝ 1 ÷ sightings", "t-ink");
    var rare = XP.el("circle", { cx: x(3), cy: y(own(3)), r: 6 }, svg, "f-warm");
    var rareL = lab(L + 10, y(own(3)) + 28, "a rare word", "t-warm");
    var nbC = curve(function () { return D1; }, "s-brand", 2);
    nbC.setAttribute("stroke-dasharray", "7 5");
    var nbL = lab(R, y(D1) - 8, "copy a neighbour: error ≈ Δ", "t-brand", "end");
    var extra = [Ds[1], Ds[2]].map(function (d) {
      var c = curve(function () { return d; }, "s-brand", 1.4);
      c.setAttribute("stroke-dasharray", "4 4");
      return c;
    });
    var extraL = lab(R, y(Ds[2]) - 8, "a closer neighbour", "t-brand", "end");
    var blend1 = curve(function (n) { return Math.min(own(n), D1); }, "s-accent", 5);
    var blend2 = curve(function (n) { return Math.min(own(n), Ds[0], Ds[1], Ds[2]); }, "s-accent", 5);
    var blendL = lab(x(14), y(D1) + 22, "blend ≈ the smaller of the two", "t-accent");
    blendL.setAttribute("font-weight", "600");
    var blend2L = lab(x(40), y(Ds[2]) + 22, "blend follows the best source", "t-accent");
    blend2L.setAttribute("font-weight", "600");
    rare.style.transition = "opacity 0.5s ease";

    function op(e, v) { e.setAttribute("opacity", v); }
    function show(i) {
      op(ownC, i === 0 ? 1 : 0.55); op(ownL, i <= 1 ? 1 : 0.6);
      op(rare, i === 0 ? 1 : 0); op(rareL, i === 0 ? 1 : 0);
      op(nbC, i >= 1 ? 1 : 0); op(nbL, i >= 1 && i < 3 ? 1 : 0);
      op(blend1, i === 2 ? 1 : 0); op(blendL, i === 2 ? 1 : 0);
      extra.forEach(function (e) { op(e, i === 3 ? 1 : 0); });
      op(extraL, i === 3 ? 1 : 0);
      op(blend2, i === 3 ? 1 : 0); op(blend2L, i === 3 ? 1 : 0);
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: toy blend with sliders ---------- */
  (function () {
    var svg = document.getElementById("svg-ss-toy");
    var nIn = document.getElementById("ss-n"), sIn = document.getElementById("ss-s");
    var nOut = document.getElementById("ss-n-val"), sOut = document.getElementById("ss-s-val");
    if (!svg || !nIn || !sIn) return;
    var d = 8, NMAX = 300;
    var truth = [0.3, 0.22, 0.15, 0.11, 0.08, 0.06, 0.05, 0.03];
    var other = [0.03, 0.05, 0.08, 0.3, 0.06, 0.22, 0.11, 0.15];
    // fixed sample stream from the truth
    var cdf = [], acc = 0;
    truth.forEach(function (p) { acc += p; cdf.push(acc); });
    var samples = [], seed = 5;
    for (var i = 0; i < NMAX; i++) {
      seed = (seed * 9301 + 49297) % 233280;
      var u = seed / 233280, k = 0;
      while (k < d - 1 && u > cdf[k]) k++;
      samples.push(k);
    }
    var PW = 196, GAP = 34, X0 = 18, T = 40, B = 196, PMAX = 0.45;
    var titles = ["own counts", "neighbour's guess", "blend"];
    var cls = ["f-muted", "f-brand", "f-accent"];
    var panels = titles.map(function (title, p) {
      var x0 = X0 + p * (PW + GAP);
      XP.text(svg, x0, 22, title, p === 2 ? "t-accent" : "t-ink").setAttribute("font-weight", "600");
      XP.el("line", { x1: x0, y1: B, x2: x0 + PW, y2: B }, svg, "s-ink");
      var slot = PW / d, bars = [];
      for (var j = 0; j < d; j++) {
        var bx = x0 + j * slot + slot * 0.18;
        bars.push(XP.el("rect", { x: bx, width: slot * 0.64, rx: 2 }, svg, cls[p]));
        var h = (truth[j] / PMAX) * (B - T);
        XP.el("rect", { x: bx - 1, y: B - h, width: slot * 0.64 + 2, height: h, fill: "none", "stroke-width": 1.2, "stroke-dasharray": "3 2" }, svg, "s-ink");
      }
      var err = XP.text(svg, x0 + PW / 2, B + 26, "", "t-ink", "middle");
      var note = XP.text(svg, x0 + PW / 2, B + 46, "", "t-muted", "middle");
      note.setAttribute("font-size", "12");
      return { bars: bars, err: err, note: note };
    });

    function nVal() { return Math.max(1, Math.round(Math.pow(NMAX, parseFloat(nIn.value) / 100))); }
    function render() {
      var n = nVal(), s = parseFloat(sIn.value);
      var counts = truth.map(function () { return 0; });
      for (var i = 0; i < n; i++) counts[samples[i]]++;
      var own = counts.map(function (c) { return (c + 0.5) / (n + 0.5 * d); });
      var nb = truth.map(function (p, j) { return (1 - s) * p + s * other[j]; });
      var delta = Math.max(1e-4, kl(truth, nb));
      var proxyOwn = (d - 1) / (2 * n);
      var wo = (1 / proxyOwn) / (1 / proxyOwn + 1 / delta);
      var bl = own.map(function (o, j) { return wo * o + (1 - wo) * nb[j]; });
      var dists = [own, nb, bl];
      var errs = dists.map(function (q) { return kl(truth, q); });
      var best = errs.indexOf(Math.min.apply(null, errs));
      panels.forEach(function (P, p) {
        dists[p].forEach(function (v, j) {
          var h = (Math.min(v, PMAX) / PMAX) * (B - T);
          P.bars[j].setAttribute("y", B - h);
          P.bars[j].setAttribute("height", h);
        });
        P.err.textContent = "KL error " + errs[p].toFixed(3);
        P.err.setAttribute("class", p === best ? "t-accent" : "t-ink");
        P.err.setAttribute("font-weight", p === best ? "600" : "400");
      });
      panels[0].note.textContent = "from " + n + " sighting" + (n === 1 ? "" : "s");
      panels[1].note.textContent = "Δ = " + delta.toFixed(3);
      panels[2].note.textContent = Math.round(wo * 100) + "% own + " + (100 - Math.round(wo * 100)) + "% neighbour";
      nOut.textContent = String(n);
      sOut.textContent = s.toFixed(2);
    }
    nIn.addEventListener("input", render);
    sIn.addEventListener("input", render);
    render();
  })();
})();
