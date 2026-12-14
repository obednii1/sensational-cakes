(function () {
  "use strict";

  /* ---------- data ---------- */
  var SHAPES = [
    { id: "round", label: "Round", base: 120 },
    { id: "square", label: "Square", base: 140 },
    { id: "rectangle", label: "Rectangle", base: 160 }
  ];
  var FILLINGS = {
    ganache:   { name: "Chocolate Ganache",     color: "#4a2a1a", img: "img/fill-ganache.jpg", long: "Dark chocolate melted into warm cream and a little butter, spread between moist chocolate sponge layers. Rich and silky, not too sweet.", desc: "Dark chocolate, cream and a little butter", price: 20 },
    lemon:     { name: "Lemon Curd",            color: "#f0cf45", img: "img/fill-lemon.jpg", long: "Tart, glossy lemon curd made with fresh juice and zest, layered with vanilla sponge. Bright and refreshing, and a good match for berries.", desc: "Tart, glossy curd with lemon zest",          price: 15 },
    raspberry: { name: "Raspberry Buttercream", color: "#d95b7c", img: "img/fill-raspberry.jpg", long: "Silky vanilla buttercream folded with raspberry and whole raspberries between the sponge layers. Fruity, light and softly sweet.", desc: "Silky buttercream folded with raspberry",    price: 25 },
    cheese:    { name: "Cream Cheese",          color: "#fbf0dc", img: "img/fill-cream-cheese.jpg", long: "Light, tangy cream cheese frosting with a hint of vanilla between golden sponge layers. Creamy and mellow, lovely with cinnamon or fruit.", desc: "Light and tangy, with a vanilla finish",     price: 20 },
    redvelvet: { name: "Red Velvet",            color: "#fbf0dc", img: "img/fill-red-velvet.jpg", long: "Soft, velvety red sponge with a hint of cocoa, layered with tangy cream cheese frosting. A classic for birthdays and celebrations.", desc: "Red sponge with cream cheese frosting", price: 25 }
  };
  var DECOR = [
    { id: "cream",     label: "Cream",     desc: "Piped pearls",  price: 10 },
    { id: "berries",   label: "Berries",   desc: "Fresh fruit", price: 30 },
    { id: "mastic",    label: "Mastic",    desc: "Sugar flowers",   price: 45 },
    { id: "chocolate", label: "Chocolate", desc: "Glossy drip", price: 20 }
  ];
  var REFS = [
    { id: "Berry drip", img: "img/ref-berry-drip.jpg",      cfg: { shape: "round",     tiers: 1, filling: "cheese",    decor: ["chocolate", "berries", "cream"] } },
    { id: "Blueberry crown", img: "img/ref-blueberry-crown.jpg", cfg: { shape: "round",     tiers: 1, filling: "lemon",     decor: ["berries", "cream"] } },
    { id: "Blossom tiers", img: "img/ref-blossom-tiers.jpg",   cfg: { shape: "round",     tiers: 2, filling: "raspberry", decor: ["mastic", "cream"] } },
    { id: "Dark ganache", img: "img/ref-dark-ganache.jpg",    cfg: { shape: "square",    tiers: 1, filling: "ganache",   decor: ["chocolate"] } },
    { id: "Garden slab", img: "img/ref-garden-slab.jpg",     cfg: { shape: "rectangle", tiers: 1, filling: "cheese",    decor: ["mastic", "berries"] } },
    { id: "Celebration", img: "img/ref-celebration.jpg",     cfg: { shape: "round",     tiers: 3, filling: "ganache",   decor: ["cream", "chocolate", "mastic"] } }
  ];
  var STEPS = ["Size", "Shape", "Tiers", "Filling", "Decor", "Request"];
  var SIZES = [
    { id: "small", label: "Small", mul: 0.8, note: "Compact, for a few guests" }, { id: "medium", label: "Medium", mul: 1, note: "A good everyday size" },
    { id: "large", label: "Large", mul: 1.3, note: "For bigger celebrations" }, { id: "xl", label: "Extra large", mul: 1.6, note: "For large parties" }
  ];
  var SIZE_DIMS = {
    round: ['6"', '8"', '10"', '12"'], square: ['6"', '8"', '10"', '12"'],
    rectangle: ['9 x 6"', '11 x 8"', '13 x 9"', '15 x 10"']
  };

  var S = {
    step: 0, maxStep: 0, seen: [], customFilling: "", specialTiers: 0, specialOrder: false, closed: true, done: false, confirming: false,
    shape: "round", size: "medium", customSize: "", tiersMode: "one", customTiers: 4,
    filling: "ganache", decor: ["cream"], refs: [], details: "", files: [],
    name: "", phone: "", date: "", notes: ""
  };

  /* ---------- helpers ---------- */
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tiersCount() {
    if (S.tiersMode === "one") return 1;
    if (S.tiersMode === "two") return 2;
    if (S.tiersMode === "three") return 3;
    return Math.max(1, Math.min(5, Math.round(Number(S.customTiers)) || 1));
  }
  function isSpecial() { return S.tiersMode === "custom" && S.specialTiers > 5 && S.specialOrder; }
  function isQuote() { return isSpecial() || S.size === "custom"; }
  function priceText() { return isQuote() ? "To be quoted" : money(price()); }
  function sizeMul() { var m = 1; SIZES.forEach(function (z) { if (z.id === S.size) m = z.mul; }); return m; }
  function sizeLabel() {
    if (S.size === "custom") return S.customSize.trim() ? "Own: " + S.customSize.trim() : "Own size (not described yet)";
    var i = -1; SIZES.forEach(function (z, k) { if (z.id === S.size) i = k; });
    return i < 0 ? "Medium" : SIZES[i].label + " (" + SIZE_DIMS[S.shape][i] + ")";
  }
  function cfg() { return { shape: S.shape, tiers: tiersCount(), filling: S.filling, decor: S.decor }; }
  function shapeInfo() { return SHAPES.filter(function (s) { return s.id === S.shape; })[0]; }
  function price() {
    var p = shapeInfo().base * tiersCount() * (tiersCount() > 1 ? 0.9 : 1) * sizeMul();
    p += FILLINGS[S.filling] ? FILLINGS[S.filling].price : (S.filling === "custom" ? 25 : 0);
    DECOR.forEach(function (d) { if (S.decor.indexOf(d.id) > -1) p += d.price; });
    return Math.round(p);
  }
  function money(n) { return "GH₵ " + n.toLocaleString("en-US"); }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function tiersLabel() { var n = tiersCount(); return n + (n === 1 ? " tier" : " tiers"); }
  function decorLabel() {
    if (!S.decor.length) return "None";
    return DECOR.filter(function (d) { return S.decor.indexOf(d.id) > -1; }).map(function (d) { return d.label; }).join(", ");
  }

  /* ---------- cake drawing (inline SVG) ---------- */
  function rimPoints(shape, cx, y, w, d, n) {
    var pts = [], k, a, t, e, f, V, p, q;
    if (shape === "round") {
      for (k = 0; k < n; k++) { a = 2 * Math.PI * k / n; pts.push([cx + (w / 2) * Math.cos(a), y + d * Math.sin(a)]); }
    } else {
      V = [[cx - w / 2, y], [cx, y + d], [cx + w / 2, y], [cx, y - d]];
      for (k = 0; k < n; k++) {
        t = k / n * 4; e = Math.floor(t); f = t - e; p = V[e]; q = V[(e + 1) % 4];
        pts.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
      }
    }
    pts.sort(function (a1, b1) { return a1[1] - b1[1]; });
    return pts;
  }
  function frontEdgeY(shape, y, d, dx, rx) {
    var r = Math.max(-1, Math.min(1, dx / rx));
    return shape === "round" ? y + d * Math.sqrt(1 - r * r) : y + d * (1 - Math.abs(r));
  }
  function flower(x, y, r) {
    var s = "", k, a;
    for (k = 0; k < 5; k++) {
      a = 2 * Math.PI * k / 5 - Math.PI / 2;
      s += '<circle cx="' + (x + Math.cos(a) * r * 0.95).toFixed(1) + '" cy="' + (y + Math.sin(a) * r * 0.95).toFixed(1) + '" r="' + (r * 0.7).toFixed(1) + '" fill="#f4a3b8" stroke="#e07f99" stroke-width=".6"/>';
    }
    return s + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r * 0.45).toFixed(1) + '" fill="#ffe08a"/>';
  }

  function extraDefs(id) {
    return '<radialGradient id="' + id + 'r" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8f86"/><stop offset=".55" stop-color="#d5263e"/><stop offset="1" stop-color="#86101f"/></radialGradient>' +
      '<radialGradient id="' + id + 'b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8196e0"/><stop offset=".55" stop-color="#2c3f8f"/><stop offset="1" stop-color="#141c4d"/></radialGradient>' +
      '<linearGradient id="' + id + 'c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b150b"/><stop offset=".45" stop-color="#6e3d26"/><stop offset="1" stop-color="#2b150b"/></linearGradient>' +
      '<radialGradient id="' + id + 'w" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#efd8b8"/></radialGradient>' +
      '<radialGradient id="' + id + 't" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f0d6b2"/></radialGradient>' +
      '<radialGradient id="' + id + 'tc" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#8a5236"/><stop offset="1" stop-color="#34190d"/></radialGradient>' +
      '<filter id="' + id + 'bl" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="' + id + 'tx"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .3  0 0 0 0 .12  0 0 0 .55 0" result="c"/><feComposite in="c" in2="SourceGraphic" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>';
  }

  function cakeSVG(c, id) {
    var has = function (k) { return c.decor.indexOf(k) > -1; };
    var round = c.shape === "round";
    var W = c.shape === "rectangle" ? 210 : c.shape === "square" ? 132 : 150;
    var D = round ? W * 0.17 : c.shape === "square" ? 30 : 22;
    var h = c.tiers <= 2 ? 50 : c.tiers === 3 ? 44 : 34;
    var B = 266, cx = 160, fillC = (FILLINGS[c.filling] || { color: "#e9b574" }).color;
    var topC = has("chocolate") ? "url(#" + id + "tc)" : "url(#" + id + "t)";
    var s = '<svg viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Preview of your cake: ' + esc(c.shape) + ', ' + c.tiers + ' tier' + (c.tiers > 1 ? "s" : "") + '">';
    s += '<defs><linearGradient id="' + id + 'g" x1="0" x2="1"><stop offset="0" stop-color="#d49660"/><stop offset=".3" stop-color="#f4c99e"/><stop offset=".7" stop-color="#eebb8c"/><stop offset="1" stop-color="#c78850"/></linearGradient>' +
         '<linearGradient id="' + id + 'p" x1="0" x2="1"><stop offset="0" stop-color="#c8902f"/><stop offset=".5" stop-color="#f1cf72"/><stop offset="1" stop-color="#c08a2e"/></linearGradient>' + extraDefs(id) + '</defs>';
    s += '<ellipse cx="' + cx + '" cy="' + (B - D + 12) + '" rx="' + (W / 2 + 28) + '" ry="' + (D + 12) + '" fill="#2a160c" opacity=".5" filter="url(#' + id + 'bl)"/>';
    s += '<ellipse cx="' + cx + '" cy="' + (B - D + 7) + '" rx="' + (W / 2 + 28) + '" ry="' + (D + 12) + '" fill="url(#' + id + 'p)"/>';
    var i, w, d, y, xl, xr, sy, sh, topY = 0, topW = 0, topD = 0;
    for (i = 0; i < c.tiers; i++) {
      w = W * (1 - 0.18 * i); d = D * w / W;
      y = B - D - h - i * h + (D - d) * 0; // tier-0 base line, then step up
      y = (B - D * 1) - h - i * h;
      xl = cx - w / 2; xr = cx + w / 2; sy = y + h * 0.4; sh = h * 0.14;
      if (round) {
        s += '<path d="M' + xl + ' ' + y + ' L' + xl + ' ' + (y + h) + ' A' + (w / 2) + ' ' + d + ' 0 0 0 ' + xr + ' ' + (y + h) + ' L' + xr + ' ' + y + ' Z" fill="url(#' + id + 'g)" filter="url(#' + id + 'tx)"/>';
        s += '<path d="M' + xl + ' ' + sy + ' A' + (w / 2) + ' ' + d + ' 0 0 0 ' + xr + ' ' + sy + ' L' + xr + ' ' + (sy + sh) + ' A' + (w / 2) + ' ' + d + ' 0 0 1 ' + xl + ' ' + (sy + sh) + ' Z" fill="' + fillC + '" opacity=".92"/>';
        s += '<ellipse cx="' + cx + '" cy="' + y + '" rx="' + (w / 2) + '" ry="' + d + '" fill="' + topC + '" stroke="#e2c4a2" stroke-width=".8"/>';
      } else {
        s += '<polygon points="' + xl + ',' + y + ' ' + cx + ',' + (y + d) + ' ' + cx + ',' + (y + d + h) + ' ' + xl + ',' + (y + h) + '" fill="#efc196" filter="url(#' + id + 'tx)"/>';
        s += '<polygon points="' + cx + ',' + (y + d) + ' ' + xr + ',' + y + ' ' + xr + ',' + (y + h) + ' ' + cx + ',' + (y + d + h) + '" fill="#d49c69" filter="url(#' + id + 'tx)"/>';
        s += '<polygon points="' + xl + ',' + sy + ' ' + cx + ',' + (sy + d) + ' ' + cx + ',' + (sy + d + sh) + ' ' + xl + ',' + (sy + sh) + '" fill="' + fillC + '" opacity=".92"/>';
        s += '<polygon points="' + cx + ',' + (sy + d) + ' ' + xr + ',' + sy + ' ' + xr + ',' + (sy + sh) + ' ' + cx + ',' + (sy + d + sh) + '" fill="' + fillC + '" opacity=".78"/>';
        s += '<polygon points="' + xl + ',' + y + ' ' + cx + ',' + (y - d) + ' ' + xr + ',' + y + ' ' + cx + ',' + (y + d) + '" fill="' + topC + '" stroke="#e2c4a2" stroke-width=".8"/>';
      }
      if (has("cream")) {
        var pts = rimPoints(c.shape, cx, y, w, d, Math.max(10, Math.round((round ? Math.PI * (w / 2 + d) : 2 * Math.sqrt(w * w / 4 + d * d) * 2) / 9)));
        pts.forEach(function (p) { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.3" fill="url(#' + id + 'w)" stroke="#e5c8a6" stroke-width=".5"/>'; });
      }
      if (has("chocolate") && i === c.tiers - 1) {
        var fr = [-0.82, -0.52, -0.22, 0.12, 0.44, 0.76], ln = [16, 27, 12, 31, 18, 25], k;
        for (k = 0; k < fr.length; k++) {
          var dx = fr[k] * w / 2, ey = frontEdgeY(c.shape, y, d, dx, w / 2), L = ln[k] * h / 46;
          s += '<rect x="' + (cx + dx - 4).toFixed(1) + '" y="' + (ey - 3).toFixed(1) + '" width="8" height="' + (L + 3).toFixed(1) + '" rx="4" fill="url(#' + id + 'c)"/><rect x="' + (cx + dx - 1.5).toFixed(1) + '" y="' + (ey + 1).toFixed(1) + '" width="2" height="' + (L * 0.7).toFixed(1) + '" rx="1" fill="#fff" opacity=".22"/>';
        }
      }
      if (has("mastic")) {
        var fx = w < 70 ? [0] : [-0.3, 0.3], fr2 = Math.max(4.5, h * 0.11);
        fx.forEach(function (f) {
          var dx2 = f * w / 2;
          s += flower(cx + dx2, frontEdgeY(c.shape, y, d, dx2, w / 2) + h * 0.74, fr2);
        });
      }
      topY = y; topW = w; topD = d;
    }
    var rx = topW / 2;
    if (has("cream")) {
      [[-0.32, 0.12], [0.3, 0.18], [0.0, -0.28]].forEach(function (p) {
        var px = cx + p[0] * rx, py = topY + p[1] * topD;
        s += '<ellipse cx="' + px.toFixed(1) + '" cy="' + (py + 1).toFixed(1) + '" rx="7" ry="4.5" fill="#fffaf0" stroke="#e5c8a6" stroke-width=".6"/><ellipse cx="' + px.toFixed(1) + '" cy="' + (py - 3).toFixed(1) + '" rx="4.5" ry="3.2" fill="#fffaf0" stroke="#e5c8a6" stroke-width=".6"/>';
      });
    }
    if (has("berries")) {
      var br = Math.min(7.5, 3 + topW * 0.05);
      [[-0.5, 0.0, "#d5263e"], [-0.18, -0.4, "#2c3f8f"], [0.22, -0.12, "#d5263e"], [0.52, 0.08, "#2c3f8f"], [0.02, 0.4, "#d5263e"], [-0.34, 0.42, "#2c3f8f"]].forEach(function (p) {
        var bx = cx + p[0] * rx * 0.85, by = topY + p[1] * topD * 0.75 - 2;
        s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="' + br.toFixed(1) + '" fill="url(#' + id + (p[2] === "#d5263e" ? "r" : "b") + ')"/><circle cx="' + (bx - br * 0.3).toFixed(1) + '" cy="' + (by - br * 0.35).toFixed(1) + '" r="' + (br * 0.22).toFixed(1) + '" fill="#fff" opacity=".7"/>';
      });
    }
    return s + "</svg>";
  }

  function sliceSVG(fillingId, c, id) {
    var f = FILLINGS[fillingId].color;
    var top = c.decor.indexOf("chocolate") > -1 ? "#4b2a1b" : "#f7dcb0";
    var sp = "#f0c58b", sp2 = "#d9a96e";
    var x0 = 100, x1 = 206, dx = 36, dy = -18, y0 = 128;
    var layers = [["s", 24], ["f", 10], ["s", 24], ["f", 10], ["s", 24]];
    var s = '<svg viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cake slice with ' + esc(FILLINGS[fillingId].name) + ' filling">';
    s += '<ellipse cx="165" cy="232" rx="128" ry="36" fill="#7a3f1f" opacity=".5"/><ellipse cx="165" cy="226" rx="128" ry="36" fill="#b8693a"/><ellipse cx="165" cy="224" rx="98" ry="25" fill="#cf8452"/>';
    s += '<ellipse cx="165" cy="224" rx="92" ry="20" fill="#000" opacity=".12"/>';
    var y = y0;
    layers.forEach(function (l) {
      var col = l[0] === "s" ? sp : f, col2 = l[0] === "s" ? sp2 : f, hh = l[1];
      s += '<rect x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="' + hh + '" fill="' + col + '"/>';
      s += '<polygon points="' + x1 + ',' + y + ' ' + (x1 + dx) + ',' + (y + dy) + ' ' + (x1 + dx) + ',' + (y + dy + hh) + ' ' + x1 + ',' + (y + hh) + '" fill="' + col2 + '" ' + (l[0] === "f" ? 'opacity=".8"' : "") + '/>';
      y += hh;
    });
    s += '<polygon points="' + x0 + ',' + y0 + ' ' + x1 + ',' + y0 + ' ' + (x1 + dx) + ',' + (y0 + dy) + ' ' + (x0 + dx) + ',' + (y0 + dy) + '" fill="' + top + '" stroke="#e2c4a2" stroke-width=".8"/>';
    return s + "</svg>";
  }

  /* ---------- step views ---------- */
  function optRadio(name, value, checked, inner, extra) {
    return '<label class="opt"><input type="radio" name="' + name + '" value="' + value + '"' + (checked ? " checked" : "") + '><span class="dot"></span>' + inner + (extra || "") + "</label>";
  }
  var PLAIN_PHOTOS = {
    "square-1": "img/shape-square.jpg", "square-2": "img/square-2.jpg", "square-3": "img/square-3.jpg",
    "rectangle-1": "img/shape-rectangle.jpg", "rectangle-2": "img/rectangle-2.jpg", "rectangle-3": "img/rectangle-3.jpg",
    "round-1": "img/shape-round.jpg", "round-2": "img/tiers-two.jpg", "round-3": "img/round-3.jpg",
    "square-4": "img/square-4.jpg", "square-5": "img/square-5.jpg",
    "rectangle-4": "img/rectangle-4.jpg", "rectangle-5": "img/rectangle-5.jpg",
    "round-4": "img/round-4.jpg", "round-5": "img/round-5.jpg"
  };
  function previewClass(ph) { return "preview" + (ph ? " photo" : "") + (ph && S.step === 0 ? " wide" : ""); }
  function previewPhoto() {
    if (S.step === 0) return '<img src="img/size-guide.jpg" alt="Plain white cakes in small, medium and large round, square and rectangle sizes"><span class="chip">Sizes are approximate</span>';
    if (S.step === 3) {
      var f = FILLINGS[S.filling];
      if (f) return '<img src="' + f.img + '" alt="Cake slice with ' + esc(f.name) + '">';
      var src0 = PLAIN_PHOTOS[S.shape + "-" + tiersCount()];
      if (src0) return '<img src="' + src0 + '" alt="Cake with no set filling"><span class="chip">' + (S.filling === "custom" ? "Your own filling" : "No filling") + "</span>";
      return "";
    }
    if (S.step <= 2) {
      var src = PLAIN_PHOTOS[S.shape + "-" + tiersCount()];
      if (src) return '<img src="' + src + '" alt="Plain buttercream cake, ' + esc(S.shape) + ', ' + tiersLabel() + '"><span class="chip">Plain buttercream example</span>';
    }
    return "";
  }
  function previewBlock() {
    var ph = previewPhoto();
    return '<div class="side"><div class="cake-card"><div class="' + previewClass(ph) + '" id="preview">' + (ph || cakeSVG(cfg(), "p")) + "</div>" +
      '<h3 class="live-title">Your cake so far</h3><dl class="live-rows" id="liveRows">' + liveRows() + "</dl></div></div>";
  }
  function liveRows() {
    var rows = [["Size", sizeLabel()], ["Shape", shapeInfo().label], ["Tiers", isSpecial() ? "Special order: " + S.specialTiers + " tiers" : String(tiersCount())], ["Filling", fillingLabel()]];
    return rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
  }

  function viewShape() {
    var si = -1; SIZES.forEach(function (z, k) { if (z.id === S.size) si = k; });
    var opts = SHAPES.map(function (s) {
      var sub = si > -1 ? "<small>" + SIZES[si].label + ": about " + SIZE_DIMS[s.id][si] + "</small>" : "";
      return optRadio("shape", s.id, S.shape === s.id, '<span class="opt-text"><span>' + s.label + "</span>" + sub + "</span>");
    }).join("");
    return '<div class="layout"><div><h3 class="col-title">Choose your shape</h3><p class="step-sub">Pick the shape. The size you chose is shown for each one.</p><div class="opts">' + opts + "</div></div>" + previewBlock() + "</div>";
  }
  function specialLabelText() { return "Special order: I want " + S.specialTiers + " tiers"; }
  function viewTiers() {
    var modes = [["one", "1"], ["two", "2"], ["three", "3"]];
    var opts = modes.map(function (m) { return optRadio("tiers", m[0], S.tiersMode === m[0], '<span class="opt-center">' + m[1] + "</span>"); }).join("");
    opts += optRadio("tiers", "custom", S.tiersMode === "custom", '<span class="opt-center">Other</span>');
    var row = '<div class="custom-row" id="customRow"' + (S.tiersMode === "custom" ? "" : " hidden") + '><label for="customTiers">Type your number</label>' +
      '<input class="num" id="customTiers" type="number" min="1" max="5" value="' + S.customTiers + '" aria-label="Number of tiers, 1 to 5"></div>';
    return '<div class="layout"><div><h3 class="col-title">How many tiers?</h3><p class="step-sub">Pick up to 5. Need more? Choose Other.</p><div class="opts chips">' + opts + "</div>" + row +
      '<p class="tier-note' + (S.specialTiers > 5 ? " warn" : "") + '" id="tierNote" role="status">' + (S.specialTiers > 5 ? TIER_WARN : TIER_OK) + '</p>' +
      '<label class="special-opt" id="specialOpt"' + (S.specialTiers > 5 ? "" : " hidden") + '><input type="checkbox" id="specialOrder"' + (S.specialOrder ? " checked" : "") + '><span id="specialLabel">' + specialLabelText() + '</span></label></div>' + previewBlock() + "</div>";
  }
  function viewSize() {
    var opts = SIZES.map(function (z, i) {
      return optRadio("size", z.id, S.size === z.id, '<span class="opt-text"><span>' + z.label + ' <em class="inch">' + SIZE_DIMS.round[i] + '</em></span><small>' + z.note + '</small></span>');
    }).join("");
    opts += optRadio("size", "custom", S.size === "custom", '<span class="opt-text"><span>Other size</span><small>Tell us what you need</small></span>');
    var row = '<div class="custom-row" id="sizeRow"' + (S.size === "custom" ? "" : " hidden") + '><input class="txt" id="customSize" placeholder="e.g. 12 inch, for 40 guests" aria-label="Describe the size you need" value="' + esc(S.customSize) + '"></div>';
    return '<div class="layout"><div><h3 class="col-title">Choose your size</h3><p class="step-sub">Start with the size. Next you pick the shape, and the price updates as you go.</p><div class="opts two">' + opts + "</div>" + row + '<p class="tier-note">Sizes apply to the bottom tier and are approximate. Not sure? Pick Other and tell us how many guests. We confirm the final size and price with you.</p></div>' + previewBlock() + "</div>";
  }
  function fillingLabel() {
    if (S.filling === "custom") return S.customFilling.trim() ? "Own: " + S.customFilling.trim() : "Own filling (not described yet)";
    return FILLINGS[S.filling] ? FILLINGS[S.filling].name : "No filling";
  }
  function viewFilling2() {
    var opts = Object.keys(FILLINGS).map(function (k) {
      var f = FILLINGS[k];
      return '<label class="opt opt-card"><input type="checkbox" name="filling" value="' + k + '"' + (S.filling === k ? " checked" : "") + '><span class="dot"></span><img src="' + f.img + '" alt=""><span class="opt-text"><span>' + f.name +
        '</span><button type="button" class="desc-link" data-action="desc" aria-expanded="false">Review description</button><small class="desc-body" hidden>' + f.long + "</small></span></label>";
    }).join("");
    opts += '<label class="opt opt-card opt-custom"><input type="checkbox" name="filling" value="custom"' + (S.filling === "custom" ? " checked" : "") + '><span class="dot"></span><span class="opt-text"><span>My own filling</span><small>Describe what you have in mind</small>' +
      '<textarea id="customFilling" rows="2" placeholder="e.g. Passion fruit curd with coconut cream" aria-label="Describe your own filling"' + (S.filling === "custom" ? "" : " hidden") + ">" + esc(S.customFilling) + "</textarea></span></label>";
    return '<div class="layout"><div><h3 class="col-title">Choose your filling</h3><p class="step-sub">Tap a card to select it. Tap again to remove it.</p><div class="opts cards">' + opts + '</div></div>' + previewBlock() + "</div>";
  }
  function viewDecor() {
    var opts = DECOR.map(function (d) {
      return '<label class="opt"><input type="checkbox" name="decor" value="' + d.id + '"' + (S.decor.indexOf(d.id) > -1 ? " checked" : "") + '><span class="dot"></span><span class="opt-text"><span>' + d.label + "</span><small>" + d.desc + "</small></span></label>";
    }).join("");
    var refs = REFS.map(function (r, i) {
      return '<button type="button" class="ref" data-action="ref" data-ref="' + esc(r.id) + '" aria-pressed="' + (S.refs.indexOf(r.id) > -1) + '"><span class="tick"></span>' + '<img src="' + r.img + '" alt="" loading="lazy">' + "<span>" + r.id + "</span></button>";
    }).join("");
    var files = S.files.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
    return '<div class="decor-grid">' +
      '<div><h3 class="col-title">1. Choose Decor</h3><div class="opts">' + opts + "</div></div>" +
      '<div><h3 class="col-title">2. Select References</h3><div class="refs" role="group" aria-label="Reference cakes">' + refs + "</div></div>" +
      '<div><h3 class="col-title"><label for="details">3. Provide Decor Details</label></h3><textarea id="details" placeholder="Describe your cake vision: colours, message, theme">' + esc(S.details) + "</textarea></div>" +
      '<div><h3 class="col-title">4. Upload Your Draft or References</h3><label class="attach"><input type="file" id="files" multiple accept="image/*,.pdf"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.1l-9.2 9.2a6 6 0 01-8.5-8.5l9.2-9.2a4 4 0 015.7 5.7l-9.2 9.2a2 2 0 01-2.8-2.8l8.5-8.5"/></svg>Attach</label><ul class="files" id="fileList">' + files + "</ul></div>" +
      "</div>";
  }
  function summaryRows() {
    return [
      ["Size", sizeLabel()],
      ["Shape", shapeInfo().label],
      ["Tiers", isSpecial() ? "Special order: " + S.specialTiers + " tiers" : String(tiersCount())],
      ["Filling", fillingLabel()],
      ["Decor", decorLabel()],
      ["References", S.refs.length ? S.refs.join(", ") : "None picked"],
      ["Attachments", S.files.length ? S.files.length + " file" + (S.files.length > 1 ? "s" : "") : "None"]
    ];
  }
  function viewRequest() {
    var rows = summaryRows().map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
    return '<div class="layout req"><div><h3 class="col-title">Your details</h3><div class="form">' +
      '<div class="field"><label for="name">Full name</label><input id="name" autocomplete="name" placeholder="e.g. Ama Mensah" value="' + esc(S.name) + '"><div class="err" id="err-name" role="alert"></div></div>' +
      '<div class="field"><label for="phone">Phone or WhatsApp</label><input id="phone" type="tel" autocomplete="tel" placeholder="e.g. 024 000 0000" value="' + esc(S.phone) + '"><div class="err" id="err-phone" role="alert"></div></div>' +
      '<div class="field"><label for="date">Pickup date</label><input id="date" type="date" min="' + todayStr() + '" value="' + esc(S.date) + '"></div>' +
      '<div class="field"><label for="notes">Anything else?</label><input id="notes" placeholder="Allergies, message on the cake, delivery" value="' + esc(S.notes) + '"></div>' +
      '</div></div><div class="summary">' + requestPhotos() + "<dl>" + rows + "</dl></div></div>";
  }

  function requestText() {
    var lines = ["Sensational Cakes order request", ""];
    summaryRows().forEach(function (r) { lines.push(r[0] + ": " + r[1]); });
    if (S.details.trim()) lines.push("Decor details: " + S.details.trim());
    lines.push("Estimated price: " + priceText() + " (final price confirmed by Sensational Cakes)", "");
    lines.push("Name: " + S.name.trim(), "Phone: " + S.phone.trim());
    if (S.date) lines.push("Pickup date: " + S.date);
    if (S.notes.trim()) lines.push("Notes: " + S.notes.trim());
    return lines.join("\n");
  }
  function viewConfirm() {
    var rows = summaryRows().concat([["Name", S.name.trim()], ["Phone", S.phone.trim()], ["Pickup date", S.date || "Not chosen"]]);
    if (S.notes.trim()) rows.push(["Notes", S.notes.trim()]);
    rows.push(["Estimated price", priceText()]);
    var dl = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
    return '<div class="layout req"><div><h3 class="col-title">Confirm your order</h3><p class="step-sub">Check everything below. If something is wrong, choose Edit order. The final price is confirmed by Sensational Cakes.</p></div>' +
      '<div class="summary">' + requestPhotos() + "<dl>" + dl + "</dl></div></div>";
  }
  function viewDone() {
    return '<div class="done"><h3 class="col-title">Order confirmed</h3>' +
      "<p>This demo has no server, so nothing has been sent yet. Copy the request and send it to Sensational Cakes by WhatsApp, SMS or email.</p>" +
      '<pre id="reqText"></pre><div class="toast" id="toast" role="status"></div>' +
      '<div class="btns" style="margin-left:0"><button type="button" class="btn ghost" data-action="restart">Start over</button><button type="button" class="btn primary" data-action="copy">Copy request</button></div></div>';
  }

  /* ---------- render ---------- */
  var app = document.getElementById("app");

  var TIER_OK = "Up to 5 tiers can be ordered here.";
  var TIER_WARN = "Only 5 tiers can be ordered here. If you want more, tick the box below to make it a special order.";
  function showTierNote() {
    var el = document.getElementById("tierNote");
    if (!el) return;
    var sp = S.specialTiers > 5;
    el.className = "tier-note" + (sp ? " warn" : "");
    el.textContent = sp ? TIER_WARN : TIER_OK;
    var so = document.getElementById("specialOpt");
    if (so) { so.hidden = !sp; document.getElementById("specialLabel").textContent = specialLabelText(); document.getElementById("specialOrder").checked = S.specialOrder; }
  }
  function viewHome() {
    var steps = STEPS.map(function (n, i) { return '<li><b>0' + (i + 1) + "</b>" + n + "</li>"; }).join('<li class="rule" aria-hidden="true"></li>');
    return '<div class="topbar"><div class="brand">Sensational Cakes</div></div>' +
      '<section class="home" aria-labelledby="homeTitle"><div class="home-copy">' +
      '<p class="eyebrow">Custom cakes, baked to order</p><h1 id="homeTitle">Design a cake that feels like <em>your</em> day.</h1>' +
      '<p class="lead">Pick the shape, tiers, size and filling, add the decor you love, and send your request. We do the rest.</p>' +
      '<div class="home-actions"><button type="button" class="btn primary big" data-action="open">Order Cake <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
      '<p class="home-note">Takes about two minutes. No account needed.</p></div>' +
      '<div class="home-visual"><div class="arch"><img src="img/ref-celebration.jpg" alt="Three-tier cake with chocolate drip, berries and sugar flowers"></div>' +
      '<div class="orb"><img src="img/ref-berry-drip.jpg" alt="Chocolate drip cake with strawberries and blueberries"></div>' +
      '<div class="float-chip"><img src="img/fill-red-velvet.jpg" alt=""><span>Filling<strong>Red Velvet</strong></span></div></div></section>' +
      '<ol class="steps-strip" aria-label="The steps">' + steps + "</ol>";
  }
  function bestReference() {
    var t = tiersCount(), found = null;
    REFS.forEach(function (r) {
      var c = r.cfg;
      if (c.shape === S.shape && c.tiers === t && c.decor.length === S.decor.length && c.decor.every(function (d) { return S.decor.indexOf(d) > -1; })) found = r;
    });
    return found;
  }
  function requestPhotos() {
    var sp = isSpecial(), ref = sp ? null : bestReference(), plain = PLAIN_PHOTOS[S.shape + "-" + (sp ? 1 : tiersCount())], main;
    if (sp) main = '<img class="sum-main" src="' + plain + '" alt="' + esc(S.shape) + ' cake, shown as a single tier"><span class="chip special-tag">Special order · ' + S.specialTiers + " tiers</span>";
    else if (ref) main = '<img class="sum-main" src="' + ref.img + '" alt="' + esc(ref.id) + ' cake"><span class="chip">Close to our ' + esc(ref.id) + "</span>";
    else if (plain) main = '<img class="sum-main" src="' + plain + '" alt="Plain buttercream ' + esc(S.shape) + " cake, " + tiersLabel() + '"><span class="chip">Plain base. Decor is added when we bake.</span>';
    else main = cakeSVG(cfg(), "s");
    var thumbs = "", f = FILLINGS[S.filling];
    if (f) thumbs += '<figure><img src="' + f.img + '" alt=""><figcaption>' + esc(f.name) + "</figcaption></figure>";
    S.refs.slice(0, 2).forEach(function (id) {
      REFS.forEach(function (r) { if (r.id === id) thumbs += '<figure><img src="' + r.img + '" alt=""><figcaption>' + esc(r.id) + "</figcaption></figure>"; });
    });
    return '<div class="sum-photos"><div class="sum-hero">' + main + "</div>" + (thumbs ? '<div class="thumbs">' + thumbs + "</div>" : "") + "</div>";
  }

  function render(focusHeading) {
    document.querySelector(".stage").classList.toggle("is-home", S.closed);
    if (S.closed) { app.innerHTML = viewHome(); return; }
    var body;
    if (S.done) body = viewDone();
    else if (S.confirming) body = viewConfirm();
    else body = [viewSize, viewShape, viewTiers, viewFilling2, viewDecor, viewRequest][S.step]();

    var tabs = STEPS.map(function (n, i) {
      var isCur = !S.done && !S.confirming && i === S.step, isDone = S.done || S.confirming || (!!S.seen[i] && i !== S.step);
      return '<button type="button" class="tab' + (isDone ? " is-done" : "") + '" data-action="tab" data-i="' + i + '" aria-label="Step ' + (i + 1) + ": " + n + '"' + (isCur ? ' aria-current="step"' : "") + '><span class="node">' +
        (isDone ? '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3.5"/></svg>' : (i + 1)) + '</span><span class="tlabel">' + n + "</span></button>";
    }).join("");

    var foot = "";
    if (S.confirming && !S.done) {
      foot = '<div class="foot"><div class="estimate">Estimated price<strong id="price">' + priceText() + '</strong></div><div class="btns">' +
        '<button type="button" class="btn ghost" data-action="edit">Edit order</button>' +
        '<button type="button" class="btn primary" data-action="confirm">Confirm order</button></div></div>';
    } else if (!S.done) {
      foot = '<div class="foot"><div class="estimate">Estimated price<strong id="price">' + priceText() + '</strong></div><div class="btns">' +
        (S.step > 0 ? '<button type="button" class="btn ghost" data-action="back">Back</button>' : "") +
        '<button type="button" class="btn primary" data-action="next">' + (S.step === STEPS.length - 1 ? "Review order" : "Next step") + "</button></div></div>";
    }
    var count = S.done ? "Done" : S.confirming ? "Confirm" : "Step " + (S.step + 1) + " of " + STEPS.length;
    app.innerHTML = '<div class="topbar"><div class="brand">Sensational Cakes</div><div class="top-right"><span class="step-count">' + count + '</span>' +
      '<button type="button" class="icon-btn" data-action="close" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>' +
      '<section class="flow" aria-labelledby="mTitle"><h2 id="mTitle" class="sr" tabindex="-1">Order Cake</h2>' +
      '<nav class="stepper" aria-label="Order steps">' + tabs + '</nav><div class="step" id="body">' + body + "</div>" + foot + "</section>";
    if (S.done) document.getElementById("reqText").textContent = requestText();
    if (focusHeading) document.getElementById("mTitle").focus({ preventScroll: true });
  }

  function updatePreview() {
    var el = document.getElementById("preview");
    if (el) {
      if (el.classList.contains("preview")) { var ph = previewPhoto(); el.className = previewClass(ph); el.innerHTML = ph || cakeSVG(cfg(), "p"); }
      else if (S.step === 3) el.innerHTML = sliceSVG(S.filling, cfg(), "p");
      else el.innerHTML = cakeSVG(cfg(), S.step === 5 ? "s" : "p");
    }
    var lr = document.getElementById("liveRows");
    if (lr) lr.innerHTML = liveRows();
    var pr = document.getElementById("price");
    if (pr) pr.textContent = priceText();
  }

  function go(n) { S.seen[S.step] = true; S.step = n; S.maxStep = Math.max(S.maxStep, n); render(true); }

  /* ---------- events ---------- */
  app.addEventListener("click", function (e) {
    var t = e.target.closest("[data-action]");
    if (!t) return;
    var a = t.getAttribute("data-action");
    if (a === "next") {
      if (S.step === STEPS.length - 1) { finish(); return; }
      go(S.step + 1);
    } else if (a === "back") go(S.step - 1);
    else if (a === "edit") { S.confirming = false; render(true); }
    else if (a === "confirm") { S.confirming = false; S.done = true; render(true); }
    else if (a === "tab") { S.done = false; S.confirming = false; go(Number(t.getAttribute("data-i"))); }
    else if (a === "close") { S.closed = true; render(); }
    else if (a === "open") { S.closed = false; render(true); }
    else if (a === "restart") { S.done = false; S.confirming = false; S.step = 0; S.maxStep = 0; S.seen = []; S.name = S.phone = S.date = S.notes = ""; render(true); }
    else if (a === "ref") {
      var id = t.getAttribute("data-ref"), idx = S.refs.indexOf(id);
      if (idx > -1) S.refs.splice(idx, 1); else S.refs.push(id);
      t.setAttribute("aria-pressed", String(idx === -1));
    } else if (a === "desc") {
      var body2 = t.nextElementSibling, opening = body2.hidden;
      body2.hidden = !opening; t.setAttribute("aria-expanded", String(opening)); t.textContent = opening ? "Hide description" : "Review description";
    } else if (a === "copy") copyRequest();
  });

  app.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "shape") S.shape = t.value;
    else if (t.name === "size") {
      S.size = t.value;
      var sr = document.getElementById("sizeRow");
      if (sr) { sr.hidden = t.value !== "custom"; if (t.value === "custom") document.getElementById("customSize").focus(); }
    }
    else if (t.name === "tiers") {
      S.tiersMode = t.value; S.specialTiers = 0; S.specialOrder = false; showTierNote();
      var cr = document.getElementById("customRow");
      if (cr) { cr.hidden = t.value !== "custom"; if (t.value === "custom") document.getElementById("customTiers").focus(); }
    } else if (t.name === "filling") {
      var cf = document.getElementById("customFilling");
      if (t.checked) {
        Array.prototype.forEach.call(app.querySelectorAll('input[name="filling"]'), function (i) { if (i !== t) i.checked = false; });
        S.filling = t.value;
        if (cf) { cf.hidden = t.value !== "custom"; if (t.value === "custom") cf.focus(); }
      } else { S.filling = ""; if (cf) cf.hidden = true; }
    }
    else if (t.name === "decor") {
      S.decor = Array.prototype.slice.call(app.querySelectorAll('input[name="decor"]:checked')).map(function (i) { return i.value; });
    } else if (t.id === "specialOrder") {
      S.specialOrder = t.checked;
    } else if (t.id === "customTiers") {
      S.customTiers = t.value; t.value = String(tiersCount());
    } else if (t.id === "files") {
      S.files = Array.prototype.slice.call(t.files).map(function (f) { return f.name; });
      document.getElementById("fileList").innerHTML = S.files.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
    } else return;
    updatePreview();
  });

  app.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "customTiers") {
      var n = parseInt(t.value, 10);
      if (n > 5) { S.specialTiers = n; n = 5; t.value = "5"; } else if (n >= 1) { S.specialTiers = 0; S.specialOrder = false; }
      S.customTiers = isNaN(n) ? t.value : String(n);
      showTierNote(); updatePreview();
    }
    else if (t.id === "details") S.details = t.value;
    else if (t.id === "customFilling") S.customFilling = t.value;
    else if (t.id === "customSize") { S.customSize = t.value; updatePreview(); }
    else if (t.id === "name") S.name = t.value;
    else if (t.id === "phone") S.phone = t.value;
    else if (t.id === "date") S.date = t.value;
    else if (t.id === "notes") S.notes = t.value;
  });

  function finish() {
    var okName = S.name.trim().length > 1, okPhone = S.phone.replace(/\D/g, "").length >= 9;
    document.getElementById("err-name").textContent = okName ? "" : "Enter your name so Sensational Cakes knows who to expect.";
    document.getElementById("err-phone").textContent = okPhone ? "" : "Enter a phone number with at least 9 digits.";
    if (!okName) { document.getElementById("name").focus(); return; }
    if (!okPhone) { document.getElementById("phone").focus(); return; }
    S.confirming = true; render(true);
  }

  function copyRequest() {
    var toast = document.getElementById("toast"), txt = requestText();
    function fallback() {
      var r = document.createRange(); r.selectNodeContents(document.getElementById("reqText"));
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      toast.textContent = "Press Ctrl+C (or Cmd+C) to copy the selected text.";
    }
    try {
      navigator.clipboard.writeText(txt).then(function () { toast.textContent = "Copied. Paste it into your message to Sensational Cakes."; }, fallback);
    } catch (err) { fallback(); }
  }

  render();
})();
