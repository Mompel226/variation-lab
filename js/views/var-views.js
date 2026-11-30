/* ============================================================
   views/var-views.js — each station's own left picture (Daniel, 7 Oct 2026: "a thing the pupil learns FROM").

   The lab's thread: VARIATION IS A DISTRIBUTION, AND SELECTION MOVES IT. A class becomes a histogram (station 2); a
   population of mice becomes a bar chart that changes generation by generation (7); an infection's bacteria are counted
   as resistant or not (8); bred cabbages shift a histogram of leaf width (9). The same amber (continuous) and teal
   (discontinuous) in every graph (js/var-draw.js).

   lineup     What variation is: the class, lined up at their true heights
   graph      Continuous or discontinuous: the class as a histogram of height, or a bar chart of blood group
   causes     Genes, environment or both: two cuttings of one plant, in bright light and in shade
   dna        Mutation: the base sequence of a gene, one base changing
   sources    Where variation comes from: two parents' chromosomes, shuffled into gametes and a zygote
   foxes      Adaptive features: the Arctic fox and the fennec fox, side by side
   mice       Natural selection: mice on black lava, generation after generation, and their bar chart
   infection  Antibiotic resistance: bacteria in an infected wound, while a patient takes an antibiotic
   cabbage    Selective breeding: wild cabbage bred for large leaves, its histogram moving right
   rplot      Plot variation in R: the class's heights as R draws them
   Every picture runs while it is on the screen, keeps its state when a card opens or shuts, and with Reduce motion shows
   the same state as a still (memory animations-wait-for-the-reader).
   ============================================================ */
