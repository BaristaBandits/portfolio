// Toy "guess" animations, one per project. Used on /projects/ next to each project's details.
// XPGuess.mount(svg) -> { play(sceneKey) }. Scenes are illustrations, not results.
(function () {
  "use strict";
  function mount(svg) {
    var NS = "http://www.w3.org/2000/svg";
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var W = 640, BASE = 300, MAXH = 170, X0 = 48, X1 = 612, N = 8;
    var slotW = (X1 - X0) / N, barW = slotW * 0.62;

    function el(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }

    // ---- static scaffolding ----
    var gPrompt = el("g", { class: "ph-prompt" }, svg);
    var gOver = el("g", { class: "ph-over" }, svg);
    el("line", { class: "ph-axis", x1: X0 - 10, x2: X1 + 4, y1: BASE, y2: BASE }, svg);
    var bars = [], labels = [], vals = [];
    for (var i = 0; i < N; i++) {
      var bx = X0 + slotW * (i + 0.5);
      bars.push(el("rect", { class: "ph-bar", x: bx - barW / 2, y: BASE, width: barW, height: 0, rx: 4 }, svg));
      var t = el("text", { class: "ph-word", x: bx, y: BASE + 20, "text-anchor": "middle" }, svg);
      labels.push(t);
      vals.push(0);
    }
    var gTop = el("g", { class: "ph-top" }, svg);

    // ---- helpers ----
    var powerLaw = [0.43, 0.19, 0.115, 0.081, 0.062, 0.05, 0.041, 0.035];
    var WORDS = ["mat", "floor", "sofa", "bed", "chair", "rug", "roof", "moon"];
    function norm(a) { var s = a.reduce(function (x, y) { return x + y; }, 0); return a.map(function (v) { return v / s; }); }
    function text(parent, x, y, str, cls, anchor) {
      var t = el("text", { x: x, y: y, class: cls || "", "text-anchor": anchor || "start" }, parent);
      t.textContent = str;
      return t;
    }
    function rich(parent, x, y, parts, cls) {
      // parts: [["plain text", "class"], ...]
      var t = el("text", { x: x, y: y, class: cls || "ph-line" }, parent);
      parts.forEach(function (p) {
        var s = el("tspan", { class: p[1] || "" }, t);
        s.textContent = p[0];
      });
      return t;
    }
    function spanX(tspan, fallback) {
      try { var b = tspan.getBBox(); if (b && b.width) return [b.x + b.width / 2, b.y + b.height]; } catch (e) {}
      return fallback;
    }
    function cx(i) { return X0 + slotW * (i + 0.5); }
    function topY(i, v) { return BASE - v * MAXH; }
    function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
    function fadeIn(g, delay) {
      Array.prototype.forEach.call(g.children, function (c) {
        c.style.opacity = 0;
        c.style.transition = "opacity .5s ease " + (delay || 0) + "s";
      });
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        Array.prototype.forEach.call(g.children, function (c) { c.style.opacity = ""; });
      }); });
    }

    // ---- bar animation ----
    var anim = null;
    function setBars(target, words, classes, scale) {
      scale = scale || 1 / Math.max.apply(null, target);
      var from = vals.slice(), to = target.map(function (v) { return v * scale; });
      words.forEach(function (w, i) { labels[i].textContent = w; });
      bars.forEach(function (b, i) { b.setAttribute("class", "ph-bar " + ((classes && classes[i]) || "")); });
      labels.forEach(function (l, i) { l.setAttribute("class", "ph-word " + ((classes && classes[i]) || "")); });
      if (anim) cancelAnimationFrame(anim);
      var t0 = null, D = reduced ? 1 : 650;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / D), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        for (var i = 0; i < N; i++) {
          vals[i] = from[i] + (to[i] - from[i]) * e;
          var h = Math.max(0, vals[i] * MAXH);
          bars[i].setAttribute("y", BASE - h);
          bars[i].setAttribute("height", h);
        }
        if (k < 1) anim = requestAnimationFrame(step);
      }
      anim = requestAnimationFrame(step);
      return to;
    }
    function showBars(on) {
      bars.concat(labels).forEach(function (b) { b.style.opacity = on ? "" : 0; });
    }

    function prompt(lines) {
      clear(gPrompt);
      lines.forEach(function (parts, i) { rich(gPrompt, 24, 34 + i * 26, parts); });
      fadeIn(gPrompt);
    }

    // ---- one scene per project ----
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, reduced ? 0 : ms)); }

    var scenes = {
      "language-model-logits": function () {
        prompt([[["The cat sat on the ", ""], ["___", "ph-blank"]]]);
        // show log-probabilities: a power law becomes a straight line
        var logs = powerLaw.map(function (p) { return Math.log(p) - Math.log(0.02); });
        var to = setBars(logs, WORDS, ["hl"], 1 / logs[0]);
        later(function () {
          var x1 = cx(0), y1 = topY(0, to[0]), x2 = cx(N - 1), y2 = topY(N - 1, to[N - 1]);
          el("line", { class: "ph-fit", x1: x1 - 20, y1: y1 - 6, x2: x2 + 20, y2: y2 + 3 }, gTop);
          text(gTop, X1, 96, "sort the scores (log scale):", "ph-note", "end");
          text(gTop, X1, 113, "they fall on a straight line", "ph-note strong", "end");
          text(gTop, X1, 130, "its slope is what the model learns", "ph-note accent", "end");
          fadeIn(gTop);
        }, 700);
      },

      "2_project": function () {
        prompt([
          [["Earlier: the cat sat on the ", "ph-dim"], ["mat", "ph-src"], [". The dog lay on the ", "ph-dim"], ["rug", "ph-src2"], [".", "ph-dim"]],
          [["Now: the cat sat on the ", ""], ["___", "ph-blank"]],
        ]);
        var spans = gPrompt.querySelectorAll("tspan");
        var pm = spanX(spans[1], [262, 40]), pr = spanX(spans[3], [470, 40]);
        setBars(norm([0.55, 0.06, 0.05, 0.05, 0.04, 0.18, 0.03, 0.02]), WORDS, ["hl", "", "", "", "", "hl2"]);
        later(function () {
          el("path", { class: "ph-arrow", d: "M " + pm[0] + " " + (pm[1] + 2) + " C " + pm[0] + " 110, " + (cx(0) + 40) + " 96, " + cx(0) + " 120" }, gTop);
          el("path", { class: "ph-arrow faint", d: "M " + pr[0] + " " + (pr[1] + 2) + " C " + pr[0] + " 120, " + (cx(5) + 30) + " 160, " + cx(5) + " 204" }, gTop);
          text(gTop, cx(1) + 6, 150, "copy what came next…", "ph-note strong");
          text(gTop, cx(3) + 20, 214, "…and borrow from near-matches", "ph-note accent");
          fadeIn(gTop);
        }, 500);
      },

      "1_project": function () {
        var w = ["mat", "floor", "sofa", "bed", "chair", "rug", "roof", "carpet"];
        prompt([[["The cat sat on the plush ", ""], ["___", "ph-blank"]], [["“carpet” was almost never seen in training", "ph-dim"]]]);
        var before = norm([0.36, 0.14, 0.11, 0.09, 0.07, 0.2, 0.03, 0.001]);
        var to = setBars(before, w, ["", "", "", "", "", "", "", "new"], 1 / 0.4);
        later(function () {
          var after = norm([0.3, 0.14, 0.11, 0.09, 0.07, 0.16, 0.03, 0.11]);
          to = setBars(after, w, ["src", "", "", "", "", "src", "", "new"], 1 / 0.4);
          later(function () {
            var ty = topY(7, to[7]) - 8;
            el("path", { class: "ph-arrow", d: "M " + cx(0) + " " + (topY(0, to[0]) - 6) + " C " + cx(2) + " 96, " + cx(6) + " 96, " + cx(7) + " " + ty }, gTop);
            el("path", { class: "ph-arrow", d: "M " + cx(5) + " " + (topY(5, to[5]) - 6) + " Q " + cx(6) + " " + (ty - 40) + ", " + cx(7) + " " + ty }, gTop);
            text(gTop, cx(3) + 20, 92, "similar words share what they know", "ph-note strong", "middle");
            fadeIn(gTop);
          }, 700);
        }, 900);
      },

      "3_project": function () {
        prompt([[["The cat sat on the ", ""], ["___", "ph-blank"]]]);
        var to = setBars(powerLaw, WORDS, ["hl"]);
        later(function () {
          for (var k = 0; k < 26; k++) {
            var x = X0 + Math.random() * (X1 - X0), y = 120 + Math.random() * 170;
            el("line", { class: "ph-static", x1: x, x2: x + 6 + Math.random() * 14, y1: y, y2: y }, gTop);
          }
          text(gTop, X1, 112, "noise on the channel", "ph-note bad", "end");
          fadeIn(gTop);
          later(function () {
            setBars(norm([0.12, 0.08, 0.06, 0.05, 0.04, 0.04, 0.03, 0.58]), WORDS, ["", "", "", "", "", "", "", "bad"]);
            prompt([
              [["The cat sat on the ", ""], ["moon", "ph-bad"], [",", ""]],
              [["so the astronaut fed it before launch…", "ph-bad2"]],
            ]);
            clear(gTop);
            text(gTop, cx(0) - 20, 150, "one wrong word…", "ph-note bad");
            text(gTop, cx(0) - 20, 167, "…and the error keeps travelling", "ph-note bad");
            fadeIn(gTop);
          }, 1300);
        }, 600);
      },

      "procedural-memory": function () {
        showBars(false);
        prompt([[["An agent repeats a kind of task. What should it remember?", ""]]]);
        var g = gOver;
        var n = 0;
        text(g, 70, 96, "Diary of every attempt", "ph-note strong");
        text(g, 370, 96, "One editable how-to guide", "ph-note strong accent");
        var diary = el("g", {}, g), guide = el("g", {}, g);
        var guideLines = ["1. find the tool", "2. check the label", "3. use it on the target", "4. confirm the result"];
        guideLines.forEach(function (s, i) {
          el("rect", { class: "ph-card", x: 370, y: 112 + i * 34, width: 220, height: 26, rx: 6 }, guide);
          text(guide, 382, 130 + i * 34, s, "ph-line small");
        });
        var counter = text(g, 320, 290, "", "ph-note", "middle");
        function tick() {
          n++;
          if (n > 5) return;
          var y = 112 + (n - 1) * 28;
          var r = el("rect", { class: "ph-card diary", x: 70, y: y, width: 220, height: 24, rx: 6 }, diary);
          var tt = text(diary, 82, y + 16, "attempt " + n + ": full transcript…", "ph-line small");
          r.style.opacity = 0; tt.style.opacity = 0;
          requestAnimationFrame(function () { r.style.transition = tt.style.transition = "opacity .4s"; r.style.opacity = 1; tt.style.opacity = 1; });
          var line = guide.querySelectorAll("rect")[(n - 1) % 4];
          line.classList.add("edited");
          setTimeout(function () { line.classList.remove("edited"); }, 700);
          counter.textContent = "after " + n + " attempt" + (n > 1 ? "s" : "") + ": diary has " + n + " entr" + (n > 1 ? "ies" : "y") + ", guide still has 4 lines";
          later(tick, 900);
        }
        later(tick, 400);
      },

      "4_project": function () {
        clear(gPrompt);
        var ws = ["the", "cat", "sat", "on", "the", "mat"], ranks = ["1", "3", "2", "1", "1", "1"];
        ws.forEach(function (w, i) {
          text(gPrompt, 44 + i * 58, 34, w, i === 5 ? "ph-line ph-src" : "ph-line", "middle");
        });
        fadeIn(gPrompt);
        setBars(powerLaw, WORDS, ["hl"]);
        later(function () {
          ws.forEach(function (w, i) { text(gTop, 44 + i * 58, 62, ranks[i], "ph-rank", "middle"); });
          text(gTop, 390, 34, "← the text", "ph-note", "start");
          text(gTop, 390, 62, "← what gets stored: its rank", "ph-note strong accent", "start");
          text(gTop, cx(0) + 26, topY(0, 1) + 14, "“mat” is the model's #1 guess", "ph-note", "start");
          text(gTop, 24, 96, "Good guesses mean mostly small numbers, and small numbers compress well.", "ph-note");
          fadeIn(gTop);
        }, 600);
      },

      "5_project": function () {
        var g = ["rock", "metal", "pop", "blues", "jazz", "folk", "electro", "classical"];
        prompt([[["A music model is playing ", ""], ["rock", "ph-src"], ["…", ""]]]);
        setBars(norm([0.5, 0.18, 0.12, 0.07, 0.05, 0.04, 0.03, 0.01]), g, ["hl"]);
        later(function () {
          var knob = el("g", {}, gTop);
          el("line", { class: "ph-slider", x1: 360, x2: 600, y1: 82, y2: 82 }, knob);
          var dot = el("circle", { class: "ph-knob", cx: 360, cy: 82, r: 8 }, knob);
          text(knob, 360, 64, "steer", "ph-note", "middle");
          text(knob, 600, 64, "classical", "ph-note accent", "middle");
          fadeIn(gTop);
          later(function () {
            dot.style.transition = reduced ? "" : "transform 1.1s ease";
            dot.style.transform = "translateX(240px)";
            setBars(norm([0.08, 0.03, 0.06, 0.05, 0.1, 0.08, 0.04, 0.56]), g, ["", "", "", "", "", "", "", "hl"]);
            prompt([[["…nudged mid-song towards ", ""], ["classical", "ph-src"], [". No retraining.", "ph-dim"]]]);
          }, 700);
        }, 600);
      },

      "6_project": function () {
        showBars(false);
        prompt([[["Same instinct, different signal: radar sees only a few dots.", ""]]]);
        var pts = [[150, 236], [196, 214], [240, 196], [300, 186], [352, 188], [410, 200], [462, 214], [500, 236], [186, 256], [470, 256], [330, 230], [260, 240]];
        var g = gOver;
        pts.forEach(function (p, i) {
          var c = el("circle", { class: "ph-dot", cx: p[0], cy: p[1], r: 4.5 }, g);
          c.style.opacity = 0;
          later(function () { c.style.transition = "opacity .3s"; c.style.opacity = 1; }, 120 * i);
        });
        later(function () {
          var car = el("path", { class: "ph-car", d: "M120 262 L128 232 Q140 214 182 208 L236 176 Q262 160 300 160 L376 160 Q410 162 436 184 L470 206 Q512 212 524 232 L530 262 Z" }, g);
          var len = 900;
          car.style.strokeDasharray = len; car.style.strokeDashoffset = len;
          requestAnimationFrame(function () { car.style.transition = reduced ? "" : "stroke-dashoffset 1.6s ease, fill-opacity 1s ease 1.2s"; car.style.strokeDashoffset = 0; car.classList.add("filled"); });
          el("circle", { class: "ph-wheel", cx: 196, cy: 264, r: 20 }, g);
          el("circle", { class: "ph-wheel", cx: 458, cy: 264, r: 20 }, g);
          text(g, 320, 312, "…guess the full 3D shape", "ph-note strong", "middle");
          g.querySelectorAll(".ph-dot").forEach(function (d) { g.appendChild(d); });
        }, 1700);
      },
    };


    var scenesExtra = {
      "state-retrieval": function () {
        showBars(false);
        prompt([[["Read once, keep a compact memory of each document…", ""]]]);
        var g = gOver, docs = 5, xs = [];
        for (var i = 0; i < docs; i++) xs.push(70 + i * 112);
        xs.forEach(function (x, i) {
          var d = el("rect", { class: "ph-card", x: x - 34, y: 76, width: 68, height: 86, rx: 6 }, g);
          for (var k = 0; k < 5; k++) el("line", { class: "ph-docline", x1: x - 24, x2: x + 18 - (k % 2) * 14, y1: 92 + k * 13, y2: 92 + k * 13 }, g);
          var s = el("rect", { class: "ph-state", x: x - 16, y: 196, width: 32, height: 32, rx: 4 }, g);
          s.style.opacity = 0;
          later(function () { s.style.transition = "opacity .4s"; s.style.opacity = 1; }, 300 + 180 * i);
          el("path", { class: "ph-arrow faint", d: "M" + x + " 166 L" + x + " 192" }, g);
        });
        var note = text(g, 24, 252, "one fixed-size state per document", "ph-note");
        later(function () {
          note.style.opacity = 0;
          prompt([[["…then search the stored states with a question, without re-reading the text.", ""]]]);
          var q = el("g", {}, gTop);
          text(q, 320, 300, "question", "ph-note strong", "middle");
          xs.forEach(function (x, i) {
            el("path", { class: "ph-arrow" + (i === 2 ? "" : " faint"), d: "M320 286 Q " + (320 + (x - 320) * 0.5) + " 262, " + x + " 232" }, q);
          });
          g.querySelectorAll(".ph-state")[2].classList.add("is-hit");
          fadeIn(gTop);
        }, 1600);
      }
    };
    for (var key in scenesExtra) scenes[key] = scenesExtra[key];

    function play(key) {
      timers.forEach(clearTimeout); timers = [];
      clear(gTop); clear(gOver); showBars(true);
      (scenes[key] || function () {})();
    }
    return { play: play };
  }

  window.XPGuess = { mount: mount };

  // Wire up every [data-guess] figure: play when scrolled into view, replay on demand.
  function init() {
    var figs = document.querySelectorAll("[data-guess]");
    Array.prototype.forEach.call(figs, function (f) {
      var svg = f.querySelector("svg"), key = f.getAttribute("data-guess"), inst = null;
      function run() { if (!inst) inst = mount(svg); inst.play(key); }
      var btn = f.querySelector(".rp-replay");
      if (btn) btn.addEventListener("click", run);
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.35 });
        io.observe(f);
      } else run();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();