/* Figures for _projects/2_project.html (Induction heads interpolate n-grams) */
(function () {
  "use strict";
  var XP = window.XP;
  if (!XP) return;

  // Shared illustrative sequence (order-2, symbols A-E). Query context = last two symbols "B C".
  var SEQ = "ACBCDEBCADACEBDCBC".split("");
  var SYM = ["A", "B", "C", "D", "E"];
  var QL2 = SEQ[SEQ.length - 2], QL1 = SEQ[SEQ.length - 1];
  // candidates: positions s >= 2 with a successor SEQ[s]; overlap with the query on lag 1 / lag 2
  var CANDS = [];
  for (var s = 2; s < SEQ.length; s++) {
    var m1 = SEQ[s - 1] === QL1, m2 = SEQ[s - 2] === QL2;
    CANDS.push({ s: s, next: SEQ[s], m1: m1, m2: m2, M: (m1 ? 1 : 0) + (m2 ? 1 : 0) });
  }
  // the paper's estimator with beta_1 = beta_2 = beta; BOS: kappa = k*beta + ln(alpha*|V|), alpha = 1
  function estimate(beta, bos) {
    var num = SYM.map(function () { return 0; }), den = 0;
    var share = [0, 0, 0, 0]; // none, partial, full, BOS
    CANDS.forEach(function (c) {
      var w = Math.exp(beta * c.M);
      num[SYM.indexOf(c.next)] += w;
      den += w;
      share[c.M] += w;
    });
    if (bos) {
      var ek = Math.exp(2 * beta) * SYM.length;
      num = num.map(function (v) { return v + ek / SYM.length; });
      den += ek;
      share[3] = ek;
    }
    return { p: num.map(function (v) { return v / den; }), share: share.map(function (v) { return v / den; }) };
  }
  function counting() {
    var n = SYM.map(function () { return 0; }), tot = 0;
    CANDS.forEach(function (c) { if (c.M === 2) { n[SYM.indexOf(c.next)]++; tot++; } });
    return n.map(function (v) { return tot ? v / tot : 0; });
  }

  /* ---------- Figure 1: exact matches, then partial matches ---------- */
  (function () {
    var fig = document.getElementById("fig-ih-hero");
    if (!fig) return;
    var svg = fig.querySelector("svg");
    var N = SEQ.length, DX = 35, X0 = 22, BY = 150, BW = 28, BH = 30;
    var cx = function (i) { return X0 + i * DX + BW / 2; };
    var qx = cx(N);
    var arcs = [], boxes = [], underl = [];
    // arcs from "?" to each candidate's successor
    CANDS.forEach(function (c) {
      var x1 = cx(c.s), h = 22 + 0.17 * (qx - x1);
      var a = XP.el("path", { d: "M" + qx + " " + (BY - 2) + " C " + qx + " " + (BY - h) + ", " + x1 + " " + (BY - h) + ", " + x1 + " " + (BY - 2), fill: "none", "stroke-linecap": "round" }, svg, c.M === 2 ? "s-accent" : c.M === 1 ? "s-brand" : "s-rule");
      arcs.push(a);
    });
    for (var i = 0; i < N; i++) {
      var r = XP.el("rect", { x: X0 + i * DX, y: BY, width: BW, height: BH, rx: 5, "stroke-width": 1.2 }, svg, "f-panel s-rule");
      var t = XP.text(svg, cx(i), BY + 20, SEQ[i], "t-ink", "middle");
      t.setAttribute("font-weight", "600");
      boxes.push([r, t]);
      underl.push(XP.el("rect", { x: X0 + i * DX + 2, y: BY + BH + 4, width: BW - 4, height: 4, rx: 2 }, svg, "f-muted"));
    }
    var qBox = XP.el("rect", { x: X0 + N * DX, y: BY, width: BW, height: BH, rx: 5, "stroke-width": 2 }, svg, "f-accent-soft s-accent");
    var qT = XP.text(svg, qx, BY + 20, "?", "t-accent", "middle");
    qT.setAttribute("font-weight", "600");
    var qLab = XP.text(svg, qx - 20, BY + BH + 26, "current context: B C", "t-accent", "end");
    qLab.setAttribute("font-size", "12");

    // bar chart
    var L = 190, R = 470, T = 222, B = 318, PMAX = 0.55, slot = (R - L) / SYM.length;
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    var chartLab = XP.text(svg, L - 14, T + 20, "", "t-ink", "end");
    chartLab.setAttribute("font-size", "13");
    var chartLab2 = XP.text(svg, L - 14, T + 38, "", "t-muted", "end");
    chartLab2.setAttribute("font-size", "12");
    var bars = SYM.map(function (sym, j) {
      var x = L + j * slot;
      XP.text(svg, x + slot / 2, B + 16, sym, "t-muted", "middle").setAttribute("font-size", "12");
      return XP.el("rect", { x: x + slot * 0.2, width: slot * 0.6, rx: 3 }, svg, "f-accent");
    });
    var zeros = SYM.map(function (sym, j) { return XP.text(svg, L + j * slot + slot / 2, B - 6, "0", "t-warm", "middle"); });
    // legend
    var lg = [["s-accent", "both symbols match"], ["s-brand", "one symbol matches"], ["s-rule", "no match"]];
    var lgEls = lg.map(function (l, j) {
      var y = 248 + j * 22;
      var ln = XP.el("line", { x1: 520, y1: y, x2: 548, y2: y, "stroke-width": 4 - j * 1.2, "stroke-linecap": "round" }, svg, l[0]);
      var tx = XP.text(svg, 556, y + 4, l[1], "t-muted");
      tx.setAttribute("font-size", "12");
      return [ln, tx];
    });

    var hard = counting();
    var soft = estimate(1.5, false).p;
    var wOf = function (M) { return Math.exp(1.5 * M); };
    var labState = "";
    function setLab(a, b) { if (a !== labState) { labState = a; chartLab.textContent = a; chartLab2.textContent = b; } }

    XP.timeline(fig, {
      duration: 11.5,
      phases: [
        [0, "A sequence follows a hidden rule: each symbol depends on the two before it."],
        [1.8, "To predict what follows “B C”, the head looks for earlier places where “B C” appeared."],
        [4.4, "Plain counting: only what followed exact matches. Everything else gets zero."],
        [6.4, "With moderate attention strength, places matching one of the two symbols also get a smaller vote."],
        [8.8, "The votes add up to a smoothed prediction: no sensible symbol is ruled out."]
      ],
      draw: function (t) {
        var exact = XP.seg(t, 2.0, 3.6), hardBars = XP.seg(t, 4.4, 5.4), partial = XP.seg(t, 6.6, 8.2), mix = XP.seg(t, 8.9, 10.4);
        for (var i = 0; i < N; i++) {
          var op = XP.seg(t, 0.05 * i, 0.05 * i + 0.4);
          boxes[i][0].setAttribute("opacity", op);
          boxes[i][1].setAttribute("opacity", op);
          underl[i].setAttribute("opacity", 0);
        }
        // query context underline
        underl[N - 1].setAttribute("class", "f-accent"); underl[N - 2].setAttribute("class", "f-accent");
        underl[N - 1].setAttribute("opacity", exact); underl[N - 2].setAttribute("opacity", exact);
        qBox.setAttribute("opacity", XP.seg(t, 0.9, 1.4));
        qT.setAttribute("opacity", XP.seg(t, 0.9, 1.4));
        qLab.setAttribute("opacity", exact);
        CANDS.forEach(function (c, k) {
          var on = c.M === 2 ? exact : partial;
          var w = c.M === 2 ? wOf(2) : c.M === 1 ? wOf(1) : wOf(0);
          arcs[k].setAttribute("stroke-width", (0.8 + 4.2 * (w / wOf(2))).toFixed(2));
          arcs[k].setAttribute("opacity", (c.M === 0 ? 0.9 : 1) * on);
          if (c.s >= N - 1) return;
          if (c.M === 2) {
            underl[c.s - 1].setAttribute("class", "f-accent"); underl[c.s - 2].setAttribute("class", "f-accent");
            underl[c.s - 1].setAttribute("opacity", exact); underl[c.s - 2].setAttribute("opacity", exact);
          } else if (c.M === 1) {
            var idx = c.m1 ? c.s - 1 : c.s - 2;
            underl[idx].setAttribute("class", "f-brand");
            underl[idx].setAttribute("opacity", Math.max(partial, parseFloat(underl[idx].getAttribute("opacity")) || 0));
          }
        });
        // successor highlight for exact matches
        CANDS.forEach(function (c) {
          if (c.M === 2) boxes[c.s][0].setAttribute("class", exact > 0.5 ? "f-accent-soft s-accent" : "f-panel s-rule");
        });
        for (var j = 0; j < SYM.length; j++) {
          var v = hard[j] * hardBars * (1 - mix) + soft[j] * mix;
          var h = (v / PMAX) * (B - T);
          bars[j].setAttribute("y", B - h);
          bars[j].setAttribute("height", Math.max(0, h));
          zeros[j].setAttribute("opacity", hard[j] === 0 ? hardBars * (1 - mix) : 0);
        }
        if (t < 8.9) setLab("plain counting", "exact matches only");
        else setLab("smoothed", "exact + partial matches");
        chartLab.setAttribute("opacity", hardBars);
        chartLab2.setAttribute("opacity", hardBars);
        lgEls.forEach(function (e, j) {
          var o = j === 0 ? exact : partial;
          e[0].setAttribute("opacity", o); e[1].setAttribute("opacity", o);
        });
      }
    });
  })();

  /* ---------- Figure 2: copy / compare / vote / BOS table ---------- */
  (function () {
    var svg = document.getElementById("svg-ih-steps");
    var steps = document.getElementById("steps-ih");
    if (!svg || !steps) return;
    var pick = [4, 2, 15, 9, 8]; // candidate positions s from the hero sequence
    var rows = pick.map(function (s) { return CANDS.filter(function (c) { return c.s === s; })[0]; });
    var BETA = 1.5;
    var C1 = 60, C2 = 200, C3 = 300, C4 = 410, RY0 = 92, RH = 34;
    var all = [];
    function add(e, step) { e.style.transition = "opacity 0.45s ease"; all.push([e, step]); return e; }
    function cell(x, y, sym, cls, step) {
      add(XP.el("rect", { x: x, y: y, width: 26, height: 26, rx: 5, "stroke-width": 1.2 }, svg, cls || "f-panel s-rule"), step);
      var t = add(XP.text(svg, x + 13, y + 18, sym, "t-ink", "middle"), step);
      t.setAttribute("font-weight", "600");
    }
    // header
    add(XP.text(svg, C1, 22, "earlier context", "t-muted"), 0);
    add(XP.text(svg, C2, 22, "came next", "t-muted"), 0);
    add(XP.text(svg, C3, 22, "match with B C", "t-muted"), 1);
    add(XP.text(svg, C4, 22, "vote", "t-muted"), 2);
    // query row
    add(XP.text(svg, C1 - 10, 58, "now", "t-accent", "end"), 0);
    cell(C1, 40, "B", "f-accent-soft s-accent", 0);
    cell(C1 + 30, 40, "C", "f-accent-soft s-accent", 0);
    cell(C2, 40, "?", "f-accent-soft s-accent", 0);
    add(XP.el("line", { x1: 20, y1: 80, x2: 680, y2: 80 }, svg, "s-rule"), 0);

    var maxW = Math.exp(2 * BETA), BWMAX = 230;
    var voteBars = [];
    rows.forEach(function (c, k) {
      var y = RY0 + k * RH;
      cell(C1, y, SEQ[c.s - 2], null, 0);
      cell(C1 + 30, y, SEQ[c.s - 1], null, 0);
      add(XP.text(svg, C1 + 72, y + 18, "→", "t-muted", "middle"), 0);
      cell(C2, y, c.next, null, 0);
      // match marks: lag2 vs B, lag1 vs C
      add(XP.text(svg, C3 + 10, y + 18, c.m2 ? "✓" : "✗", c.m2 ? "t-accent" : "t-warm", "middle"), 1);
      add(XP.text(svg, C3 + 34, y + 18, c.m1 ? "✓" : "✗", c.m1 ? "t-accent" : "t-warm", "middle"), 1);
      add(XP.text(svg, C3 + 58, y + 18, c.M + " of 2", "t-muted"), 1);
      var w = Math.exp(BETA * c.M);
      var vb = add(XP.el("rect", { x: C4, y: y + 5, height: 16, rx: 3, width: (w / maxW) * BWMAX }, svg, c.M === 2 ? "f-accent" : c.M === 1 ? "f-brand" : "f-muted"), 2);
      var vt = add(XP.text(svg, C4 + (w / maxW) * BWMAX + 8, y + 18, "×" + w.toFixed(w < 10 ? 1 : 0), "t-muted"), 2);
      vt.setAttribute("font-size", "12");
      voteBars.push(vb);
    });
    // BOS row
    var yB = RY0 + rows.length * RH + 8;
    add(XP.el("line", { x1: 20, y1: yB - 4, x2: 680, y2: yB - 4, "stroke-dasharray": "3 3" }, svg, "s-rule"), 3);
    add(XP.el("rect", { x: C1, y: yB, width: 56, height: 26, rx: 5, "stroke-width": 1.2 }, svg, "f-panel s-warm"), 3);
    add(XP.text(svg, C1 + 28, yB + 18, "BOS", "t-warm", "middle"), 3).setAttribute("font-weight", "600");
    add(XP.text(svg, C2, yB + 18, "every symbol a little", "t-warm"), 3).setAttribute("font-size", "13");
    add(XP.el("rect", { x: C4, y: yB + 5, height: 16, rx: 3, width: BWMAX * 0.6 }, svg, "f-warm"), 3);
    add(XP.text(svg, C4 + BWMAX * 0.6 + 8, yB + 18, "fixed", "t-muted"), 3).setAttribute("font-size", "12");
    var note = XP.text(svg, 20, 330, "", "t-muted");
    note.setAttribute("font-size", "13");
    var notes = [
      "Layer 1: each position stores the two symbols before it.",
      "Layer 2: compare every stored context with the current one, symbol by symbol.",
      "Each matching symbol multiplies the vote. Very large strength → only 2-of-2 rows count.",
      "The start token is the same in every sequence: a constant vote spread over all symbols."
    ];

    function show(i) {
      all.forEach(function (p) { p[0].setAttribute("opacity", p[1] <= i ? 1 : 0); });
      note.textContent = notes[i];
    }
    steps.addEventListener("xp:step", function (e) { show(e.detail.index); });
    show(0);
  })();

  /* ---------- Figure 3: attention strength + BOS toy ---------- */
  (function () {
    var svg = document.getElementById("svg-ih-toy");
    var bIn = document.getElementById("ih-beta"), bosIn = document.getElementById("ih-bos");
    var bOut = document.getElementById("ih-beta-val");
    if (!svg || !bIn || !bosIn) return;
    var L = 60, R = 400, T = 30, B = 210, PMAX = 0.6, slot = (R - L) / SYM.length;
    XP.text(svg, L, 16, "prediction after “B C”", "t-ink").setAttribute("font-weight", "600");
    XP.el("line", { x1: L, y1: B, x2: R, y2: B }, svg, "s-ink");
    [0, 0.25, 0.5].forEach(function (p) {
      var yy = B - (p / PMAX) * (B - T);
      XP.el("line", { x1: L, y1: yy, x2: R, y2: yy, "stroke-dasharray": "2 4" }, svg, "s-rule");
      XP.text(svg, L - 8, yy + 4, Math.round(p * 100) + "%", "t-muted", "end");
    });
    var hard = counting();
    var bars = [], vals = [];
    SYM.forEach(function (sym, j) {
      var x = L + j * slot;
      var hh = (hard[j] / PMAX) * (B - T);
      bars.push(XP.el("rect", { x: x + slot * 0.2, width: slot * 0.6, rx: 3 }, svg, "f-accent"));
      XP.el("rect", { x: x + slot * 0.2 - 2, y: B - hh, width: slot * 0.6 + 4, height: hh, fill: "none", "stroke-width": 1.3, "stroke-dasharray": "4 3" }, svg, "s-ink");
      XP.text(svg, x + slot / 2, B + 18, sym, "t-muted", "middle");
      vals.push(XP.text(svg, x + slot / 2, 0, "", "t-ink", "middle"));
      vals[j].setAttribute("font-size", "12");
    });
    // attention share bar
    var SX = 450, SW = 230, SY = 70;
    XP.text(svg, SX, 50, "where attention goes", "t-ink").setAttribute("font-weight", "600");
    var segCls = ["f-muted", "f-brand", "f-accent", "f-warm"];
    var segLab = ["no match", "one symbol", "both symbols", "start token"];
    var segs = segCls.map(function (c) { return XP.el("rect", { y: SY, height: 26 }, svg, c); });
    var legend = segLab.map(function (l, j) {
      var y = SY + 52 + j * 22;
      XP.el("rect", { x: SX, y: y - 10, width: 12, height: 12, rx: 2 }, svg, segCls[j]);
      return XP.text(svg, SX + 20, y, "", "t-muted");
    });
    var mode = XP.text(svg, SX, 232, "", "t-accent");
    mode.setAttribute("font-weight", "600");

    function render() {
      var beta = parseFloat(bIn.value), bos = bosIn.checked;
      var est = estimate(beta, bos);
      est.p.forEach(function (v, j) {
        var h = (Math.min(v, PMAX) / PMAX) * (B - T);
        bars[j].setAttribute("y", B - h);
        bars[j].setAttribute("height", h);
        vals[j].setAttribute("y", B - h - 6);
        vals[j].textContent = Math.round(v * 100) + "%";
      });
      var x = SX;
      est.share.forEach(function (sh, j) {
        segs[j].setAttribute("x", x);
        segs[j].setAttribute("width", Math.max(0, sh * SW));
        x += sh * SW;
        legend[j].textContent = segLab[j] + ": " + Math.round(sh * 100) + "%";
        legend[j].setAttribute("opacity", j === 3 && !bos ? 0.4 : 1);
      });
      var m;
      if (beta < 0.3) m = bos ? "≈ overall frequency, plus pseudo-counts" : "≈ how common each symbol is overall";
      else if (beta > 4.5) m = bos ? "≈ add-1 smoothing of exact counts" : "≈ plain counting of exact matches";
      else m = bos ? "blend of context lengths + pseudo-counts" : "blend of long and short contexts";
      mode.textContent = m;
      bOut.textContent = beta.toFixed(2);
    }
    bIn.addEventListener("input", render);
    bosIn.addEventListener("change", render);
    render();
  })();
})();