(function (global) {
  'use strict';
  var Views = global.Views, D = global.VarDraw, MV = global.MemView;
  if (!Views || !D || !MV) return;
  var C = D.C, seg = D.seg, lerp = D.lerp, clamp = D.clamp, ease = D.ease, TAU = D.TAU;

  var CLASS = D.CLASS, CLASSES = D.CLASSES, GROUPS = D.GROUPS, binOf = D.binOf, MEAN = D.MEAN, ORDER = D.ORDER;

  /* the axes of a graph inside a box (x, y, w, h): its title, its x label and its y label in HTML-sized text */
  function axes(c, x, y, w, h, xl, yl, ymax, step) {
    c.strokeStyle = C.dim; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.lineTo(x + w, y + h); c.stroke();
    for (var v = 0; v <= ymax; v += step) {
      var yy = y + h - h * v / ymax;
      c.strokeStyle = C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke();
      D.text(c, String(v), x - 9, yy, { size: 13, color: C.dim, align: 'right', weight: 500 });
    }
    D.text(c, xl, x + w / 2, y + h + 46, { size: 14, color: C.ink, weight: 600 });
    c.save(); c.translate(x - 40, y + h / 2); c.rotate(-Math.PI / 2); D.text(c, yl, 0, 0, { size: 14, color: C.ink, weight: 600 }); c.restore();
  }

  /* ======================================================================= 1. What variation is */
  Views.add('lineup', function (spec, ctx) {
    /* two rows, the girls and the boys, each student at their true height from the row's floor (0.8 units per cm), so a
       figure keeps its shape and a difference of a few cm can be seen against the row's lines at 140, 150 and 160 cm */
    var W = 620, H = 350, foc = null, K = .8, X0 = 70, ROWS = [{ g: 'girl', floor: 156 }, { g: 'boy', floor: 322 }];
    var rows = ROWS.map(function (r) { return { g: r.g, floor: r.floor, list: CLASS.filter(function (p) { return p.g === r.g; }) }; });
    var GAP = (W - X0 - 14) / 15;
    function xOf(i) { return X0 + GAP * (i + .5); }
    var scene = {
      W: W, H: H,
      tick: function () {},
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          rows.forEach(function (r) {
            c.fillStyle = 'rgba(190,220,245,.08)'; c.fillRect(0, r.floor, W, 4);
            /* one line at 150 cm, so the eye can compare each head with it */
            var yy = r.floor - 150 * K;
            c.strokeStyle = C.grid; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(X0 - 6, yy); c.lineTo(W - 10, yy); c.stroke(); c.setLineDash([]);
            D.text(c, '150 cm', X0 - 10, yy, { size: 11.5, color: C.dim, align: 'right', weight: 500 });
            r.list.forEach(function (p, i) {
              var x = xOf(i), hh = p.h * K, lit = foc === 'measure' && r.g === 'girl' && i === 4;
              D.person(c, x, r.floor, hh, p.g === 'girl' ? C.girl : C.boy, { ring: lit, w: GAP * .62 });
              /* each student's height under their feet: the data the next station graphs */
              D.text(c, String(p.h), x, r.floor + 11, { size: 11, color: lit ? C.net : C.dim, weight: 600 });
            });
          });
        });
      },
      labels: function () {
        return [{ id: 'sp', text: 'one class, one species: 15 girls and 14 boys', x: W / 2, y: 18, side: 'T' }];
      },
      read: function (pill) {
        pill('a', '140 cm', 'ok', 'Shortest:'); pill('b', '166 cm', 'ok', 'Tallest:'); pill('n', 'a range of heights', 'warn', '29 students:');
      }
    };
    var V = MV({ scene: scene, aria: 'A class of 15 girls and 14 boys in two rows, each student drawn at their true height, from 140 cm to 166 cm, with each height written under the student.',
      read: [['a', 'Shortest:'], ['b', 'Tallest:'], ['n', '29 students:']],
      key: { all: [['girl', 'girl'], ['boy', 'boy']], sets: [['girl', 'boy']], now: function () { return ['girl', 'boy']; } } });
    return {
      el: V.el, start: function () { V.start(); }, stop: V.stop,
      say: 'One class, one species: 29 students, a range of heights',
      credit: 'Each student is drawn as a symbol at the height of an invented student (the class of Learn R’s Year 8 course).',
      focus: function (part) { foc = part; V.names(); V.paint(); }
    };
  });

  /* ======================================================================= 2. Continuous or discontinuous */
  Views.add('graph', function (spec, ctx) {
    var W = 600, H = 360, mode = 'cont', foc = null;
    var hist = CLASSES.map(function () { return 0; }), bars = { A: 0, B: 0, AB: 0, O: 0 };
    CLASS.forEach(function (p) { hist[binOf(p.h)]++; bars[p.blood]++; });
    var GX = 78, GY = 30, GW = W - 110, GH = H - 120;
    var scene = {
      W: W, H: H,
      tick: function () {},
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          if (mode === 'cont') {
            axes(c, GX, GY, GW, GH, 'height / cm', 'number of students', 12, 2);
            var bw = GW / CLASSES.length;
            hist.forEach(function (n, i) {
              var hh = GH * n / 12, x = GX + i * bw;
              c.fillStyle = foc === 'hist' || foc === 'cont' ? C.contHi : C.cont; c.fillRect(x, GY + GH - hh, bw, hh);
              c.strokeStyle = C.screen0; c.lineWidth = 1.4; c.strokeRect(x, GY + GH - hh, bw, hh);
              D.text(c, CLASSES[i][0] + '–' + CLASSES[i][1], x + bw / 2, GY + GH + 16, { size: 12.5, color: C.ink, weight: 500 });
            });
            if (foc === 'mean') {
              var mx = GX + bw * ((MEAN - 140) / 5);
              c.strokeStyle = C.net; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(mx, GY - 4); c.lineTo(mx, GY + GH); c.stroke(); c.setLineDash([]);
            }
          } else {
            axes(c, GX, GY, GW, GH, 'ABO blood group', 'number of students', 12, 2);
            var slot = GW / GROUPS.length, bw2 = slot * .56;
            GROUPS.forEach(function (g, i) {
              var n = bars[g], hh = GH * n / 12, x = GX + slot * i + (slot - bw2) / 2;
              c.fillStyle = foc === 'bar' || foc === 'disc' ? C.discHi : C.disc; c.fillRect(x, GY + GH - hh, bw2, hh);
              D.text(c, g, x + bw2 / 2, GY + GH + 16, { size: 14, color: C.ink, weight: 600 });
            });
          }
        });
      },
      labels: function () {
        var bw = GW / CLASSES.length, slot = GW / GROUPS.length;
        if (mode === 'cont') {
          var it = [{ id: 'touch', text: 'bars touch: no gaps between classes', x: GX + bw * 2, y: GY + GH - GH * hist[2] / 12 + 30, side: 'T' }];
          if (foc === 'mean') it.push({ id: 'mean', text: 'mean ' + MEAN.toFixed(1) + ' cm', x: GX + bw * ((MEAN - 140) / 5), y: GY + 4, side: 'T' });
          else it.push({ id: 'ext', text: 'an extreme: the tallest', x: GX + bw * 5.5, y: GY + GH - 6, side: 'B' });
          return it;
        }
        return [{ id: 'gap', text: 'gaps: nothing between A and B', x: GX + slot * 1, y: GY + GH - 8, side: 'B' },
                { id: 'grp', text: 'four groups only', x: GX + slot * 3.5, y: GY + GH - GH * bars.O / 12 + 8, side: 'T' }];
      },
      read: function (pill) {
        if (mode === 'cont') { pill('a', '140 to 166 cm', 'ok', 'Range:'); pill('n', 'continuous: a histogram', 'warn', 'Kind:'); }
        else { pill('a', 'A, B, AB, O', 'ok', 'Groups:'); pill('n', 'discontinuous: a bar chart', 'warn', 'Kind:'); }
      }
    };
    var V = MV({ scene: scene, aria: 'Two graphs of one class of 29 students. A histogram of height in classes of 5 cm, its bars touching, tallest in the middle. A bar chart of ABO blood group, four bars with gaps between them.',
      barLabel: 'Which feature', buttons: [['cont', 'Height: continuous'], ['disc', 'Blood group: discontinuous']],
      read: [['a', 'Range:'], ['n', 'Kind:']],
      onButton: function (id) { show(id); } });
    function show(m) { mode = m; V.press(m); V.names(); V.paint(); }
    var api = {
      el: V.el, start: function () { V.start(); show(mode); }, stop: V.stop,
      say: 'One class, two features: a range of heights, and four blood groups',
      credit: 'The heights of an invented class (Learn R’s Year 8 course); the blood groups were given to them for this lab.',
      focus: function (part) {
        foc = part;
        if (part === 'disc' || part === 'bar') show('disc'); else if (part === 'cont' || part === 'hist' || part === 'mean') show('cont'); else { V.names(); V.paint(); }
      }
    };
    return api;
  });

  /* ======================================================================= 4. Mutation */
  var GENE = 'ATGGCTTCAGGAACCTGATAG';
  Views.add('dna', function (spec, ctx) {
    var W = 600, H = 300, foc = null, t = 0, at = 9;
    /* the rate of mutation (Daniel, 29 Nov 2026: "showing the rate one way or another in that image, and showing that when you
       have ionizing radiation, the rate increases"): the same gene copied again and again, without a mutagen and with one.
       Each copy may gain one changed base, at a random place. The numbers are made up, to show the idea: real mutations are
       far rarer. What differs is only how OFTEN a change happens. */
    var RATE = { none: .02, rad: .14, tar: .08 }, MAXN = 240, PER = 18, YMAX = 44;
    function fresh(kind) { return { kind: kind, n: 0, k0: 0, k1: 0, acc: 0, r0: [], r1: [], hist: [[0, 0, 0]], ra: D.rng(3), rb: D.rng(83) }   /* seeds: an ordinary count without a mutagen (about 2 in 100) */; }
    var sim = fresh('rad');
    function copyOnce() {
      sim.n++;
      var h0 = sim.ra() < RATE.none, h1 = sim.rb() < RATE[sim.kind];
      var p0 = Math.floor(sim.ra() * GENE.length), p1 = Math.floor(sim.rb() * GENE.length);
      if (h0) sim.k0++; if (h1) sim.k1++;
      sim.r0.push(h0 ? p0 : -1); sim.r1.push(h1 ? p1 : -1);
      if (sim.r0.length > 7) { sim.r0.shift(); sim.r1.shift(); }
      sim.hist.push([sim.n, sim.k0, sim.k1]);
    }
    function run(dt) { if (sim.n >= MAXN) return; sim.acc += dt * PER; while (sim.acc >= 1 && sim.n < MAXN) { sim.acc -= 1; copyOnce(); } }
    var AMBER = '#FFD86B';
    var WRONG = { A: 'C', G: 'A', T: 'G', C: 'T' };
    function copyRow(c, x, y, w, pos) {
      var seq = pos >= 0 ? GENE.slice(0, pos) + WRONG[GENE.charAt(pos)] + GENE.slice(pos + 1) : GENE;   /* a changed base is a different base: its colour changes */
      D.baseTiles(c, seq, x, y, w, { single: true, h: 8 });
      if (pos >= 0) { var tw = w / GENE.length; c.strokeStyle = C.white; c.lineWidth = 2; D.rr(c, x + tw * pos - 1.5, y - 2, tw + 3, 12, 3); c.stroke(); }
    }
    function rateScene(c) {
      var rad = sim.kind === 'rad';
      D.text(c, 'No mutagen', 150, 20, { size: 13, color: C.dim });
      D.text(c, rad ? 'With ionising radiation' : 'With tar (a chemical)', 450, 20, { size: 13, color: AMBER });
      /* the mutagen, coming down onto the right column */
      if (rad) {
        c.strokeStyle = 'rgba(255,226,120,.9)'; c.lineWidth = 2;
        [350, 440, 530].forEach(function (rx, q) {
          c.beginPath(); for (var s = 0; s <= 1; s += .05) { var yy = 30 + 82 * s; c[s ? 'lineTo' : 'moveTo'](rx + Math.sin(s * 22 - t * 7 + q) * 4, yy); } c.stroke();
        });
      } else {
        c.fillStyle = 'rgba(150,110,80,.95)';
        for (var q = 0; q < 12; q++) { var fy = 30 + ((q * 23 + t * 46) % 84), fx = 330 + (q * 37) % 220; c.beginPath(); c.arc(fx, fy, 3.2, 0, TAU); c.fill(); }
      }
      for (var r = 0; r < 7; r++) {
        var y = 34 + r * 12;
        if (r < sim.r0.length) copyRow(c, 18, y, 264, sim.r0[r]);
        if (r < sim.r1.length) copyRow(c, 318, y, 264, sim.r1[r]);
      }
      D.text(c, 'each row: one copy of the gene · white box: a changed base', W / 2, 128, { size: 11, color: C.dim, weight: 500 });
      /* the graph: mutations against copies, two lines; the steeper line is the higher rate */
      var X = 58, Y = 146, GW = 500, GH = 116;
      c.strokeStyle = C.dim; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y + GH); c.lineTo(X + GW, Y + GH); c.stroke();
      [0, 20, 40].forEach(function (v) { var yy = Y + GH - GH * v / YMAX; D.text(c, String(v), X - 12, yy, { size: 11, color: C.dim, weight: 500 }); c.strokeStyle = C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X, yy); c.lineTo(X + GW, yy); c.stroke(); });
      [[1, C.dim, 'no mutagen', -11], [2, AMBER, rad ? 'with radiation' : 'with tar', -12]].forEach(function (L) {
        c.strokeStyle = L[1]; c.lineWidth = 2.4; c.beginPath();
        sim.hist.forEach(function (h, i) { var xx = X + GW * h[0] / MAXN, yy = Y + GH - GH * h[L[0]] / YMAX; c[i ? 'lineTo' : 'moveTo'](xx, yy); });
        c.stroke();
        var e = sim.hist[sim.hist.length - 1], ex = X + GW * e[0] / MAXN, ey = Y + GH - GH * e[L[0]] / YMAX;
        if (sim.n > 30) D.text(c, L[2] + ': ' + e[L[0]], Math.min(ex + 8, X + GW - 70), ey + L[3], { size: 11.5, color: L[1], align: 'left' });
      });
      D.text(c, sim.n >= 40 ? 'copies of the gene made: ' + sim.n + ' · rate: ' + Math.round(100 * sim.k0 / sim.n) + ' in 100 without, ' + Math.round(100 * sim.k1 / sim.n) + ' in 100 with' : 'copies of the gene made: ' + sim.n, X + GW / 2, Y + GH + 16, { size: 12, color: C.ink });
      c.save(); c.translate(20, Y + GH / 2); c.rotate(-Math.PI / 2); D.text(c, 'mutations', 0, 0, { size: 12 }); c.restore();
    }
    var scene = {
      W: W, H: H,
      tick: function (dt) { t += dt; if (foc === 'causes') run(dt); },
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          if (foc === 'causes') { rateScene(c); return; }
          var mut = foc === 'change' || foc === 'random' || foc === 'allele';
          var seq = mut ? GENE.slice(0, at) + 'T' + GENE.slice(at + 1) : GENE;
          D.text(c, mut ? 'the new allele' : 'one allele of a gene', W / 2, 46, { size: 15, color: C.ink });
          D.baseTiles(c, seq, 30, 78, W - 60, { mark: mut ? at : -1, h: 30 });
        });
      },
      labels: function () {
        if (foc === 'causes') return [];
        var tw = (W - 60) / GENE.length, x = 30 + tw * (at + .5);
        var it = [{ id: 'dna', text: 'the DNA of a gene: two strands of paired bases', x: 120, y: 150, side: 'B' }];
        if (foc === 'change' || foc === 'random' || foc === 'allele') it.push({ id: 'new', text: 'one base changed: G to T', x: x, y: 76, side: 'T' });
        return it;
      }
    };
    var V = MV({ scene: scene, aria: 'A length of DNA from one gene: two rows of paired bases, A with T and G with C. When a card about mutation is open, one base is a different base: a new allele. With the card about what increases the rate: the gene is copied again and again, in one column without a mutagen and in the other with ionising radiation or tar. Changed bases appear more often in the second column, and a graph of mutations against copies shows its line rising more steeply.',
      barLabel: 'The mutagen', buttons: [['rad', 'Ionising radiation'], ['tar', 'Tar in tobacco smoke'], ['again', 'Start again', 'memv__btn--act']],
      onButton: function (id) { sim = fresh(id === 'again' ? sim.kind : id); V.press(sim.kind); V.paint(); },
      key: { all: [['A', 'base A'], ['T', 'base T'], ['G', 'base G'], ['C', 'base C']], sets: [['base A', 'base T', 'base G', 'base C']], now: function () { return ['base A', 'base T', 'base G', 'base C']; } } });
    V.press(sim.kind);
    function bar(show) { var b = V.el.querySelector('.memv__bar'); if (b && b.hidden === show) { b.hidden = !show; V.full(); } }
    bar(false);
    return {
      el: V.el,
      start: function () { if (V.isStill()) while (sim.n < MAXN) copyOnce(); V.start(); },
      stop: V.stop,
      say: 'The base sequence of a gene, one base at a time',
      credit: 'Bases drawn in the colours of the Inheritance Lab. A real gene is hundreds to thousands of bases long. The numbers of mutations are made up, to show the idea: real mutations are much rarer.',
      focus: function (part) { foc = part; bar(part === 'causes'); V.names(); V.paint(); }
    };
  });

  /* ======================================================================= 7. Natural selection */
  Views.add('mice', function (spec, ctx) {
    var W = 600, H = 340, ground = 'lava', gen = 0, foc = null, t = 0;
    /* the share of dark mice in each generation: directional selection with a fixed selection coefficient on each
       ground (true direction checked by tools: dark rises on lava, falls on sand) */
    function next(p, g) { var s = .35, wD = g === 'lava' ? 1 : 1 - s, wS = g === 'lava' ? 1 - s : 1; return p * wD / (p * wD + (1 - p) * wS); }
    var P = { lava: [.1], sand: [.1] };
    for (var i = 0; i < 14; i++) { P.lava.push(next(P.lava[i], 'lava')); P.sand.push(next(P.sand[i], 'sand')); }
    var r = D.rng(7), SPOT = []; for (var k = 0; k < 40; k++) SPOT.push([20 + r() * 340, 30 + r() * 260, r() * TAU, r()]);
    var scene = {
      W: W, H: H,
      tick: function (dt) { t += dt; },
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          var gw = 380;
          D.ground(c, 0, 0, gw, H, (ground === 'lava' ? C.lava : C.sand)[0], (ground === 'lava' ? C.lava : C.sand)[1]);
          var p = P[ground][gen];
          SPOT.forEach(function (q, j) { var dark = q[3] < p; D.mouse(c, q[0], q[1], 9, dark ? C.darkMouse : C.sandyMouse, { a: q[2] * .2, flip: j % 2 }); });
          /* the bar chart: sandy and dark, as a share of the population */
          var bx = gw + 40, bw = 64, by = 50, bh = 220;
          c.strokeStyle = C.dim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(bx - 10, by); c.lineTo(bx - 10, by + bh); c.lineTo(W - 16, by + bh); c.stroke();
          [['sandy', 1 - p, C.sandyMouse], ['dark', p, '#7C6E66']].forEach(function (b, i) {
            var hh = bh * b[1], x = bx + i * (bw + 26);
            c.fillStyle = b[2]; c.fillRect(x, by + bh - hh, bw, hh);
            D.text(c, Math.round(b[1] * 100) + ' %', x + bw / 2, by + bh - hh - 12, { size: 13, color: C.ink });
            D.text(c, b[0], x + bw / 2, by + bh + 16, { size: 13, color: C.ink, weight: 500 });
          });
          D.text(c, 'generation ' + gen, bx + 72, 26, { size: 14, color: C.net });
        });
      },
      labels: function () {
        return [{ id: 'g', text: ground === 'lava' ? 'black lava rock' : 'light sandy rock', x: 190, y: H - 16, side: 'B' }];
      },
      read: function (pill) { pill('a', Math.round(P[ground][gen] * 100) + ' % dark', 'ok', 'Population:'); pill('n', String(gen), 'warn', 'Generation:'); }
    };
    var V = MV({ scene: scene, aria: 'Rock pocket mice, some dark and some sandy, on a ground of black lava or light sandy rock, with a bar chart of the share of dark and sandy mice. Generation by generation, the colour that matches the rock becomes more common.',
      barLabel: 'The ground', buttons: [['lava', 'Black lava'], ['sand', 'Sandy rock'], ['next', 'Next generation ▸', 'memv__btn--act'], ['reset', 'Start again', 'memv__btn--act']],
      read: [['a', 'Population:'], ['n', 'Generation:']],
      onButton: function (id) {
        if (id === 'next') gen = Math.min(14, gen + 1); else if (id === 'reset') gen = 0; else { ground = id; gen = 0; }
        V.press(ground); V.names(); V.paint();
      } });
    return {
      el: V.el, start: function () { V.start(); V.press(ground); }, stop: V.stop,
      say: 'Press Next generation: owls catch the mice they can see',
      credit: 'Mice drawn as symbols. The change each generation follows a simple model of natural selection; real populations change more slowly and less evenly.',
      focus: function (part) { foc = part; V.names(); V.paint(); }
    };
  });

  /* ======================================================================= 8. Antibiotic resistance */
  Views.add('infection', function (spec, ctx) {
    var W = 600, H = 320, day = 0, foc = null, t = 0;
    var r = D.rng(41), B = [];
    for (var k = 0; k < 90; k++) B.push({ x: 40 + r() * 520, y: 60 + r() * 220, res: k === 37, born: 0 });
    function alive(b) { return b.res || day < 2; }
    var scene = {
      W: W, H: H,
      tick: function (dt) { t += dt; },
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          D.ground(c, 0, 0, W, H, C.tissue[0], C.tissue[1]);
          if (day >= 1) { c.fillStyle = C.drug; c.fillRect(0, 0, W, H); }
          B.forEach(function (b) {
            if (b.res) {
              var n = day >= 3 ? 1 + Math.min(40, Math.pow(2, day - 1)) : 1;
              for (var j = 0; j < n; j++) { var a = j * 2.4, rr = 7 * Math.sqrt(j); D.coccus(c, b.x + Math.cos(a) * rr, b.y + Math.sin(a) * rr, 5, C.bactRes, { ring: j === 0 && day < 3 }); }
            } else D.coccus(c, b.x, b.y, 5, alive(b) ? C.bact : '#6B7480', { alpha: alive(b) ? 1 : .5 });
          });
        });
      },
      labels: function () {
        return [{ id: 'w', text: 'bacteria in an infected wound', x: 120, y: H - 18, side: 'B' }];
      },
      read: function (pill) { pill('a', day === 0 ? 'none' : 'day ' + day, 'ok', 'Antibiotic:'); }
    };
    var V = MV({ scene: scene, aria: 'Bacteria in an infected wound. One has an allele for resistance. When the antibiotic is given, the others die and the resistant one survives and divides.',
      barLabel: 'The days', buttons: [['0', 'Before'], ['1', 'Antibiotic: day 1'], ['2', 'Day 2'], ['4', 'Day 4'], ['6', 'Day 6']],
      read: [['a', 'Antibiotic:']],
      key: { all: [['bact', 'bacterium, not resistant'], ['res', 'bacterium with the allele for resistance'], ['dead', 'killed by the antibiotic']],
             sets: [['bacterium, not resistant', 'bacterium with the allele for resistance', 'killed by the antibiotic']],
             now: function () { var a = ['bacterium with the allele for resistance']; if (day < 2) a.unshift('bacterium, not resistant'); if (day >= 2) a.push('killed by the antibiotic'); return a; } },
      onButton: function (id) { day = +id; V.press(id); V.names(); V.paint(); } });
    return {
      el: V.el, start: function () { V.start(); V.press('0'); }, stop: V.stop,
      say: 'One bacterium in millions has a mutation for resistance',
      credit: 'Staphylococcus aureus bacteria are spheres about 1 µm across; far more bacteria are in a real infection than are drawn.',
      focus: function (part) { foc = part; V.names(); V.paint(); }
    };
  });

  /* ======================================================================= 3. Genes, environment or both */
  Views.add('causes', function (spec, ctx) {
    var W = 600, H = 330, foc = null;
    var scene = {
      W: W, H: H, tick: function () {},
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          var g = c.createRadialGradient(150, 20, 10, 150, 20, 260); g.addColorStop(0, 'rgba(255,224,138,.4)'); g.addColorStop(1, 'rgba(255,224,138,0)');
          c.fillStyle = g; c.fillRect(0, 0, W / 2, H); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(W / 2, 0, W / 2, H);
          c.fillStyle = C.sun; c.beginPath(); c.arc(150, 26, 15, 0, TAU); c.fill();
          [[150, 230, 38, C.leaf], [450, 155, 28, '#5E8F5F']].forEach(function (q) { D.pot(c, q[0], 280, 70); D.plant(c, q[0], 278, q[1], q[2], { leaf: q[3] }); });
          /* the same genes: one strip of bases above each, identical */
          var lit = foc === 'genes' || foc === 'both';
          [60, 360].forEach(function (x) { c.globalAlpha = lit ? 1 : .45; D.baseTiles(c, 'ATGGCTTCAG', x, 300, 180, { single: true, h: 14 }); c.globalAlpha = 1; });
        });
      },
      labels: function () {
        return [{ id: 'l', text: 'bright light', x: 150, y: 26, side: 'T' }, { id: 's', text: 'shade', x: 450, y: 60, side: 'T' },
                { id: 'g', text: 'the same genes: cuttings of one plant', x: 300, y: 310, side: 'B' }];
      },
      read: function (pill) { pill('a', '34 cm', 'ok', 'In bright light:'); pill('b', '23 cm', 'ok', 'In shade:'); }
    };
    var V = MV({ scene: scene, aria: 'Two cuttings of one plant, with the same genes, grown in bright light and in shade. The one in bright light is taller.',
      read: [['a', 'In bright light:'], ['b', 'In shade:']] });
    return { el: V.el, start: function () { V.start(); }, stop: V.stop,
      say: 'The same genes, two environments, two heights',
      credit: 'The plants are drawn as symbols; the heights are an example, not a measured result.',
      focus: function (part) { foc = part; V.names(); V.paint(); } };
  });

  /* ======================================================================= 5. Where variation comes from */
  Views.add('sources', function (spec, ctx) {
    var W = 600, H = 330, foc = null;
    var PARTS = [['mut', 'mutation: new alleles', 150, 85], ['meiosis', 'meiosis: different gametes', 450, 85], ['mating', 'random mating', 150, 245], ['fert', 'random fertilisation', 450, 245]];
    /* random fertilisation (Daniel, 29 Nov 2026: "you don't really know what you're looking at"): four sperm cells, each with
       its own combination of alleles; any one of them fuses with the egg cell, a different one each time, so each zygote has a
       different new combination. Bands: gene 1 and gene 2, two alleles each */
    var t = 0, COMBO = [['#F06A5E', C.G], [C.Cb, C.G], ['#F06A5E', '#F9A8D4'], [C.Cb, '#F9A8D4']], ORD = [2, 0, 3, 1], EGG = [C.Cb, C.G];   /* gene 1: yellow or red; gene 2: green or pink */
    function rods(c, x, y, sp) {   /* the zygote's two genes: the egg cell's allele, then the sperm cell's, beside each other */
      [[EGG[0], sp[0]], [EGG[1], sp[1]]].forEach(function (g, i) {
        [[0, g[0]], [1, g[1]]].forEach(function (b) { c.fillStyle = b[1]; D.rr(c, x - 14 + i * 16 + b[0] * 7, y - 11, 6, 22, 3); c.fill(); });
      });
    }
    function fertPanel(c, x, y) {
      var cyc = Math.floor(t / 5), p = (t % 5) / 5, win = ORD[((cyc % 4) + 4) % 4], k = ease(seg(p, .12, .5)), ex = x + 4, ey = y - 6, zx = x + 88;
      /* the egg cell */
      c.fillStyle = 'rgba(251,146,60,.22)'; c.strokeStyle = C.mum; c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, 32, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(14,29,46,.55)'; c.beginPath(); c.arc(ex, ey, 14, 0, TAU); c.fill();
      c.fillStyle = EGG[0]; c.fillRect(ex - 7, ey - 8, 4, 16); c.fillStyle = EGG[1]; c.fillRect(ex + 3, ey - 8, 4, 16);
      D.text(c, 'egg cell', ex, ey - 42, { size: 10.5, color: C.ink, weight: 500 });
      /* the sperm cells, each genetically different */
      D.text(c, 'sperm cells', x - 88, y - 58, { size: 10.5, color: C.ink, weight: 500 });
      for (var j = 0; j < 4; j++) {
        var sx = x - 84, sy = y - 42 + j * 20, isWin = j === win, tx = isWin ? lerp(sx, ex - 36, k) : sx + 3 * Math.sin(t * 1.5 + j * 2), ty = isWin ? lerp(sy, ey, k) : sy + 2 * Math.sin(t * 2 + j);
        if (!(isWin && p > .62)) D.sperm(c, tx, ty, isWin ? Math.atan2(ey - sy, ex - 36 - sx) : 0, 1, COMBO[j], { w: 3 * Math.sin(t * 9 + j), hi: isWin && k > .05 });
      }
      /* the zygote, with a new combination each time */
      var za = clamp((p - .6) / .1), base = c.globalAlpha;
      if (za > 0) {
        c.globalAlpha = za * base;
        c.strokeStyle = C.net; c.lineWidth = 2; c.beginPath(); c.moveTo(ex + 37, ey); c.lineTo(zx - 34, ey); c.stroke();
        c.fillStyle = C.net; c.beginPath(); c.moveTo(zx - 28, ey); c.lineTo(zx - 36, ey - 5); c.lineTo(zx - 36, ey + 5); c.fill();
        c.fillStyle = 'rgba(190,220,245,.10)'; c.strokeStyle = C.net; c.lineWidth = 2; c.beginPath(); c.arc(zx, ey, 25, 0, TAU); c.fill(); c.stroke();
        rods(c, zx, ey, COMBO[win]);
        D.text(c, 'zygote', zx, ey - 36, { size: 10.5, color: C.ink, weight: 500 });
        c.globalAlpha = base;
      }
      if (document.documentElement.getAttribute('data-lab-tab') !== 'do') {   /* on Practise these two lines would answer a question (30 Nov 2026) */
        D.text(c, 'any one of many sperm cells can fuse with the egg', x, y + 42, { size: 10.5, color: C.ink, weight: 500 });
        D.text(c, 'each zygote has a new combination of alleles', x, y + 56, { size: 10.5, color: C.ink, weight: 500 });
      }
    }
    var scene = {
      W: W, H: H, tick: function (dt) { t += dt; },
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          PARTS.forEach(function (q) {
            var lit = !foc || foc === q[0], x = q[2], y = q[3];
            c.globalAlpha = lit ? 1 : .35;
            c.strokeStyle = lit && foc ? C.net : C.edge; c.lineWidth = lit && foc ? 2 : 1.2; D.rr(c, x - 135, y - 68, 270, 136, 12); c.stroke();
            if (q[0] === 'mut') D.baseTiles(c, 'GCTTCAGGA', x - 100, y - 30, 200, { h: 22, mark: 4 });
            if (q[0] === 'meiosis') { c.strokeStyle = C.edge; c.lineWidth = 1.2; c.beginPath(); c.arc(x - 70, y, 34, 0, TAU); c.stroke();
              D.rod(c, x - 80, y, 40, 7, C.mum); D.rod(c, x - 64, y, 40, 7, C.dad);
              [[x + 30, y - 28, C.mum], [x + 80, y - 28, C.dad], [x + 30, y + 28, C.dad], [x + 80, y + 28, C.mum]].forEach(function (g) { c.beginPath(); c.arc(g[0], g[1], 18, 0, TAU); c.stroke(); D.rod(c, g[0], g[1], 22, 6, g[2]); }); }
            if (q[0] === 'mating') { D.mouse(c, x - 60, y + 10, 16, C.sandyMouse); D.mouse(c, x + 60, y + 10, 16, C.darkMouse, { flip: 1 });
              c.strokeStyle = C.net; c.setLineDash([5, 5]); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 30, y - 10); c.lineTo(x + 30, y - 10); c.stroke(); c.setLineDash([]); }
            if (q[0] === 'fert') fertPanel(c, x, y);
            c.globalAlpha = 1;
          });
        });
      },
      labels: function () { return PARTS.map(function (q) { return { id: q[0], text: q[1], x: q[2], y: q[3] + (q[3] < 150 ? -68 : 68), side: q[3] < 150 ? 'T' : 'B' }; }); }
    };
    var V = MV({ scene: scene, aria: 'Four panels: a gene with one base changed (mutation), a cell making genetically different gametes (meiosis), two mice that may mate (random mating), and four genetically different sperm cells, one of which fuses with one egg cell to make a zygote with a new combination of alleles; a different sperm cell each time (random fertilisation).' });
    return { el: V.el, start: function () { if (V.isStill()) t = 4.2; V.start(); }, stop: V.stop,
      say: 'Four sources of genetic variation in a population',
      focus: function (part) { foc = PARTS.some(function (q) { return q[0] === part; }) ? part : null; V.names(); V.paint(); } };
  });

  /* ======================================================================= 9. Selective breeding */
  Views.add('cabbage', function (spec, ctx) {
    var W = 600, H = 330, gen = 0, foc = null;
    var Z = []; (function () { var r = D.rng(4); for (var i = 0; i < 40; i++) { var s = 0; for (var k = 0; k < 6; k++) s += r(); Z.push((s - 3) * 1.3); } })();
    var GX = 70, GY = 40, GW = 500, GH = 200, bins = 14, bw = GW / bins;
    var scene = {
      W: W, H: H, tick: function () {},
      draw: function (c) {
        D.frame(c, 0, 0, W, H, 16, function () {
          [0, gen].forEach(function (g, layer) {
            if (layer && !gen) return;
            var cnt = []; for (var j = 0; j < bins; j++) cnt.push(0);
            Z.forEach(function (z) { var w = 6 + .8 * g + .9 * z; cnt[Math.max(0, Math.min(bins - 1, Math.floor(w - 4)))]++; });
            cnt.forEach(function (n, j) { if (!n) return; var hh = GH * n / 16; c.fillStyle = layer || !gen ? C.cont : 'rgba(233,182,109,.28)'; c.fillRect(GX + j * bw, GY + GH - hh, bw, hh); c.strokeStyle = C.screen0; c.lineWidth = 1; c.strokeRect(GX + j * bw, GY + GH - hh, bw, hh); });
          });
          c.strokeStyle = C.dim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(GX, GY); c.lineTo(GX, GY + GH); c.lineTo(GX + GW, GY + GH); c.stroke();
          for (var v = 4; v <= 18; v += 2) D.text(c, String(v), GX + (v - 4) * bw, GY + GH + 14, { size: 12, color: C.dim, weight: 500 });
          D.text(c, 'leaf width / cm', GX + GW / 2, GY + GH + 36, { size: 13 });
          c.save(); c.translate(GX - 34, GY + GH / 2); c.rotate(-Math.PI / 2); D.text(c, 'number of plants', 0, 0, { size: 13 }); c.restore();
        });
      },
      labels: function () { return gen ? [{ id: 'w', text: 'the wild plants', x: GX + bw * 2, y: GY + GH - 40, side: 'T' }, { id: 'b', text: 'after ' + gen + ' generations of breeding', x: GX + bw * (2 + .8 * gen), y: GY + GH - 20, side: 'T' }] : [{ id: 'w', text: 'the wild plants: a range of leaf widths', x: GX + bw * 2, y: GY + GH - 40, side: 'T' }]; },
      read: function (pill) { pill('a', (6 + .8 * gen).toFixed(1) + ' cm', 'ok', 'Mean leaf width:'); pill('n', String(gen), 'warn', 'Generations:'); }
    };
    var V = MV({ scene: scene, aria: 'A histogram of the leaf width of 40 wild cabbage plants. After each generation of choosing the plants with the widest leaves, the whole histogram moves to the right.',
      barLabel: 'Generations of breeding', buttons: [['0', 'Wild'], ['3', '3 generations'], ['6', '6 generations'], ['10', '10 generations']],
      read: [['a', 'Mean leaf width:'], ['n', 'Generations:']],
      onButton: function (id) { gen = +id; V.press(id); V.names(); V.paint(); } });
    return { el: V.el, start: function () { V.start(); V.press(String(gen)); }, stop: V.stop,
      say: 'Breeding for wide leaves moves the whole range',
      credit: 'An example: the numbers show the idea, not measured plants.',
      focus: function (part) { foc = part; if (part === 'many' && !gen) { gen = 10; V.press('10'); } V.names(); V.paint(); } };
  });

  /* ======================================================================= 10. Plot variation in R: the plots R draws */
  Views.add('rplot', function (spec, ctx) {
    /* Daniel, 29 Nov 2026: "show immediately the plot that is run by the code on the left … so that you don't have to scroll
       down … make it very clear with a little message that's saying this plot is what the code … in the dark box does". The R box
       (w-var.js rconsole) sends R's own graph here (the event 'vw-rplot'); a strip at the top says where it comes from. */
    var W = 600, H = 366, TOP = 34, mode = 'hist', mine = null, count = 0;
    var heights = CLASS.map(function (p) { return p.h; });
    function drawHist(c) {
      var GX = 80, GY = 40, GW = 470, GH = 210;
      c.strokeStyle = '#000'; c.lineWidth = 1.2; c.font = '13px Arial, sans-serif'; c.fillStyle = '#000'; c.textAlign = 'center';
      var br = [140, 145, 150, 155, 160, 165, 170], cnt = [0, 0, 0, 0, 0, 0];
      heights.forEach(function (h) { for (var i = 0; i < 6; i++) if (h > br[i] - (i ? 0 : 1) && h <= br[i + 1]) { cnt[i]++; break; } });
      var bw = GW / 6;
      c.textAlign = 'right'; [0, 2, 4, 6, 8, 10, 12].forEach(function (v) { var yy = GY + GH - GH * v / 14; c.fillText(String(v), GX - 10, yy + 4); c.beginPath(); c.moveTo(GX - 6, yy); c.lineTo(GX - 2, yy); c.stroke(); });
      c.save(); c.translate(GX - 42, GY + GH / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('Frequency', 0, 0); c.restore(); c.textAlign = 'center';
      cnt.forEach(function (n, k) { var hh = GH * n / 14; c.fillStyle = '#D3D3D3'; c.fillRect(GX + k * bw, GY + GH - hh, bw, hh); c.strokeRect(GX + k * bw, GY + GH - hh, bw, hh); });
      c.fillStyle = '#000'; br.forEach(function (b, k) { c.fillText(String(b), GX + k * bw, GY + GH + 18); });
      c.fillText('height_cm', GX + GW / 2, GY + GH + 42); c.font = 'bold 14px Arial, sans-serif'; c.fillText('Histogram of height_cm', GX + GW / 2, 22);
    }
    function drawBox(c) {
      var GX = 80, GY = 40, GW = 470, GH = 210;
      c.strokeStyle = '#000'; c.lineWidth = 1.2; c.font = '13px Arial, sans-serif'; c.fillStyle = '#000';
      var s = heights.slice().sort(function (a, b) { return a - b; }), q = function (p) { var k = (s.length - 1) * p, f = Math.floor(k); return s[f] + (s[Math.min(s.length - 1, f + 1)] - s[f]) * (k - f); };
      var y = function (v) { return GY + GH - GH * (v - 135) / 35; }, cx = GX + GW / 2;
      c.strokeRect(cx - 70, y(q(.75)), 140, y(q(.25)) - y(q(.75)));
      c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 70, y(q(.5))); c.lineTo(cx + 70, y(q(.5))); c.stroke(); c.lineWidth = 1.2;
      c.setLineDash([5, 4]); c.beginPath(); c.moveTo(cx, y(q(.75))); c.lineTo(cx, y(s[s.length - 1])); c.moveTo(cx, y(q(.25))); c.lineTo(cx, y(s[0])); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(cx - 35, y(s[s.length - 1])); c.lineTo(cx + 35, y(s[s.length - 1])); c.moveTo(cx - 35, y(s[0])); c.lineTo(cx + 35, y(s[0])); c.stroke();
      c.textAlign = 'right'; [140, 150, 160, 170].forEach(function (v) { c.fillText(String(v), GX - 8, y(v) + 4); });
      c.textAlign = 'center'; c.font = 'bold 14px Arial, sans-serif'; c.fillText('boxplot(height_cm)', cx, 22);
    }
    /* the graph itself, on a white page of w × h */
    function page(c, w, h) {
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h);
      if (mode === 'mine' && mine) { var k = Math.min(w / mine.width, h / mine.height), iw = mine.width * k, ih = mine.height * k; c.drawImage(mine, (w - iw) / 2, (h - ih) / 2, iw, ih); return; }
      if (mode === 'mine') { c.fillStyle = '#333'; c.font = '15px Arial, sans-serif'; c.textAlign = 'center'; c.fillText('Press \u25B6 Run in R: your graph appears here.', w / 2, h / 2); return; }
      c.save(); c.scale(w / 600, h / 330); if (mode === 'hist') drawHist(c); else drawBox(c); c.restore();
    }
    var scene = {
      W: W, H: H, tick: function () {},
      draw: function (c) {
        c.save(); D.rr(c, 0, 0, W, H, 14); c.clip();
        c.fillStyle = '#0E1D2E'; c.fillRect(0, 0, W, TOP);
        var msg = mode === 'mine' ? (mine ? (count > 1 ? 'Your graph: the last of the ' + count + ' that your code drew' : 'Your graph: what the code in the dark box draws') : 'Your graph will be here: press Run in R')
          : (mode === 'hist' ? 'The class, drawn by hist(height_cm)' : 'The class, drawn by boxplot(height_cm)');
        D.text(c, msg, W / 2, TOP / 2 + 1, { size: 14, color: C.ink, weight: 600 });
        c.save(); c.translate(0, TOP); page(c, W, H - TOP); c.restore();
        c.restore();
      },
      labels: function () { return []; }
    };
    var V = MV({ scene: scene, aria: 'The graph that R draws for the code in the dark box: the class as a histogram, as a box-and-whisker plot, or your own graph after Run in R.',
      barLabel: 'Which graph', buttons: [['mine', 'Your graph'], ['hist', 'Histogram'], ['box', 'Box plot (IB)'], ['save', 'Save this graph', 'memv__btn--act']],
      onButton: function (id) {
        if (id === 'save') { saveIt(); return; }
        mode = id; V.press(id); V.paint();
      } });
    function saveIt() {
      var cv = document.createElement('canvas'), sc = 2; cv.width = 600 * sc; cv.height = 332 * sc;
      var g = cv.getContext('2d'); g.scale(sc, sc); page(g, 600, 332);
      cv.toBlob(function (b) { if (!b) return; var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = 'my-graph.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png');
    }
    V.press(mode);
    /* R's graph arrives: show it at once */
    window.addEventListener('vw-rplot', function (e) {
      var im = e.detail && e.detail.images || []; if (!im.length) return;
      mine = im[im.length - 1]; count = im.length; mode = 'mine'; V.press('mine'); V.paint();
    });
    /* with the IB lines switched off, the box plot button goes too (css), and the picture goes back to the histogram */
    if (window.MutationObserver) new MutationObserver(function () {
      if (document.documentElement.classList.contains('no-extras') && mode === 'box') { mode = 'hist'; V.press('hist'); V.paint(); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return { el: V.el, start: function () { V.start(); V.press(mode); }, stop: V.stop,
      say: 'The graph that the code in the dark box draws',
      credit: 'The histogram and the box plot are drawn here as R draws them; after Run in R, the picture is R\u2019s own.',
      /* a card opens or shuts: the pupil's own graph, once drawn, stays */
      focus: function (part) { if (!mine) { if (part === 'box') { mode = 'box'; V.press('box'); } else if (part === 'hist' || part === 'describe') { mode = 'hist'; V.press('hist'); } } V.paint(); } };
  });

})(window);
