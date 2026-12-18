/* Figures for _projects/4_project.html (AlphaZip) */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  /* ---------- Figure 1: guess -> rank -> compress ---------- */
  (function () {
    var fig = document.getElementById("fig-az-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    // Illustrative guess lists (not real model output)
    var toks = [
      { w: "time", g: ["time", "day", "while", "night"], r: 0 },
      { w: "there", g: ["there", ",", "a", "the"], r: 0 },
      { w: "lived", g: ["was", "lived", "were", "came"], r: 1 },
      { w: "a", g: ["a", "an", "the", "two"], r: 0 },
      { w: "very", g: ["king", "little", "young", "very"], r: 3 },
      { w: "old", g: ["rich", "wise", "old", "poor"], r: 2 },
      { w: "king", g: ["king", "man", "woman", "lady"], r: 0 }
    ];
    var N = toks.length, X0 = 178, DX = 76, TY = 46, RY = 262, T0 = 0.8, W = 0.85;
    var cx = function (i) { return X0 + i * DX; };
    var pre = XP.text(svg, 132, TY, "Once upon a", "t-muted", "end");
    pre.setAttribute("font-size", "17");
    pre.setAttribute("font-style", "italic");
    XP.text(svg, 20, RY + 20, "rank", "t-muted");

    var wordEls = [], qEls = [], rankBox = [], rankTxt = [];
    for (var i = 0; i < N; i++) {
      var w = XP.text(svg, cx(i), TY, toks[i].w, "t-ink", "middle");
      w.setAttribute("font-size", "17");
      wordEls.push(w);
      var q = XP.text(svg, cx(i), TY, "?", "t-muted", "middle");
      q.setAttribute("font-size", "17");
      qEls.push(q);
      rankBox.push(XP.el("rect", { x: cx(i) - 17, y: RY, width: 34, height: 30, rx: 6, "stroke-width": 1.5 }, svg, "f-accent-soft s-accent"));
      var rt = XP.text(svg, cx(i), RY + 21, String(toks[i].r), "t-accent", "middle");
      rt.setAttribute("font-weight", "600");
      rt.setAttribute("font-size", "16");
      rankTxt.push(rt);
    }

    // Guess panel
    var PW = 150, PH = 150, PY = 74;
    var panel = XP.el("g", {}, svg);
    XP.el("rect", { x: 0, y: 0, width: PW, height: PH, rx: 10, "stroke-width": 1 }, panel, "f-panel s-rule");
    var ph = XP.text(panel, 12, 22, "model's guesses", "t-muted");
    ph.setAttribute("font-size", "12");
    var rowHi = [], rowNum = [], rowTxt = [];
    for (var k = 0; k < 4; k++) {
      rowHi.push(XP.el("rect", { x: 6, y: 32 + k * 28, width: PW - 12, height: 24, rx: 5 }, panel, "f-accent-soft"));
      var n = XP.text(panel, 16, 49 + k * 28, "#" + k, "t-muted");
      n.setAttribute("font-size", "12");
      rowNum.push(n);
      rowTxt.push(XP.text(panel, 50, 49 + k * 28, "", "t-ink"));
    }
    var pointer = XP.el("line", { "stroke-width": 1.2, "stroke-dasharray": "3 3" }, svg, "s-ink");

    // Final comparison bars (real paper averages: gzip 2.20x, GPT-2 ranks + gzip 3.47x)
    var BX = 210, BW = 440, bars = XP.el("g", {}, svg);
    var rows = [
      { lab: "original text", frac: 1, cls: "f-muted", note: "100%" },
      { lab: "gzip alone", frac: 1 / 2.2, cls: "f-brand", note: "÷ 2.20" },
      { lab: "GPT-2 ranks + gzip", frac: 1 / 3.47, cls: "f-accent", note: "÷ 3.47" }
    ];
    var barEls = rows.map(function (r, j) {
      var y = 96 + j * 42;
      XP.text(bars, BX - 10, y + 17, r.lab, "t-ink", "end");
      var rect = XP.el("rect", { x: BX, y: y, height: 24, rx: 4, width: 0 }, bars, r.cls);
      var note = XP.text(bars, BX, y + 17, r.note, "t-muted");
      return { rect: rect, note: note, frac: r.frac };
    });
    var bt = XP.text(bars, BX, 82, "file size (shorter is better), average over the test books", "t-muted");
    bt.setAttribute("font-size", "12");

    var shown = -1;
    function setPanel(i) {
      if (i === shown) return;
      shown = i;
      for (var k = 0; k < 4; k++) rowTxt[k].textContent = toks[i].g[k];
    }

    XP.timeline(fig, {
      duration: 11,
      phases: [
        [0, "The model reads the story so far and guesses the next word."],
        [T0 + 0.3, "Find the real word in its list. Top guess right? Write 0. Second guess? Write 1."],
        [T0 + W * N + 0.1, "Good guesses give a list of mostly zeros and small numbers."],
        [8.3, "A standard compressor packs that list far better than it packs the text itself."]
      ],
      draw: function (t) {
        var cur = XP.clamp(Math.floor((t - T0) / W), 0, N - 1);
        setPanel(cur);
        var local = (t - T0 - cur * W) / W; // 0..1 inside current window
        var prevX = cur > 0 ? cx(cur - 1) : cx(0);
        var px = prevX + (cx(cur) - prevX) * XP.seg(local, 0, 0.3);
        var panelX = XP.clamp(px - PW / 2, 150, 690 - PW);
        var endFade = 1 - XP.seg(t, T0 + W * N + 0.2, T0 + W * N + 0.8);
        var pOp = XP.seg(t, T0 - 0.4, T0) * endFade;
        panel.setAttribute("transform", "translate(" + panelX + "," + PY + ")");
        panel.setAttribute("opacity", pOp);
        panel.setAttribute("display", pOp < 0.01 ? "none" : "inline");
        pointer.setAttribute("x1", px); pointer.setAttribute("y1", TY + 8);
        pointer.setAttribute("x2", px); pointer.setAttribute("y2", PY);
        pointer.setAttribute("opacity", pOp);
        var hiOn = t >= T0 ? XP.seg(local, 0.3, 0.55) : 0;
        if (t > T0 + W * N) hiOn = 1;
        for (var k = 0; k < 4; k++) {
          var isReal = k === toks[cur].r;
          rowHi[k].setAttribute("opacity", isReal ? hiOn : 0);
          rowTxt[k].setAttribute("class", isReal && hiOn > 0.5 ? "t-accent" : "t-ink");
        }
        for (var i = 0; i < N; i++) {
          var tEnd = T0 + i * W + W * 0.55;
          var rev = XP.seg(t, tEnd, tEnd + 0.25);
          wordEls[i].setAttribute("opacity", rev);
          qEls[i].setAttribute("opacity", 1 - rev);
          var rOp = XP.seg(t, tEnd + 0.05, tEnd + 0.3);
          rankBox[i].setAttribute("opacity", rOp);
          rankTxt[i].setAttribute("opacity", rOp);
          // pulse zeros in the "mostly zeros" phase
          var pulse = toks[i].r === 0 ? Math.max(0, Math.sin(Math.PI * XP.clamp((t - 6.9) / 1.2, 0, 1))) : 0;
          rankBox[i].setAttribute("stroke-width", 1.5 + 2 * pulse);
        }
        var bOp = XP.seg(t, 8.2, 8.7);
        bars.setAttribute("opacity", bOp);
        bars.setAttribute("display", bOp < 0.01 ? "none" : "inline");
        barEls.forEach(function (b, j) {
          var g = XP.seg(t, 8.5 + j * 0.45, 9.4 + j * 0.45);
          var wpx = BW * b.frac * g;
          b.rect.setAttribute("width", Math.max(0, wpx));
          b.note.setAttribute("x", BX + wpx + 8);
          b.note.setAttribute("opacity", g);
        });
      }
    });
  })();

  /* ---------- Figure 2: pipeline step-through ---------- */
  (function () {
    var svg = document.getElementById("svg-az-pipe");
    var steps = document.getElementById("steps-az");
    if (!svg || !steps) return;
    var labels = [["1", "split into", "tokens"], ["2", "model ranks", "its guesses"], ["3", "write down", "the rank"], ["4", "standard", "compressor"]];
    var BW = 140, GAP = 32, X0 = (700 - (4 * BW + 3 * GAP)) / 2, boxes = [];
    labels.forEach(function (l, i) {
      var x = X0 + i * (BW + GAP);
      var g = XP.el("g", {}, svg);
      var r = XP.el("rect", { x: x, y: 16, width: BW, height: 62, rx: 10, "stroke-width": 1.5 }, g, "f-panel s-rule");
      var num = XP.text(g, x + 14, 38, l[0], "t-muted");
      num.setAttribute("font-weight", "600");
      XP.text(g, x + BW / 2 + 6, 42, l[1], "t-ink", "middle");
      XP.text(g, x + BW / 2 + 6, 62, l[2], "t-ink", "middle");
      if (i < 3) {
        XP.el("line", { x1: x + BW + 4, y1: 47, x2: x + BW + GAP - 6, y2: 47, "stroke-width": 1.5 }, svg, "s-ink");
        XP.el("path", { d: "M" + (x + BW + GAP - 6) + " 47 l-7 -4 v8 z" }, svg, "f-muted");
      }
      r.style.transition = "stroke 0.3s, fill 0.3s";
      boxes.push(r);
    });

    var scenes = [];
    function scene() { var g = XP.el("g", {}, svg); g.style.transition = "opacity 0.4s ease"; scenes.push(g); return g; }
    // scene 0: tokens
    var s0 = scene();
    XP.text(s0, 350, 118, "“Once upon a time there lived a very old king”", "t-muted", "middle").setAttribute("font-style", "italic");
    var pieces = ["Once", "upon", "a", "time", "there", "lived", "a", "very", "old", "king"];
    var px = 40;
    pieces.forEach(function (p) {
      var w = 18 + p.length * 9;
      XP.el("rect", { x: px, y: 150, width: w, height: 34, rx: 6, "stroke-width": 1.2 }, s0, "f-accent-soft s-accent");
      XP.text(s0, px + w / 2, 172, p, "t-ink", "middle");
      px += w + 8;
    });
    XP.text(s0, 350, 222, "each piece is a token the model knows", "t-muted", "middle");
    // scene 1: ranked guesses after "Once upon a"
    var s1 = scene();
    XP.text(s1, 60, 124, "after “Once upon a time there”, the model's list:", "t-muted");
    var guesses = [["was", 0.48], ["lived", 0.27], ["were", 0.1], ["came", 0.06], ["stood", 0.03]];
    guesses.forEach(function (gv, j) {
      var y = 138 + j * 21;
      XP.text(s1, 96, y + 14, "#" + j, "t-muted", "end");
      XP.el("rect", { x: 104, y: y + 2, width: 420 * gv[1], height: 16, rx: 3 }, s1, j === 1 ? "f-accent" : "f-muted");
      XP.text(s1, 112 + 420 * gv[1], y + 15, gv[0], j === 1 ? "t-accent" : "t-ink");
    });
    XP.text(s1, 640, 175, "real word:", "t-muted", "end");
    XP.text(s1, 640, 197, "“lived” → rank 1", "t-accent", "end").setAttribute("font-weight", "600");
    // scene 2: rank string
    var s2 = scene();
    XP.text(s2, 350, 130, "the whole sentence becomes", "t-muted", "middle");
    var rs = XP.text(s2, 350, 180, "0 . 0 . 1 . 0 . 3 . 2 . 0", "t-accent", "middle");
    rs.setAttribute("font-size", "30");
    rs.setAttribute("font-weight", "600");
    rs.setAttribute("font-family", "ui-monospace, Menlo, monospace");
    XP.text(s2, 350, 222, "mostly zeros: very repetitive, easy to compress", "t-muted", "middle");
    // scene 3: compressed bits
    var s3 = scene();
    XP.el("rect", { x: 70, y: 132, width: 300, height: 34, rx: 6 }, s3, "f-muted").setAttribute("opacity", 0.35);
    XP.text(s3, 80, 154, "0.0.1.0.3.2.0 …", "t-ink");
    XP.text(s3, 220, 190, "ranks as text", "t-muted", "middle");
    XP.el("line", { x1: 385, y1: 149, x2: 440, y2: 149, "stroke-width": 2 }, s3, "s-accent");
    XP.el("path", { d: "M448 149 l-9 -5 v10 z" }, s3, "f-accent");
    XP.text(s3, 414, 136, "gzip / Brotli", "t-accent", "middle").setAttribute("font-size", "12");
    XP.el("rect", { x: 460, y: 132, width: 150, height: 34, rx: 6, "stroke-width": 1.5 }, s3, "f-accent-soft s-accent");
    var bits = XP.text(s3, 535, 154, "10110010…", "t-accent", "middle");
    bits.setAttribute("font-family", "ui-monospace, Menlo, monospace");
    XP.text(s3, 535, 190, "a short file of bits", "t-muted", "middle");

    function show(i) {
      scenes.forEach(function (g, j) {
        g.setAttribute("opacity", j === i ? 1 : 0);
        g.setAttribute("display", j === i ? "inline" : "none");
      });
      boxes.forEach(function (b, j) { b.setAttribute("class", j === i ? "f-accent-soft s-accent" : "f-panel s-rule"); });
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: guess quality slider ---------- */
  (function () {
    var svg = document.getElementById("svg-az-toy");
    var input = document.getElementById("az-q");
    var out = document.getElementById("az-q-val");
    if (!svg || !input) return;
    var L = 60, R = 430, T = 30, B = 200, NB = 11;
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    [0, 0.5, 1].forEach(function (p) {
      var yy = B - p * (B - T);
      XP.el("line", { x1: L, y1: yy, x2: R, y2: yy, "stroke-dasharray": "2 4" }, svg, "s-rule");
      XP.text(svg, L - 8, yy + 4, Math.round(p * 100) + "%", "t-muted", "end");
    });
    XP.text(svg, (L + R) / 2, B + 40, "rank", "t-muted", "middle");
    XP.text(svg, L, 16, "how often each rank appears", "t-muted").setAttribute("font-size", "12");
    var slot = (R - L) / NB, bars = [];
    for (var i = 0; i < NB; i++) {
      bars.push(XP.el("rect", { x: L + i * slot + slot * 0.15, width: slot * 0.7, rx: 2 }, svg, i === 0 ? "f-accent" : "f-muted"));
      XP.text(svg, L + i * slot + slot / 2, B + 18, i === NB - 1 ? "10+" : String(i), "t-muted", "middle").setAttribute("font-size", "12");
    }
    var bitsN = XP.text(svg, 560, 136, "", "t-accent", "middle");
    bitsN.setAttribute("font-size", "38");
    bitsN.setAttribute("font-weight", "600");
    XP.text(svg, 560, 162, "bits per token, at best", "t-muted", "middle");
    XP.text(svg, 560, 30, "sample of ranks:", "t-muted", "middle").setAttribute("font-size", "12");
    var sample = XP.text(svg, 560, 52, "", "t-ink", "middle");
    sample.setAttribute("font-family", "ui-monospace, Menlo, monospace");
    sample.setAttribute("font-size", "13");
    var sample2 = XP.text(svg, 560, 70, "", "t-ink", "middle");
    sample2.setAttribute("font-family", "ui-monospace, Menlo, monospace");
    sample2.setAttribute("font-size", "13");
    var note = XP.text(svg, 560, 196, "", "t-muted", "middle");
    note.setAttribute("font-size", "12");

    // fixed random numbers so the sample changes smoothly with the slider
    var u = [], seed = 11;
    for (i = 0; i < 24; i++) { seed = (seed * 9301 + 49297) % 233280; u.push(seed / 233280); }

    function render() {
      var q = parseFloat(input.value);
      for (var r = 0; r < NB; r++) {
        var p = r < NB - 1 ? q * Math.pow(1 - q, r) : Math.pow(1 - q, NB - 1);
        var h = p * (B - T);
        bars[r].setAttribute("y", B - h);
        bars[r].setAttribute("height", Math.max(0, h));
      }
      var H = (-(1 - q) * Math.log2(1 - q) - q * Math.log2(q)) / q;
      bitsN.textContent = H.toFixed(2);
      var s = u.map(function (x) { return Math.min(9, Math.floor(Math.log(1 - x) / Math.log(1 - q))); });
      sample.textContent = s.slice(0, 12).join(" ");
      sample2.textContent = s.slice(12).join(" ");
      note.textContent = q > 0.8 ? "almost all zeros: very little to store" : q < 0.3 ? "ranks spread out: much more to store" : "mostly small numbers";
      out.textContent = Math.round(q * 100) + "%";
    }
    input.addEventListener("input", render);
    render();
  })();
})();
