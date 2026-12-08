/* NSener — tek JS dosyası: dot-art + links.json + mailto formları. Bağımlılık yok. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1) Dot art ----------
     '#' = mor nokta, '+' = yeşil nokta, '.' = sönük LED (ızgara). */
  var MOTIFS = {
    ns: [
      "...............",
      "...............",
      ".#...#...####..",
      ".##..#..#......",
      ".##..#..#......",
      ".#.#.#...###...",
      ".#..##......#..",
      ".#..##......#..",
      ".#...#..####...",
      "..........+....",
      ".........+.....",
      "...............",
      ".+.+.+.+.+.+.+.",
      "...............",
      "..............."
    ],
    wifi: [
      "...............",
      "....#######....",
      "..##.......##..",
      ".#...........#.",
      "#....#####....#",
      "...##.....##...",
      "..#.........#..",
      "......###......",
      ".....#...#.....",
      "...............",
      ".......+.......",
      "......+++......",
      ".......+.......",
      "...............",
      "..............."
    ],
    chat: [
      "...............",
      "...............",
      ".#############.",
      "#.............#",
      "#.............#",
      "#..++..++..++.#",
      "#..++..++..++.#",
      "#.............#",
      "#.............#",
      ".#####.#######.",
      "......#........",
      ".....#.........",
      "....#..........",
      "...............",
      "..............."
    ],
    box: [
      "...............",
      "..#.........#..",
      "..#.........#..",
      "..#.........#..",
      "..#.........#..",
      "###############",
      "#.............#",
      "#.+.+.+.+...#.#",
      "#.............#",
      "###############",
      ".#...........#.",
      "...............",
      "......+.+......",
      ".....+...+.....",
      "..............."
    ],
    term: [
      "...............",
      "...............",
      "###############",
      "#.+.+.+.......#",
      "###############",
      "#.............#",
      "#.#...........#",
      "#..#..........#",
      "#...#.........#",
      "#..#..........#",
      "#.#....+++++..#",
      "#.............#",
      "###############",
      "...............",
      "..............."
    ],
    e404: [
      "...............",
      "...............",
      "...............",
      "#.#..###..#.#..",
      "#.#..#.#..#.#..",
      "###..#.#..###..",
      "..#..#.#....#..",
      "..#..###....#..",
      "...............",
      "...............",
      "..+.......+....",
      "...+++++++.....",
      "...............",
      "...............",
      "..............."
    ]
  };
  var COL = { "#": [167, 139, 250], "+": [52, 211, 153] };

  function DotArt(cv) {
    var rows = MOTIFS[cv.getAttribute("data-motif")] || MOTIFS.ns;
    var n = 0, i, j;
    for (i = 0; i < rows.length; i++) n = Math.max(n, rows[i].length);
    n = Math.max(n, rows.length);
    var dots = [];
    for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) {
      var ch = rows[j][i];
      dots.push({ gx: i, gy: j, on: ch !== ".", c: COL[ch] || null, x: 0, y: 0, sx: 0, sy: 0, d: 0 });
    }
    var ctx = cv.getContext("2d"), W = 0, cell = 0, t0 = 0, raf = 0, dur = 1500;

    function size() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(60, Math.min(r.width, r.height || r.width));
      cv.width = Math.round(W * dpr); cv.height = Math.round(W * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W / n;
    }
    function scatter() {
      var cx = W / 2, cy = W / 2;
      dots.forEach(function (p) {
        if (!p.on) return;
        var a = Math.random() * Math.PI * 2, rr = W * (0.15 + Math.random() * 0.45);
        p.sx = cx + Math.cos(a) * rr; p.sy = cy + Math.sin(a) * rr;
        p.d = Math.random() * 0.35;
      });
    }
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function draw(k) {
      ctx.clearRect(0, 0, W, W);
      var rr = cell * 0.36;
      for (var q = 0; q < dots.length; q++) {
        var p = dots[q], tx = (p.gx + 0.5) * cell, ty = (p.gy + 0.5) * cell;
        if (!p.on) {
          ctx.fillStyle = "rgba(120,128,150,.16)";
          ctx.beginPath(); ctx.arc(tx, ty, rr * 0.45, 0, 6.2832); ctx.fill();
          continue;
        }
        var e = k >= 1 ? 1 : ease(Math.max(0, Math.min(1, (k - p.d) / (1 - p.d))));
        var x = p.sx + (tx - p.sx) * e, y = p.sy + (ty - p.sy) * e;
        var c = p.c, al = 0.35 + 0.65 * e;
        ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + al + ")";
        ctx.beginPath(); ctx.arc(x, y, rr * (0.6 + 0.4 * e), 0, 6.2832); ctx.fill();
      }
    }
    function frame(ts) {
      if (!t0) t0 = ts;
      var k = (ts - t0) / dur;
      draw(Math.min(k, 1));
      if (k < 1) raf = requestAnimationFrame(frame); else raf = 0;
    }
    function play(re) {
      if (RM) { draw(1); return; }
      cancelAnimationFrame(raf); if (re) scatter(); t0 = 0; raf = requestAnimationFrame(frame);
    }
    size();
    if (RM) draw(1);                       // hareket azaltma: sabit, tamamlanmış görsel
    else {
      scatter(); draw(0);                  // dağınık başla, görünür olunca noktalar toplanır
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { io.disconnect(); play(false); }
        }, { threshold: 0.3 });
        io.observe(cv);
      } else play(false);
    }
    cv.addEventListener("click", function () { play(true); });
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt); rt = setTimeout(function () { size(); if (!raf) draw(1); }, 150);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("canvas.dotart"), function (cv) {
    if (cv.getContext) DotArt(cv);
  });

  /* ---------- 2) links.json ----------
     data-link="anahtar"  -> href doldurulur; değer boş/yer tutucuysa öğe gizlenir.
     data-text="anahtar"  -> metin doldurulur; boşsa mevcut (yedek) metin kalır.
     data-wa-text="..."   -> WhatsApp mesaj taslağı. */
  function valid(v) { return typeof v === "string" && v.trim() !== "" && v.indexOf("{") === -1; }
  function hrefFor(key, v, el) {
    v = v.trim();
    if (key === "telefon") {
      var digits = v.replace(/\D/g, "");
      if (digits.length < 10) return "";
      var t = el.getAttribute("data-wa-text");
      return "https://wa.me/" + digits + (t ? "?text=" + encodeURIComponent(t) : "");
    }
    if (key === "email") {
      var s = el.getAttribute("data-subject");
      return "mailto:" + v + (s ? "?subject=" + encodeURIComponent(s) : "");
    }
    return /^https?:\/\//i.test(v) ? v : "";
  }
  function apply(cfg) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-link]"), function (el) {
      var key = el.getAttribute("data-link"), h = valid(cfg[key]) ? hrefFor(key, cfg[key], el) : "";
      var box = el.closest("[data-link-box]") || el;
      if (h) { el.setAttribute("href", h); box.hidden = false; }
      else box.hidden = true;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-text]"), function (el) {
      var v = cfg[el.getAttribute("data-text")];
      if (valid(v)) el.textContent = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-show-if]"), function (el) {
      el.hidden = !valid(cfg[el.getAttribute("data-show-if")]);
    });
  }
  var base = document.documentElement.getAttribute("data-base") || "";
  if (document.querySelector("[data-link],[data-text],[data-show-if]") && window.fetch) {
    fetch(base + "assets/links.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(apply)
      .catch(function () { /* config yoksa: yer tutuculu öğeler zaten gizli kalır */ })
      .then(function () { document.documentElement.setAttribute("data-links", "ready"); });
  }

  /* ---------- 3) mailto formları (backend yok) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("form[data-mailto]"), function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (f.reportValidity && !f.reportValidity()) return;
      var lines = [];
      Array.prototype.forEach.call(f.elements, function (el) {
        if (!el.name || el.type === "submit") return;
        if (el.type === "checkbox") { lines.push(el.name + ": " + (el.checked ? "Evet" : "Hayır")); return; }
        if (el.value.trim()) lines.push(el.name + ": " + el.value.trim());
      });
      var url = "mailto:" + f.getAttribute("data-mailto") +
        "?subject=" + encodeURIComponent(f.getAttribute("data-subject") || "Başvuru") +
        "&body=" + encodeURIComponent(lines.join("\n"));
      window.location.href = url;
      var msg = f.querySelector(".sent");
      if (msg) msg.hidden = false;
    });
  });
})();
