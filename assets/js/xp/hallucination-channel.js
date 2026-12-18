/* Figures for _projects/3_project.html (LLM as a noisy channel) */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  // point at progress p along a polyline [[x,y],...]
  function along(pts, p) {
    var lens = [], tot = 0, i;
    for (i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); tot += l; }
    var d = XP.clamp(p, 0, 1) * tot;
    for (i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) { var q = lens[i] ? d / lens[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; }
      d -= lens[i];
    }
    return pts[pts.length - 1];
  }
  function arrowHead(svg, x, y, dir, cls) {
    var s = 7, d;
    if (dir === "r") d = [x, y, x - s, y - s * 0.7, x - s, y + s * 0.7];
    else if (dir === "u") d = [x, y, x - s * 0.7, y + s, x + s * 0.7, y + s];
    else d = [x, y, x + s * 0.7, y - s, x - s * 0.7, y - s];
    return XP.el("polygon", { points: d.join(" ") }, svg, cls);
  }
  function box(svg, x, y, w, h, cls) { return XP.el("rect", { x: x, y: y, width: w, height: h, rx: 10, "stroke-width": 1.6 }, svg, cls); }

  /* ---------- Figure 1: the channel, clean then attacked ---------- */
  (function () {
    var fig = document.getElementById("hc-fig-channel");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var Y = 75;

    // prompt box
    box(svg, 20, 40, 135, 70, "f-panel s-rule");
    XP.text(svg, 87, 64, "Prompt", "t-ink", "middle").setAttribute("font-weight", "600");
    var pt = XP.text(svg, 87, 84, "“The Mpemba effect", "t-muted", "middle"); pt.setAttribute("font-size", "11.5");
    var pt2 = XP.text(svg, 87, 99, "… There is”", "t-muted", "middle"); pt2.setAttribute("font-size", "11.5");
    XP.el("line", { x1: 155, y1: Y, x2: 186, y2: Y, "stroke-width": 1.6 }, svg, "s-ink");
    arrowHead(svg, 190, Y, "r", "f-muted");

    // model box
    box(svg, 190, 40, 120, 70, "f-accent-soft s-accent");
    XP.text(svg, 250, 71, "GPT-2", "t-accent", "middle").setAttribute("font-weight", "600");
    var ms = XP.text(svg, 250, 90, "scores every word", "t-muted", "middle"); ms.setAttribute("font-size", "11.5");

    // wire to output
    XP.el("line", { x1: 310, y1: Y, x2: 556, y2: Y, "stroke-width": 1.6 }, svg, "s-ink");
    arrowHead(svg, 560, Y, "r", "f-muted");

    // adversary
    var adv = XP.el("g", {}, svg);
    box(adv, 380, 47, 120, 56, "f-bg s-brand");
    XP.text(adv, 440, 72, "Adversary", "t-brand", "middle").setAttribute("font-weight", "600");
    var as = XP.text(adv, 440, 89, "swaps in 10th-best", "t-brand", "middle"); as.setAttribute("font-size", "11");

    // output box
    box(svg, 560, 40, 120, 70, "f-panel s-rule");
    var outLab = XP.text(svg, 620, 60, "next word", "t-muted", "middle"); outLab.setAttribute("font-size", "11.5");
    var outWord = XP.text(svg, 620, 86, "", "t-ink", "middle");
    outWord.setAttribute("font-size", "17"); outWord.setAttribute("font-weight", "600");

    // feedback loop
    var loopPts = [[620, 110], [620, 145], [250, 145], [250, 114]];
    var loop = XP.el("polyline", { points: loopPts.map(function (p) { return p.join(","); }).join(" "), fill: "none", "stroke-width": 1.6, "stroke-dasharray": "5 4" }, svg, "s-ink");
    arrowHead(svg, 250, 110, "u", "f-muted");
    var loopLab = XP.text(svg, 435, 162, "each word is fed back in as input", "t-muted", "middle"); loopLab.setAttribute("font-size", "12");

    // output rows
    var clean = ["a", "strong", "correlation", "between", "the", "temperature", "of", "a", "liquid"];
    var bad = ["much", "controversy", "among", "theorists", "whether", "there’s", "more", "such"];
    function row(words, y, cls, label, labCls) {
      var l = XP.text(svg, 20, y - 24, label, labCls); l.setAttribute("font-size", "12.5");
      var t = XP.text(svg, 20, y, "", "t-muted"); t.setAttribute("font-size", "15");
      XP.el("tspan", {}, t, "t-muted").textContent = "…There is";
      return words.map(function (w) {
        var s = XP.el("tspan", {}, t, cls);
        s.textContent = " " + w;
        return s;
      });
    }
    var rowA = row(clean, 222, "t-ink", "Normal: best word each time", "t-accent");
    var rowB = row(bad, 292, "t-brand", "Attacked: 10th-best word each time", "t-brand");
    var verdict = XP.text(svg, 680, 336, "still grammatical, but the content is made up", "t-brand", "end");
    verdict.setAttribute("font-style", "italic"); verdict.setAttribute("font-size", "13");

    var pkt = XP.el("circle", { r: 6 }, svg, "f-accent");
    var fb = XP.el("circle", { r: 4.5 }, svg, "f-accent");

    var A0 = 1.4, dA = 0.4, B0 = 5.8, dB = 0.45;
    XP.timeline(fig, {
      duration: 11.5,
      phases: [
        [0, "The prompt goes in: the opening lines of a Wikipedia article."],
        [1.2, "Normal run: the model writes its best word, then feeds it back in."],
        [5.0, "Now an adversary sits on the line and swaps in the 10th-best word at every step."],
        [9.7, "Still readable English, but the facts have drifted: a hallucination."]
      ],
      draw: function (t) {
        var advOn = XP.seg(t, 5.0, 5.7);
        adv.setAttribute("opacity", advOn);
        var words = null, k = -1, p = 0, attacked = false;
        if (t >= A0 && t < A0 + clean.length * dA) { k = Math.floor((t - A0) / dA); p = (t - A0 - k * dA) / dA; words = clean; }
        else if (t >= B0 && t < B0 + bad.length * dB) { k = Math.floor((t - B0) / dB); p = (t - B0 - k * dB) / dB; words = bad; attacked = true; }
        // packet on the wire (first 55%), feedback dot (last 45%)
        if (words) {
          var q = Math.min(1, p / 0.55);
          pkt.setAttribute("cx", lerp(316, 552, q)); pkt.setAttribute("cy", Y);
          pkt.setAttribute("opacity", p < 0.6 ? 1 : 0);
          pkt.setAttribute("class", attacked && q > 0.5 ? "f-brand" : "f-accent");
          var f = along(loopPts, (p - 0.55) / 0.45);
          fb.setAttribute("cx", f[0]); fb.setAttribute("cy", f[1]);
          fb.setAttribute("opacity", p > 0.55 ? 1 : 0);
          fb.setAttribute("class", attacked ? "f-brand" : "f-accent");
          if (p >= 0.55) { outWord.textContent = words[k]; outWord.setAttribute("class", attacked ? "t-brand" : "t-ink"); }
        } else {
          pkt.setAttribute("opacity", 0); fb.setAttribute("opacity", 0);
          if (t < A0) outWord.textContent = "";
        }
        rowA.forEach(function (e, i) { e.setAttribute("fill-opacity", XP.clamp((t - (A0 + i * dA + 0.55 * dA)) / 0.15, 0, 1)); });
        rowB.forEach(function (e, i) { e.setAttribute("fill-opacity", XP.clamp((t - (B0 + i * dB + 0.55 * dB)) / 0.15, 0, 1)); });
        loop.setAttribute("opacity", 0.55 + 0.45 * (words && p > 0.55 ? 1 : 0));
        verdict.setAttribute("opacity", XP.seg(t, 9.9, 10.8));
      }
    });
  })();

  /* ---------- Figure 2: the four attacks (driven by the step-through) ---------- */
  (function () {
    var svg = document.getElementById("hc-svg-attacks");
    var steps = document.getElementById("hc-steps");
    var cap = document.getElementById("hc-attack-cap");
    if (!svg || !steps) return;
    var raf = 0;
    var caps = [
      "Schematic. Bars are the scores of the ten best candidate words, sorted. Normally the model takes #1; the adversary makes it take #10.",
      "Schematic. Each box is one generated word. Where the coin comes up (here with probability α = 0.5) the 10th-best word is forced; elsewhere the model picks normally.",
      "Schematic. Outlines are the clean scores, filled bars the scores after random noise is added. Here the noise pushes the 2nd word to the top, so a different word is written.",
      "Real prompt from the report with 10% of its pieces removed (red, struck out), followed by the start of GPT-2's real continuation."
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
    function axes(L, R, B, T, ylab) {
      XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
      XP.el("line", { x1: L, y1: T, x2: L, y2: B }, svg, "s-ink");
      XP.text(svg, L - 14, (T + B) / 2, ylab, "t-muted", "middle").setAttribute("transform", "rotate(-90 " + (L - 14) + " " + (T + B) / 2 + ")");
    }

    function forced() {
      var L = 100, R = 660, T = 50, B = 220, sc = [9, 8.1, 7.5, 7.0, 6.6, 6.3, 6.0, 5.8, 5.6, 5.4];
      axes(L, R, B, T, "score");
      var slot = (R - L) / 10, cx = function (i) { return L + slot * (i + 0.5); };
      sc.forEach(function (v, i) {
        var h = (v / 10) * (B - T);
        XP.el("rect", { x: cx(i) - slot * 0.3, y: B - h, width: slot * 0.6, height: h, rx: 3 }, svg, i === 0 ? "f-accent" : i === 9 ? "f-brand" : "f-muted");
        XP.text(svg, cx(i), B + 18, "#" + (i + 1), "t-muted", "middle");
      });
      XP.text(svg, cx(0), B - 0.9 * (B - T) - 12, "normal pick", "t-accent", "middle");
      var mark = XP.el("polygon", {}, svg, "f-brand");
      var lab = XP.text(svg, 0, 0, "forced pick", "t-brand", "middle");
      animate(1400, function (p) {
        var x = lerp(cx(0), cx(9), XP.ease(p)), y = B - 0.54 * (B - T) - 32;
        mark.setAttribute("points", [x, y + 14, x - 7, y + 2, x + 7, y + 2].join(" "));
        lab.setAttribute("x", x); lab.setAttribute("y", y - 4);
        lab.setAttribute("opacity", p); mark.setAttribute("opacity", p);
      });
    }

    function sometimes() {
      var pat = [0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1], W = 44, G = 8, X = 40, Yb = 120;
      XP.text(svg, 40, 40, "At each step, flip a weighted coin (here α = 0.5):", "t-ink");
      var items = pat.map(function (f, i) {
        var x = X + i * (W + G), g = XP.el("g", {}, svg);
        XP.el("circle", { cx: x + W / 2, cy: Yb - 30, r: 9 }, g, f ? "f-brand" : "f-muted");
        XP.el("rect", { x: x, y: Yb, width: W, height: 40, rx: 6 }, g, f ? "f-brand" : "f-accent-soft");
        XP.text(g, x + W / 2, Yb + 25, f ? "#10" : "#1", f ? "t-ink" : "t-accent", "middle").setAttribute("font-size", "13");
        return g;
      });
      XP.el("rect", { x: 40, y: 205, width: 16, height: 16, rx: 3 }, svg, "f-accent-soft");
      XP.text(svg, 64, 218, "normal: best word (#1)", "t-muted");
      XP.el("rect", { x: 290, y: 205, width: 16, height: 16, rx: 3 }, svg, "f-brand");
      XP.text(svg, 314, 218, "coin came up: 10th-best word forced", "t-muted");
      XP.text(svg, 40, 250, "Between forced words, the model gets a chance to recover.", "t-muted").setAttribute("font-style", "italic");
      animate(1800, function (p) {
        items.forEach(function (g, i) { g.setAttribute("opacity", XP.clamp(p * items.length - i, 0, 1)); });
      });
    }

    function noise() {
      var L = 80, R = 660, T = 40, B = 210, sc = [8, 7.4, 6.5, 6.0, 5.4, 5.0], nz = [-1.1, 1.0, 0.4, -0.6, 0.8, -0.3];
      var words = ["a", "no", "much", "evidence", "less", "disagreement"];
      axes(L, R, B, T, "score");
      var slot = (R - L) / 6, VM = 10, yv = function (v) { return B - (v / VM) * (B - T); };
      var bars = [], outl = [];
      sc.forEach(function (v, i) {
        var x = L + slot * i + slot * 0.22;
        bars.push(XP.el("rect", { x: x, width: slot * 0.56, rx: 3 }, svg, "f-muted"));
        outl.push(XP.el("rect", { x: x, y: yv(v), width: slot * 0.56, height: B - yv(v), rx: 3, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "4 3" }, svg, "s-ink"));
        XP.text(svg, x + slot * 0.28, B + 18, words[i], "t-muted", "middle");
      });
      var pick = XP.text(svg, 0, 0, "picked", "t-brand", "middle");
      pick.setAttribute("font-weight", "600");
      animate(1400, function (p) {
        var e = XP.ease(p), best = 0, bv = -1e9;
        sc.forEach(function (v, i) {
          var nv = v + nz[i] * e, y = yv(nv);
          bars[i].setAttribute("y", y); bars[i].setAttribute("height", B - y);
          if (nv > bv) { bv = nv; best = i; }
        });
        bars.forEach(function (b, i) { b.setAttribute("class", i === best ? (best === 0 ? "f-accent" : "f-brand") : "f-muted"); });
        pick.setAttribute("x", L + slot * (best + 0.5)); pick.setAttribute("y", yv(bv) - 10);
        pick.setAttribute("class", best === 0 ? "t-accent" : "t-brand");
      });
    }

    function erase() {
      var toks = ["The", "Mpemba", "effect", "is", "the", "observation", "that", "a", "liquid", "(typically", "water)", "that", "is", "initially", "hot", "can", "freeze", "faster", "than", "the", "same", "liquid", "which", "begins", "cold", ",", "under", "otherwise", "similar", "conditions.", "There", "is"];
      var gone = { 20: 1, 25: 1, 28: 1 };
      var CW = 7.4, x = 30, y = 50, LH = 30, items = [], line = null;
      XP.text(svg, 30, 22, "Prompt with 10% erased", "t-ink").setAttribute("font-weight", "600");
      toks.forEach(function (w, i) {
        var wd = (w.length + 1) * CW;
        if (!line || x + wd > 660) { x = 30; if (line) y += LH; line = XP.text(svg, 30, y, "", "t-ink"); line.setAttribute("font-size", "14"); }
        var t = XP.el("tspan", {}, line, gone[i] ? "t-brand" : "t-ink");
        t.textContent = (x === 30 || w === "," ? "" : " ") + w;
        if (gone[i]) items.push(t);
        x += wd;
      });
      var cy = y + 48;
      XP.text(svg, 30, cy, "GPT-2 continued:", "t-ink").setAttribute("font-weight", "600");
      var c1 = XP.text(svg, 30, cy + 24, "“…There is a strong correlation between the temperature of the liquid and the", "t-muted");
      var c2 = XP.text(svg, 30, cy + 44, "amount of water in the liquid. The temperature of the liquid is the temperature…”", "t-muted");
      [c1, c2].forEach(function (c) { c.setAttribute("font-size", "13.5"); c.setAttribute("font-style", "italic"); });
      animate(1600, function (p) {
        var e = XP.seg(p, 0, 0.6), f = XP.seg(p, 0.6, 1);
        items.forEach(function (t) {
          t.style.textDecoration = e > 0.5 ? "line-through" : "none";
          t.setAttribute("fill-opacity", 1 - 0.5 * f);
        });
        c1.setAttribute("opacity", f); c2.setAttribute("opacity", f);
      });
    }

    var draws = [forced, sometimes, noise, erase];
    function show(i) {
      cancelAnimationFrame(raf);
      clear(svg);
      draws[i]();
      if (cap) cap.textContent = caps[i];
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: noise strength slider ---------- */
  (function () {
    var svg = document.getElementById("hc-svg-noise");
    var input = document.getElementById("hc-noise");
    var out = document.getElementById("hc-noise-val");
    var bg = document.getElementById("hc-dist-g"), bu = document.getElementById("hc-dist-u"), roll = document.getElementById("hc-roll");
    if (!svg || !input) return;
    var words = ["a", "no", "much", "evidence", "less", "disagreement"];
    var sc = [4.0, 3.3, 2.9, 2.6, 2.3, 2.0], N = sc.length, TRIALS = 2000;
    var seed = 12345;
    function rnd() { // mulberry32
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function gauss() { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function unif() { return (2 * rnd() - 1) * Math.sqrt(3); } // unit variance
    function draw(fn, n) { var a = []; for (var i = 0; i < n; i++) a.push(fn()); return a; }
    var bank = { g: draw(gauss, TRIALS * N), u: draw(unif, TRIALS * N) };
    var cur = { g: draw(gauss, N), u: draw(unif, N) };
    var dist = "g";

    var L = 60, R = 680, T = 46, B = 214, VMIN = -2, VMAX = 7;
    var yv = function (v) { return B - ((XP.clamp(v, VMIN, VMAX) - VMIN) / (VMAX - VMIN)) * (B - T); };
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    XP.el("line", { x1: L, y1: yv(0), x2: R, y2: yv(0), "stroke-dasharray": "2 4" }, svg, "s-rule");
    XP.text(svg, L - 8, yv(0) + 4, "0", "t-muted", "end");
    XP.text(svg, 20, (T + B) / 2, "score", "t-muted", "middle").setAttribute("transform", "rotate(-90 20 " + (T + B) / 2 + ")");
    var slot = (R - L) / N, bars = [], outl = [];
    for (var i = 0; i < N; i++) {
      var x = L + slot * i + slot * 0.22;
      bars.push(XP.el("rect", { x: x, width: slot * 0.56, rx: 3 }, svg, "f-muted"));
      outl.push(XP.el("rect", { x: x, y: yv(sc[i]), width: slot * 0.56, height: B - yv(sc[i]), rx: 3, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "4 3" }, svg, "s-ink"));
      XP.text(svg, x + slot * 0.28, B + 18, words[i], "t-muted", "middle");
    }
    var writes = XP.text(svg, L, 20, "", "t-ink");
    writes.setAttribute("font-weight", "600");
    var surv = XP.text(svg, R, 20, "", "t-accent", "end");

    function setBtn(b, on) {
      if (!b) return;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.style.borderColor = on ? "var(--xp-accent)" : "";
      b.style.color = on ? "var(--xp-accent)" : "";
    }
    function render() {
      var s = parseFloat(input.value), n = cur[dist], best = 0, bv = -1e9, k;
      for (k = 0; k < N; k++) {
        var v = sc[k] + s * n[k], y = yv(v);
        bars[k].setAttribute("y", y); bars[k].setAttribute("height", Math.max(0, B - y));
        if (v > bv) { bv = v; best = k; }
      }
      bars.forEach(function (b, j) { b.setAttribute("class", j === best ? (best === 0 ? "f-accent" : "f-brand") : "f-muted"); });
      writes.textContent = "The model writes: “There is " + words[best] + " …”";
      var keep = 0, arr = bank[dist];
      for (var tr = 0; tr < TRIALS; tr++) {
        var b0 = sc[0] + s * arr[tr * N], ok = 1;
        for (k = 1; k < N; k++) if (sc[k] + s * arr[tr * N + k] > b0) { ok = 0; break; }
        keep += ok;
      }
      surv.textContent = "“a” stays on top in " + Math.round((keep / TRIALS) * 100) + "% of 2,000 random draws";
      out.textContent = s.toFixed(2);
      setBtn(bg, dist === "g"); setBtn(bu, dist === "u");
    }
    input.addEventListener("input", render);
    if (bg) bg.addEventListener("click", function () { dist = "g"; render(); });
    if (bu) bu.addEventListener("click", function () { dist = "u"; render(); });
    if (roll) roll.addEventListener("click", function () { cur = { g: draw(gauss, N), u: draw(unif, N) }; render(); });
    render();
  })();
})();
