/* ============================================================
   var-draw.js — one drawing vocabulary for the whole Variation Lab (memory: "do not confuse students with different
   animations"). Every student, graph bar, DNA base, mouse, bacterium and plant in this lab is drawn here, on a canvas, so
   it looks the same in every station.

   COLOURS THAT MEAN SOMETHING, the same in every picture:
     continuous variation    amber   (a histogram's bars)
     discontinuous variation teal    (a bar chart's bars)
     the four DNA bases      as the Inheritance Lab draws them on its dark screens: A blue, T red, G green, C yellow
     the mother / the father orange / sky blue, as the Inheritance Lab
     a new (mutated) base    white, ringed
   These pictures are a dark "screen" in the bright and the dark version alike, so their colours are the same in both.
   THE CLASS. The students are the invented class of Learn R's Year 8 course (labs/learn-r/data/ks3-sample.json), so a
   pupil meets the same class in both places: 15 girls and 15 boys, heights in cm. No real pupil is in it.
   ============================================================ */
(function (global) {
  'use strict';
  var TAU = Math.PI * 2;
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(k) { return k < 0 ? 0 : k > 1 ? 1 : k; }
  function ease(k) { k = clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function seg(t, a, b) { return t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a); }
  function mixHex(a, b, k) {
    var p = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
    var A = p(a), B = p(b);
    return 'rgb(' + Math.round(lerp(A[0], B[0], k)) + ',' + Math.round(lerp(A[1], B[1], k)) + ',' + Math.round(lerp(A[2], B[2], k)) + ')';
  }
  /* a fixed random sequence, so a picture is the same every time it is drawn */
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return (s >>> 0) / 4294967296; };
  }

  /* n places inside a box, none nearer to another than dx across or dy down (an ellipse), the same every time */
  function apart(seed, n, x0, y0, x1, y1, dx, dy) {
    var r = rng(seed), P = [], tries = 0, f = 1;
    while (P.length < n) {
      var x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), ok = P.every(function (p) { var a = (p[0] - x) / dx, b = (p[1] - y) / dy; return a * a + b * b >= f * f; });
      if (ok) P.push([x, y]); else if (++tries % 400 === 0) f *= .97;
    }
    return P;
  }

  var C = {
    screen0: '#0E1D2E', screen1: '#142A40', edge: 'rgba(176,212,240,.28)', grid: 'rgba(190,220,245,.16)', ink: '#E8F1F8', dim: '#9FB4C8',
    cont: '#E9B66D', contHi: '#FFD9A0', disc: '#5FD0BE', discHi: '#B5F2E7',
    A: '#6FA8EC', T: '#F06A5E', G: '#6EDB9A', Cb: '#FDE047', newBase: '#FFFFFF',
    mum: '#FB923C', dad: '#38BDF8',
    girl: '#F4A9C4', boy: '#8FC2F0', skin: '#E7C39F',
    sand: ['#D9B98A', '#C49A64'], lava: ['#2B2622', '#171412'], sandyMouse: '#E2C08E', darkMouse: '#3A3430',
    bact: '#9AD87A', bactRes: '#F6C445', dead: 'rgba(160,170,180,.45)', drug: 'rgba(235,240,245,.2)' /* the antibiotic: a pale grey haze (over the red tissue a blue one read mauve), never violet (violet = extension, tools/one-violet.mjs) */, tissue: ['#5A2430', '#3A1820'],
    leaf: '#4FA55A', leafHi: '#7CCB7F', stem: '#3B7F45', soil: ['#5B4330', '#3E2D20'], sun: '#FFE08A', shade: 'rgba(20,30,45,.55)',
    net: '#FFF3C4', white: '#FFFFFF'
  };
  var BASE = { A: C.A, T: C.T, G: C.G, C: C.Cb };
  var PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function ground(c, x, y, w, h, top, bottom) {
    var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, top); g.addColorStop(1, bottom);
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  /* a dark screen with rounded corners: everything drawn inside paint() is clipped to it */
  function frame(c, x, y, w, h, r, paint) {
    c.save(); rr(c, x, y, w, h, r); c.clip();
    ground(c, x, y, w, h, C.screen1, C.screen0);
    paint();
    c.restore();
    c.strokeStyle = C.edge; c.lineWidth = 1.5; rr(c, x + .75, y + .75, w - 1.5, h - 1.5, r); c.stroke();
  }
  function arrow(c, x0, y0, x1, y1, w, fill, o) {
    o = o || {};
    var a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(o.head || w * 1.6, L * .6), hw = o.headW || w * 1.3;
    c.save(); c.translate(x0, y0); c.rotate(a);
    c.fillStyle = fill; c.beginPath();
    c.moveTo(0, -w / 2); c.lineTo(L - hd, -w / 2); c.lineTo(L - hd, -hw); c.lineTo(L, 0); c.lineTo(L - hd, hw); c.lineTo(L - hd, w / 2); c.lineTo(0, w / 2);
    c.closePath(); c.fill(); c.restore();
  }
  function text(c, s, x, y, o) {
    o = o || {};
    c.font = (o.weight || 600) + ' ' + (o.size || 14) + 'px Inter, system-ui, sans-serif';
    c.fillStyle = o.color || C.ink; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    c.fillText(s, x, y);
  }

  /* ---------- a student: a pictogram (a chart's symbol, not a drawing of a body), feet at (x, y), h tall ---------- */
  function person(c, x, y, h, col, o) {
    o = o || {};
    var hr = Math.min(h * .085, (o.w || 1e9) * .36), bw = Math.min(h * .27, o.w || 1e9), top = y - h, a = o.alpha == null ? 1 : o.alpha;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = col;
    c.beginPath(); c.arc(x, top + hr, hr, 0, TAU); c.fill();                           /* head */
    var by = top + hr * 2 + h * .025;
    rr(c, x - bw / 2, by, bw, h * .46, bw * .32); c.fill();                             /* body and arms */
    rr(c, x - bw * .42, by + h * .4, bw * .36, y - (by + h * .4), bw * .14); c.fill();  /* legs */
    rr(c, x + bw * .06, by + h * .4, bw * .36, y - (by + h * .4), bw * .14); c.fill();
    if (o.ring) { c.strokeStyle = C.net; c.lineWidth = 2; rr(c, x - bw * .75, top - 4, bw * 1.5, h + 8, 6); c.stroke(); }
    c.restore();
  }

  /* ---------- a DNA base sequence as two rows of tiles, the bases paired; `mark` lights one place ---------- */
  function baseTiles(c, seq, x, y, w, o) {
    o = o || {};
    var ga = c.globalAlpha;   /* a strand drawn faded keeps its fade: the partner strand is drawn at .82 of it, then the fade comes back */
    var n = seq.length, tw = w / n, th = o.h || tw * 1.1, gap = Math.max(1.5, tw * .08);
    for (var i = 0; i < n; i++) {
      var b = seq.charAt(i), p = PAIR[b], xx = x + i * tw;
      var isNew = o.mark === i, k = isNew ? (o.k == null ? 1 : o.k) : 0;
      c.fillStyle = isNew && o.newCol ? mixHex(BASE[o.from || b], BASE[b], k) : BASE[b];
      rr(c, xx + gap / 2, y, tw - gap, th, 3); c.fill();
      if (!o.single) { c.fillStyle = BASE[p]; c.globalAlpha = .82 * ga; rr(c, xx + gap / 2, y + th + 3, tw - gap, th, 3); c.fill(); c.globalAlpha = ga; }
      if (tw > 15) {
        text(c, b, xx + tw / 2, y + th / 2 + .5, { size: Math.min(15, tw * .55), color: '#0B1622', weight: 700 });
        if (!o.single) text(c, p, xx + tw / 2, y + th * 1.5 + 3.5, { size: Math.min(15, tw * .55), color: '#0B1622', weight: 700 });
      }
      if (isNew && o.ring !== false) { c.strokeStyle = C.white; c.lineWidth = 2.4; rr(c, xx - 1, y - 3, tw + 2, (o.single ? th : 2 * th + 3) + 6, 5); c.stroke(); }
    }
    return { tw: tw, th: th };
  }

  /* ---------- a chromosome: one rod (a working cell's chromosome is a single thread; drawn here as the rod of a
     dividing cell only where the film says so), with an allele band ---------- */
  function rod(c, x, y, L, w, col, band, bandCol, angle) {
    c.save(); c.translate(x, y); c.rotate(angle || 0);
    c.fillStyle = col; rr(c, -w / 2, -L / 2, w, L, w / 2); c.fill();
    if (band != null) { c.fillStyle = bandCol || C.Cb; c.fillRect(-w / 2, -L / 2 + L * band - w * .35, w, w * .7); }
    c.restore();
  }

  /* ---------- a mouse, from the side: Gwilz's drawing (js/var-mouse.js, CC BY-SA 4.0), coloured as sandy or dark fur. s is about
     half its body's length. A dark mouse has a pale outline, so it is seen on a dark ground. It faces right (flip: left) ---------- */
  var MP = null;
  function mousePaths() {
    if (!MP) { var m = global.VarMouse; MP = { fill: new Path2D(m.fill), eye: new Path2D(m.eye), outline: m.outline.map(function (d) { return new Path2D(d); }), ear: m.ear.map(function (d) { return new Path2D(d); }), whiskers: m.whiskers.map(function (d) { return new Path2D(d); }) }; }
    return MP;
  }
  function mouse(c, x, y, s, col, o) {
    o = o || {};
    if (!(s > .5)) return;
    var P = mousePaths(), k = s / 200, dk = col === C.darkMouse, lw = Math.max(3, .85 / k);
    /* o.hide: the mouse is on a ground of its own colour (dark on black lava, sandy on sandy rock), so its outline is faint,
       as a predator sees it (Daniel, 2 Dec 2026: a bright outline made the dark mice easier to see than the sandy ones) */
    var line = dk ? (o.hide ? 'rgba(206,192,181,.3)' : 'rgba(206,192,181,.9)') : (o.hide ? 'rgba(84,57,27,.35)' : '#54391B');
    c.save(); c.translate(x, y); c.rotate(o.a || 0); if (!o.flip) c.scale(-1, 1); c.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    c.scale(k, k * (1 + .014 * (o.breath || 0))); c.translate(-455, -300);
    var g = c.createLinearGradient(0, 150, 0, 440);
    (dk ? [[0, '#2B2522'], [.55, '#473D37'], [1, '#75685F']] : [[0, '#BE9159'], [.5, '#E0BD8A'], [1, '#F8EBD3']]).forEach(function (q) { g.addColorStop(q[0], q[1]); });
    c.fillStyle = g; c.fill(P.fill);
    c.strokeStyle = line; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
    P.outline.forEach(function (q) { c.stroke(q); });
    c.fillStyle = dk ? '#050505' : '#1A110A'; c.fill(P.eye); if (dk && !o.hide) { c.lineWidth = lw * .6; c.stroke(P.eye); }
    if (s >= 12) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(277, 294, 4.4, 0, TAU); c.fill(); }
    if (s >= 15) { c.lineWidth = Math.max(1.4, .5 / k); P.ear.forEach(function (q) { c.stroke(q); }); c.globalAlpha *= .6; P.whiskers.forEach(function (q) { c.stroke(q); }); }
    c.restore();
  }

  /* ---------- an owl that hunts the mice: two pictures made from CC0 drawings (variation-lab-source/owl/make-owl.mjs):
     perched, the great horned owl drawn by Enolynn (openclipart); flying, the outline of an owl swooping, its talons
     forward, by Margot Michaud (PhyloPic), given the perched owl's own feathers and face. A picture is drawn once it has
     loaded; the film asks for both when the lab opens ---------- */
  var OWL = {
    perch: { src: 'assets/art/owl-perched.webp', w: 289, h: 420, eye: [167, 60] },
    fly: { src: 'assets/art/owl-flight.webp', w: 640, h: 431, grip: [464, 412], eye: [370, 179] }
  };
  function owlImg(k) {
    var o = OWL[k];
    if (!o.img && global.Image) { o.img = new global.Image(); o.img.decoding = 'async'; o.img.src = o.src; }
    return o.img && o.img.complete && o.img.naturalWidth ? o.img : null;
  }
  /* perched: its top left at (x, y), h tall; returns the point between its eyes */
  function owlPerched(c, x, y, h, o) {
    o = o || {};
    var P = OWL.perch, k = h / P.h, im = owlImg('perch');
    if (im) { c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha; c.drawImage(im, x, y, P.w * k, h); c.restore(); }
    return [x + P.eye[0] * k, y + P.eye[1] * k];
  }
  /* flying: its talons at (x, y), w wide (wing tip to wing tip), turned by a, facing left with flip */
  function owlFlying(c, x, y, w, o) {
    o = o || {};
    var P = OWL.fly, k = w / P.w, im = owlImg('fly');
    if (!im) return;
    c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha; c.translate(x, y); c.rotate(o.a || 0); c.scale(o.flip ? -k : k, k);
    c.drawImage(im, -P.grip[0], -P.grip[1]); c.restore();
  }

  /* ---------- a bacterium of Staphylococcus aureus: a sphere about 1 µm across, in grape-like clusters ---------- */
  function coccus(c, x, y, r, col, o) {
    o = o || {};
    c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    var g = c.createRadialGradient(x - r * .35, y - r * .35, r * .15, x, y, r);
    g.addColorStop(0, mixHex(col.charAt(0) === '#' ? col : '#9AD87A', '#FFFFFF', .35)); g.addColorStop(1, col);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    if (o.ring) { c.strokeStyle = C.white; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.stroke(); }
    c.restore();
  }

  /* ---------- the invented class (Learn R's Year 8 sample: labs/learn-r/data/ks3-sample.json) ---------- */
  var GIRLS = [158, 149, 156, 154, 151, 140, 151, 149, 156, 152, 153, 151, 154, 154, 140];
  var BOYS = [154, 156, 153, 153, 141, 153, 141, 164, 147, 156, 159, 155, 166, 148];
  var CLASS = GIRLS.map(function (h, i) { return { h: h, g: 'girl', i: i }; }).concat(BOYS.map(function (h, i) { return { h: h, g: 'boy', i: i }; }));
  /* blood groups given to the 29 for this lab, close to the shares in Korea (A about a third, O and B each about a
     quarter, AB about a tenth): A 10, O 8, B 8, AB 3 */
  var BLOOD = ['A', 'O', 'B', 'A', 'AB', 'O', 'A', 'B', 'O', 'A', 'B', 'A', 'O', 'B', 'A', 'AB', 'O', 'A', 'B', 'O', 'A', 'B', 'AB', 'O', 'A', 'B', 'O', 'A', 'B'];
  CLASS.forEach(function (p, i) { p.blood = BLOOD[i]; });
  var CLASSES = [[140, 144], [145, 149], [150, 154], [155, 159], [160, 164], [165, 169]];
  function binOf(h) { for (var i = 0; i < CLASSES.length; i++) if (h >= CLASSES[i][0] && h <= CLASSES[i][1]) return i; return -1; }
  var GROUPS = ['A', 'B', 'AB', 'O'];
  var MEAN = CLASS.reduce(function (s, p) { return s + p.h; }, 0) / CLASS.length;
  /* a fixed order along the line-up, not sorted, so the variation is seen, not arranged */
  var ORDER = CLASS.map(function (p, i) { return i; });
  (function () { var r = rng(18); for (var i = ORDER.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = ORDER[i]; ORDER[i] = ORDER[j]; ORDER[j] = t; } })();
  /* each student's place in its class's stack, and in its blood group's stack, in line-up order */
  (function () {
    var hb = CLASSES.map(function () { return 0; }), gb = { A: 0, B: 0, AB: 0, O: 0 };
    ORDER.forEach(function (ix) { var p = CLASS[ix]; p.bin = binOf(p.h); p.binAt = hb[p.bin]++; p.grpAt = gb[p.blood]++; });
  })();

  /* ---------- a plant, as a chart's symbol: a stem with pairs of leaves, h tall, its leaves w wide ---------- */
  function plant(c, x, y, h, lw, o) {
    o = o || {};
    c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    c.strokeStyle = o.stem || C.stem; c.lineWidth = Math.max(2, h * .035); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    var n = Math.max(2, Math.round(h / 34));
    for (var i = 0; i < n; i++) {
      var yy = y - h * (.28 + .68 * i / Math.max(1, n - 1)), s = lw * (1 - .25 * i / n);
      [-1, 1].forEach(function (d) {
        c.fillStyle = o.leaf || C.leaf;
        c.beginPath(); c.moveTo(x, yy);
        c.quadraticCurveTo(x + d * s * .5, yy - s * .55, x + d * s, yy - s * .18);
        c.quadraticCurveTo(x + d * s * .55, yy + s * .22, x, yy); c.fill();
      });
    }
    c.restore();
  }
  /* ---------- a pot of soil ---------- */
  /* a sperm cell: its head points along +x (angle ang); the wave of its tail grows towards the end (o.t: its own time); a band for
     each of two genes (bands = [gene 1, gene 2]) shows that each sperm cell carries its own combination of alleles (29 Nov 2026) */
  function sperm(c, x, y, ang, s, bands, o) {
    o = o || {};
    var t = o.t || 0, len = 46 * (o.tail == null ? 1 : o.tail), i;
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.scale(s || 1, s || 1); c.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (len > 2) {
      c.strokeStyle = C.dad; c.lineWidth = 1.7; c.beginPath();
      for (i = 0; i <= 22; i++) { var q = i / 22, px = -10 - q * len, py = Math.sin(t * 9 - q * 7.5) * (1 + 6.5 * q) * q; c[i ? 'lineTo' : 'moveTo'](px, py); }
      c.stroke();
      c.lineWidth = 3.6; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-16, Math.sin(t * 9 - 1) * .5); c.stroke();      /* the midpiece */
    }
    function head() { c.beginPath(); c.moveTo(12.5, 0); c.bezierCurveTo(10, -7.6, -1, -8.4, -7.5, -6); c.bezierCurveTo(-11.5, -4, -11.5, 4, -7.5, 6); c.bezierCurveTo(-1, 8.4, 10, 7.6, 12.5, 0); c.closePath(); }
    var g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#8FDCFB'); g.addColorStop(.5, C.dad); g.addColorStop(1, '#0B83B8');
    c.fillStyle = g; head(); c.fill(); c.strokeStyle = 'rgba(6,20,34,.7)'; c.lineWidth = 1; c.stroke();
    if (bands) {
      c.save(); head(); c.clip();
      [[-6.2, bands[0]], [1.4, bands[1]]].forEach(function (b) { c.fillStyle = 'rgba(6,14,24,.85)'; c.fillRect(b[0] - .8, -9, 6, 18); c.fillStyle = b[1]; c.fillRect(b[0], -9, 4.4, 18); });
      c.restore();
    }
    if (o.hi) { c.strokeStyle = C.white; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 16, 11.5, 0, 0, TAU); c.stroke(); }
    c.restore();
  }

  function pot(c, x, y, w) {
    c.fillStyle = '#8A5A3C'; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w * .38, y + w * .62); c.lineTo(x - w * .38, y + w * .62); c.closePath(); c.fill();
    c.fillStyle = C.soil[0]; c.fillRect(x - w / 2, y - 3, w, 5);
  }

  global.VarDraw = {
    TAU: TAU, lerp: lerp, clamp: clamp, ease: ease, seg: seg, mixHex: mixHex, rng: rng, apart: apart, C: C, BASE: BASE, PAIR: PAIR,
    rr: rr, ground: ground, frame: frame, arrow: arrow, text: text, person: person, baseTiles: baseTiles, rod: rod,
    mouse: mouse, owlImg: owlImg, owlPerched: owlPerched, owlFlying: owlFlying, OWL: OWL, coccus: coccus, plant: plant, pot: pot, sperm: sperm,
    CLASS: CLASS, CLASSES: CLASSES, GROUPS: GROUPS, binOf: binOf, MEAN: MEAN, ORDER: ORDER
  };
})(window);
