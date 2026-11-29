/* ============================================================
   w-var.js — the Variation Lab's step animations (films) and its own widgets.

   Each step's words are in parts with their level (the Inheritance Lab's rule): IGCSE lines first; IB lines name their
   statement of the IB Biology guide (2025) in a comment; Beyond lines are in neither syllabus.
   Every film is worked out from its own clock, so any moment can be drawn on demand (seek), and with Reduce motion each
   step shows one still that holds every name the moving step shows.
   ============================================================ */
(function (global) {
  'use strict';
  var L = global.CircLearn, K = global.WKit, D = global.VarDraw, Film = global.MemFilm;
  if (!L || !K || !D || !Film) return;
  var C = D.C, seg = D.seg, ease = D.ease, lerp = D.lerp, clamp = D.clamp, TAU = D.TAU;

  /* a film's scene from its size and two functions of its own time */
  function scene(W, H, draw, labels, read) {
    var t = 0;
    return { W: W, H: H, seek: function (x) { t = x; }, to: function (x) { t = x; }, idle: function () {},
      draw: function (c, tt) { draw(c, tt == null ? t : tt); }, labels: function (tt) { return labels(tt == null ? t : tt); },
      read: read ? function (tt, pill) { read(tt == null ? t : tt, pill); } : undefined };
  }
  function axes(c, x, y, w, h, xl, yl, ymax, step, a) {
    c.save(); c.globalAlpha *= a == null ? 1 : a;
    c.strokeStyle = C.dim; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.lineTo(x + w, y + h); c.stroke();
    for (var v = 0; v <= ymax; v += step) {
      var yy = y + h - h * v / ymax;
      c.strokeStyle = C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke();
      D.text(c, String(v), x - 8, yy, { size: 12, color: C.dim, align: 'right', weight: 500 });
    }
    D.text(c, xl, x + w / 2, y + h + 38, { size: 13, color: C.ink, weight: 600 });
    c.save(); c.translate(x - 34, y + h / 2); c.rotate(-Math.PI / 2); D.text(c, yl, 0, 0, { size: 13, color: C.ink, weight: 600 }); c.restore();
    c.restore();
  }

  /* ==================================================================================== 2. From a class to a graph */
  L.add('graphfilm', Film({
    title: 'From a class to a graph',
    aria: 'Twenty-nine students in a row are measured one by one. Each height drops into a class of 5 cm, and the classes stack into bars that touch: a histogram. Then the same students are grouped by blood group into four separate bars with gaps between them: a bar chart.',
    key: [['girl', 'a student'], ['cont', 'continuous: height', [1, 2]], ['disc', 'discontinuous: blood group', [3]]],
    M: [0, 6, 12, 17, 23],
    steps: [
      { t: 0, h: 'Measure each student', p: [['ig', 'Each student’s height is **measured**, in cm (its **unit**), the same way each time. Height varies over a **range** between **two extremes**: here 140 cm and 166 cm.']] },
      { t: 6, h: 'Classes of equal width', p: [['ig', 'Each height goes into a **class** of equal width: 140–144 cm, 145–149 cm, and so on. Each square is one student.']] },
      { t: 12, h: 'A histogram', p: [['ig', 'The histogram of a continuous feature.', 'card'],
                                     /* IB D3.2.14: measures of central tendency for a continuous variable */
                                     ['ib', 'IB Biology also gives the **median** (the middle value) and the **mode** (the most common class) of a continuous variable.']] },
      { t: 17, h: 'A bar chart', p: [['ig', 'Blood group has **no unit**: each student is **sorted** into one of four groups, and the students in each group are **counted**.'], ['ig', 'The bar chart of a discontinuous feature.', 'card']] }
    ],
    make: function () {
      var W = 600, H = 380, CL = D.CLASS, OR = D.ORDER, N = OR.length;
      var FEET = 112, KP = .52;                      /* the line-up: feet at y 112, 0.52 units per cm */
      var GX = 74, GY = 168, GW = 500, GH = 156, YMAX = 12, cellH = GH / YMAX;
      var bw = GW / D.CLASSES.length, slot = GW / D.GROUPS.length, gw = slot * .56;
      function home(j) { return 22 + (W - 44) * (j + .5) / N; }
      /* where student j's square is: in the line-up (at its feet), in its class's stack, or in its blood group's stack */
      function inClass(p) { return [GX + p.bin * bw + 3, GY + GH - (p.binAt + 1) * cellH, bw - 6, cellH]; }
      function inGroup(p) { var g = D.GROUPS.indexOf(p.blood); return [GX + slot * g + (slot - gw) / 2, GY + GH - (p.grpAt + 1) * cellH, gw, cellH]; }
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          /* step 0: the line-up, each height appearing in turn */
          var lineA = 1 - .55 * seg(t, 6, 7);   /* the class stays in view, dimmed: the graph is made from it */
          OR.forEach(function (ix, j) {
            var p = CL[ix], x = home(j), hh = p.h * KP, shown = seg(t, .4 + j * .17, .7 + j * .17);
            D.person(c, x, FEET, hh, p.g === 'girl' ? C.girl : C.boy, { alpha: lineA });
            if (shown > 0 && t < 6.5) D.text(c, String(p.h), x, FEET + 12, { size: 10.5, color: C.net, weight: 600 });
          });
          /* the graph */
          var axA = seg(t, 5.6, 6.6), cont = t < 17;
          if (axA > 0) {
            if (cont || t < 17.6) {
              axes(c, GX, GY, GW, GH, 'height / cm', 'number of students', YMAX, 2, cont ? axA : 1 - seg(t, 17, 17.6));
              D.CLASSES.forEach(function (q, i) { c.globalAlpha = (cont ? axA : 1 - seg(t, 17, 17.6)); D.text(c, q[0] + '–' + q[1], GX + i * bw + bw / 2, GY + GH + 15, { size: 11.5, color: C.ink, weight: 500 }); c.globalAlpha = 1; });
            }
            if (t >= 17) {
              var a2 = seg(t, 17.2, 18.2);
              axes(c, GX, GY, GW, GH, 'ABO blood group', 'number of students', YMAX, 2, a2);
              D.GROUPS.forEach(function (g, i) { c.globalAlpha = a2; D.text(c, g, GX + slot * i + slot / 2, GY + GH + 15, { size: 13, color: C.ink }); c.globalAlpha = 1; });
            }
          }
          /* the squares: from the feet into the classes (step 1), joined into bars (step 2), into the groups (step 3) */
          var join = seg(t, 12.2, 13.6);
          OR.forEach(function (ix, j) {
            var p = CL[ix], go = ease(seg(t, 6.3 + j * .13, 7.6 + j * .13));
            if (go <= 0) return;
            var a = [home(j) - 7, FEET - 14, 14, 14], b = inClass(p), g = inGroup(p), k2 = ease(seg(t, 17.6 + j * .08, 19.2 + j * .08));
            var r = [lerp(a[0], b[0], go), lerp(a[1], b[1], go), lerp(a[2], b[2], go), lerp(a[3], b[3], go)];
            if (k2 > 0) r = [lerp(b[0], g[0], k2), lerp(b[1], g[1], k2), lerp(b[2], g[2], k2), lerp(b[3], g[3], k2)];
            /* in step 2 the squares close up: each class becomes one bar, touching its neighbours */
            /* once joined (end of step 2) or regrouped (end of step 3), the squares of a bar are one solid bar: no stripes */
            var settled = k2 >= 1 ? 1 : (k2 > 0 ? 0 : join);
            var gap = settled >= 1 ? -.6 : 1.6 * (1 - join) * (1 - k2) + 1.6 * clamp(k2) * (k2 < 1 ? 1 : 0), wide = 3 * join * (1 - k2);
            c.fillStyle = k2 > .5 ? C.disc : C.cont;
            c.fillRect(r[0] - wide, r[1] + gap / 2, r[2] + 2 * wide, r[3] - gap);
          });
          if (join > 0 && t < 17.6) {
            /* each bar's outline, so the bars read as touching bars, not stacked squares */
            var hist = D.CLASSES.map(function () { return 0; }); CL.forEach(function (p) { hist[p.bin]++; });
            c.strokeStyle = 'rgba(14,29,46,' + (join * (1 - seg(t, 17, 17.6))).toFixed(3) + ')'; c.lineWidth = 1.6;
            hist.forEach(function (n, i) { c.strokeRect(GX + i * bw, GY + GH - n * cellH, bw, n * cellH); });
          }
        });
      }
      function labels(t) {
        var it = [];
        if (t < 6) it.push({ id: 'cl', text: 'the class: 29 students', x: 120, y: 20, side: 'T' });
        if (t >= 6 && t < 12) it.push({ id: 'w', text: 'classes of equal width: 5 cm', x: GX + bw * 1, y: GY + GH, side: 'B' });
        if (t >= 12 && t < 17) {
          it.push({ id: 't', text: 'bars touch', x: GX + bw * 2, y: GY + GH - 12 * cellH + 14, side: 'T' });
          it.push({ id: 'e1', text: 'an extreme', x: GX + bw * .5, y: GY + GH - 4 * cellH + 8, side: 'T' });
          it.push({ id: 'e2', text: 'the other extreme', x: GX + bw * 5.5, y: GY + GH - cellH + 4, side: 'T' });
        }
        if (t >= 17) {
          it.push({ id: 'gp', text: 'gaps: nothing between two groups', x: GX + slot * 2, y: GY + GH - 4, side: 'B' });
          it.push({ id: 'lm', text: 'a limited number of groups', x: GX + slot * .5, y: GY + GH - 10 * cellH + 10, side: 'T' });
        }
        return it;
      }
      return scene(W, H, draw, labels);
    }
  }));

  /* ==================================================================================== 3. One plant, two places */
  L.add('cuttingfilm', Film({
    title: 'One plant, two places',
    aria: 'Two cuttings are taken from one plant, so they have the same genes. One grows in a pot in bright light, the other in shade. After some weeks the cutting in bright light is taller and has more and larger leaves.',
    key: [['leafy', 'the plant and its cuttings'], ['sun', 'bright light', [1, 2]]],
    M: [0, 5, 11, 17],
    steps: [
      { t: 0, h: 'Two cuttings, the same genes', p: [['ig', 'Two cuttings are cut from one plant. A cutting grows by mitosis, so both have the **same genes** as the plant.']] },
      { t: 5, h: 'Two environments', p: [['ig', 'One cutting grows in bright light, the other in shade. Water, soil and temperature are kept the same.']] },
      { t: 11, h: 'Different heights', p: [['ig', 'With the same genes, the difference in height is caused by the **environment**: here, light.'],
                                           ['ig', 'In a population, height varies because of genes **and** the environment: continuous variation.']] }
    ],
    make: function () {
      var W = 600, H = 360;
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          var split = ease(seg(t, 5, 7)), grow = ease(seg(t, 6.5, 14));
          /* the light on the left, the shade on the right */
          if (split > 0) {
            var g = c.createRadialGradient(150, 20, 10, 150, 20, 260); g.addColorStop(0, 'rgba(255,224,138,' + (.45 * split).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,224,138,0)');
            c.fillStyle = g; c.fillRect(0, 0, W / 2, H);
            c.fillStyle = 'rgba(0,0,0,' + (.35 * split).toFixed(3) + ')'; c.fillRect(W / 2, 0, W / 2, H);
            c.fillStyle = 'rgba(255,224,138,' + split.toFixed(3) + ')'; c.beginPath(); c.arc(150, 26, 16, 0, TAU); c.fill();
            c.strokeStyle = 'rgba(200,215,230,.25)'; c.lineWidth = 1; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); c.setLineDash([]);
          }
          if (t < 5.6) {
            /* the parent plant, and the two cuttings taken from it */
            var a = 1 - seg(t, 5, 5.6);
            D.plant(c, W / 2, 300, 200, 40, { alpha: a });
            var cut = ease(seg(t, 1.2, 3.4));
            [-1, 1].forEach(function (d) { D.plant(c, W / 2 + d * (40 + 110 * cut), 300 - 120 * (1 - cut), 60, 20, { alpha: a }); });
          }
          /* the two cuttings in their pots */
          if (t >= 5) {
            var xs = [150, 450];
            xs.forEach(function (x, i) {
              var hh = 60 + (i === 0 ? 170 : 95) * grow, lw = 20 + (i === 0 ? 18 : 8) * grow;
              D.pot(c, x, 300, 70);
              D.plant(c, x, 298, hh, lw, { alpha: seg(t, 5, 5.8), leaf: i === 0 ? C.leaf : '#5E8F5F' });
            });
          }
        });
      }
      function labels(t) {
        var it = [];
        if (t < 5) it.push({ id: 'p', text: 'one plant', x: 300, y: 110, side: 'T' }, { id: 'c', text: 'two cuttings: the same genes', x: 190, y: 250, side: 'B' });
        else { it.push({ id: 'l', text: 'bright light', x: 150, y: 30, side: 'T' }, { id: 's', text: 'shade', x: 450, y: 80, side: 'T' }); }
        if (t >= 11) it.push({ id: 'd', text: 'the same genes, different heights', x: 300, y: 300, side: 'B' });
        return it;
      }
      return scene(W, H, draw, labels);
    }
  }));

  /* ==================================================================================== 4. A new allele, step by step */
  var GENE = 'ATGGCTTCAGGAACCTGATAG';
  L.add('mutationfilm', Film({
    title: 'A new allele, step by step',
    aria: 'A length of DNA from one gene, its bases paired. The DNA is copied: its two strands separate and new bases pair with each. In one new strand, one base is copied wrongly. The new copy has a different base sequence: a new allele. Then ionising radiation and a chemical raise the rate of mutation, and changes appear at random places.',
    key: [['bases', 'bases: A pairs with T, G pairs with C', null, 'ATGC'], ['newbase', 'a changed base', [1, 2, 3]], ['ray', 'ionising radiation', [3]]],
    M: [0, 5, 12, 17, 24],
    steps: [
      { t: 0, h: 'A gene is a sequence of bases', p: [['ig', 'A **gene** is a length of DNA. Its bases are in a **sequence**: A pairs with T, and G pairs with C.']] },
      { t: 5, h: 'One base copied wrongly', p: [['ig', 'The base sequence copied.', 'card'],
                                                 /* IB D1.3.4: errors in DNA replication or repair */
                                                 ['ib', 'IB Biology: errors in **DNA replication** or repair are one cause of gene mutation.']] },
      { t: 12, h: 'A new allele', p: [/* Daniel, 30 Nov 2026 ("Yes, add it"): the film shows T opposite C, then the new allele with T and A; this says why */
                                       ['ig', 'When the strand with the wrong base, T, is copied, **A pairs with the T**. So the new allele has T with A, where the old allele has G with C.'],
                                       ['ig', 'The new copy has a different base sequence: a **new allele** of the gene. This change in the **sequence of bases** in the DNA is a **gene mutation**.'],
                                       /* IB D1.3.1, D1.3.2 */
                                       ['ib', 'One base replaced by another is a **substitution**. It may change one amino acid of the protein, or none.']] },
      { t: 17, h: 'Mutagens raise the rate', p: [['ig', 'The named causes.', 'card'],
                                                  ['ig', 'In the picture the rays change bases at **random places**. With a mutagen, changes happen **more often**: the **rate** of mutation is higher.'],
                                                  /* IB D1.3.5: randomness */
                                                  ['ib', 'Mutations happen **at random places**: no mechanism makes a chosen base change to give a useful feature.'],
                                                  ['bey', '**Ultraviolet light** in sunlight also causes mutations, in the cells of the skin.']] }
    ],
    make: function () {
      var W = 600, H = 340, n = GENE.length, X0 = 36, WW = W - 72, tw = WW / n, TH = 26, AT = 9;
      var comp = GENE.split('').map(function (b) { return D.PAIR[b]; }).join('');
      /* a strand that is still being copied is as long as its bases: each new base stands opposite the base it pairs with */
      function strand(c, seq, y, o) { D.baseTiles(c, seq, X0, y, tw * seq.length, Object.assign({ single: true, h: TH }, o || {})); }
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          var open = ease(seg(t, 5.3, 7)), fill = seg(t, 7, 10.5);
          if (t < 12) {
            /* the parent DNA: the top strand rises, the bottom strand falls; new bases pair with each */
            var yTop = 120 - 50 * open, yBot = 120 + TH + 3 + 50 * open;
            strand(c, GENE, yTop); strand(c, comp, yBot);
            if (open > .9) {
              var k = Math.floor(fill * n);
              var newBot = comp.slice(0, k), newTop = GENE.slice(0, k);
              /* each old strand gets a new partner; in the copy below, one base is put in wrongly: T, where G pairs with C */
              var wrong = GENE.slice(0, AT) + 'T' + GENE.slice(AT + 1);
              if (k > 0) strand(c, newBot, yTop + TH + 3);
              if (k > 0) strand(c, wrong.slice(0, k), yBot - TH - 3);
              /* the ring holds the wrong base and the base it was put opposite; its label stands under the ring */
              if (k > AT) { c.strokeStyle = C.white; c.lineWidth = 2.4; D.rr(c, X0 + tw * AT - 1, yBot - TH - 6, tw + 2, 2 * TH + 9, 5); c.stroke(); }
            }
          } else {
            /* the two copies: the old allele above, the new allele below */
            var a = seg(t, 12, 13);
            var newSeq = GENE.slice(0, AT) + 'T' + GENE.slice(AT + 1);
            /* the old allele, dimmed; in step 4 it makes room for the rays */
            c.globalAlpha = (.55 + .45 * (1 - a)) * (1 - seg(t, 17, 17.8));
            D.baseTiles(c, GENE, X0, 52, WW, { h: TH });
            c.globalAlpha = 1;
            /* mutagens: rays (yellow, never violet: violet is extension), and more changes at random places. Each ray that reaches a
               base changes it, so the bases themselves change (Daniel, 29 Nov 2026: "you don't see any changes happening") */
            var hits = [3, 15, 18], MUT = { A: 'C', G: 'A', T: 'G', C: 'T' }, seq3 = newSeq.split(''), nMut = 0;
            for (var h = 0; h < 3; h++) if (t > 18.4 + h * .9) { seq3[hits[h]] = MUT[seq3[hits[h]]]; nMut++; }
            seq3 = seq3.join('');
            D.baseTiles(c, seq3, X0, 190, WW, { h: TH, mark: AT });
            if (t >= 17) {
              c.strokeStyle = 'rgba(255,226,120,.95)'; c.lineWidth = 2.2;
              for (var q = 0; q < 3; q++) {
                /* each ray comes down from above and ends on the base it changes */
                var x = X0 + tw * (hits[q] + .5), reach = ease(seg(t, 17.6 + q * .9, 18.4 + q * .9)), yEnd = lerp(20, 184, reach);
                if (reach > 0) { c.beginPath(); for (var s = 0; s <= 1; s += .04) { var yy = lerp(20, yEnd, s); c[s ? 'lineTo' : 'moveTo'](x + Math.sin(s * 26 - t * 4) * 5, yy); } c.stroke(); }
                if (t > 18.4 + q * .9) { c.strokeStyle = C.white; c.lineWidth = 2.4; D.rr(c, X0 + tw * hits[q] - 1, 187, tw + 2, 2 * TH + 9, 5); c.stroke(); c.strokeStyle = 'rgba(255,226,120,.95)'; c.lineWidth = 2.2; }
              }
              D.text(c, 'bases changed by the rays: ' + nMut, 130, 24, { size: 13, color: C.ink });
            }
          }
        });
      }
      function labels(t) {
        var it = [];
        if (t < 5) it.push({ id: 'g', text: 'one gene: a length of DNA', x: 150, y: 120, side: 'T' });
        if (t >= 5 && t < 12) {
          it.push({ id: 'o', text: 'the old strands separate', x: 120, y: 120 - 50 * ease(seg(t, 5.3, 7)), side: 'T' });
          if (t > 9) it.push({ id: 'w', text: 'copied wrongly: T,\u00a0not\u00a0G', x: X0 + tw * (AT + .5), y: 120 + 2 * TH + 3 + 50 + 4, side: 'B' });
        }
        if (t >= 12 && t < 17) it.push({ id: 'oa', text: 'the old allele', x: 120, y: 52, side: 'T' });
        if (t >= 12) it.push({ id: 'na', text: t < 17 ? 'the new allele: one base changed' : 'more changes, at random places', x: X0 + tw * (AT + .5), y: 250, side: 'B' });
        if (t >= 18) it.push({ id: 'ir', text: 'ionising radiation', x: X0 + tw * 15.5, y: 60, side: 'T' });
        return it;
      }
      return scene(W, H, draw, labels);
    }
  }));

  /* ==================================================================================== 5. Why every child is different */
  L.add('sourcesfilm', Film({
    title: 'Why every child is different',
    aria: 'A mother and a father each have two pairs of chromosomes, each chromosome carrying an allele. A mutation forms a new allele in the father. Meiosis gives each gamete one chromosome from each pair, in different combinations. In the population any two may mate, and any one of many sperm cells may fertilise the egg cell, so the zygote has a new combination of alleles.',
    key: [['mum', 'chromosome from the mother', [0, 1, 3]], ['dad', 'chromosome from the father', [0, 1, 3]], ['newbase', 'a new allele', [0, 1, 3]], ['sandy', 'mouse with sandy fur', [2]], ['darkm', 'mouse with dark fur', [2]]],
    M: [0, 5, 11, 16, 22],
    steps: [
      { t: 0, h: 'Mutation', p: [['ig', 'Mutation.', 'card']] },
      { t: 5, h: 'Meiosis', p: [['ig', 'Meiosis.', 'card'],
                                 /* IB D2.1.11: random orientation of bivalents and crossing over */
                                 ['ib', 'IB Biology: the pairs line up in a **random orientation** in meiosis, and **crossing over** swaps parts of the two chromosomes of a pair.']] },
      { t: 11, h: 'Random mating', p: [['ig', 'Random mating.', 'card']] },
      { t: 16, h: 'Random fertilisation', p: [['ig', 'Random fertilisation.', 'card']] }
    ],
    make: function () {
      var W = 600, H = 360;
      /* a parent's nucleus: two pairs (a long pair, a short pair); each chromosome one rod with an allele band */
      function nucleus(c, x, y, col, o) {
        o = o || {};
        c.fillStyle = 'rgba(190,220,245,.07)'; c.strokeStyle = C.edge; c.lineWidth = 1.4;
        c.beginPath(); c.arc(x, y, 52, 0, TAU); c.fill(); c.stroke();
        D.rod(c, x - 22, y - 4, 64, 9, col[0], .3, o.mutA ? C.white : C.Cb);
        D.rod(c, x - 8, y - 4, 64, 9, col[1], .3, C.Cb);
        D.rod(c, x + 12, y + 2, 38, 9, col[0], .6, C.G);
        D.rod(c, x + 26, y + 2, 38, 9, col[1], .6, C.G);
      }
      var MUM = [C.mum, '#C2410C'], DAD = [C.dad, '#0E7490'];
      var SPB = [['#F06A5E', C.G], [C.Cb, C.G], ['#F06A5E', '#F9A8D4'], [C.Cb, '#F9A8D4']];   /* sperm cells' alleles: gene 1 (yellow or red), gene 2 (green or pink) */
      function gamete(c, x, y, a, b, mut) {
        c.fillStyle = 'rgba(190,220,245,.08)'; c.strokeStyle = C.edge; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill(); c.stroke();
        D.rod(c, x - 7, y, 30, 7, a, .3, mut ? C.white : C.Cb); D.rod(c, x + 8, y + 3, 18, 7, b, .6, C.G);
      }
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          var mut = t > 2.2;
          if (t < 11) {
            nucleus(c, 150, 100, MUM); nucleus(c, 450, 100, DAD, { mutA: mut });
            if (t < 5 && mut) { c.strokeStyle = C.white; c.lineWidth = 2; c.beginPath(); c.arc(428, 85, 13, 0, TAU); c.stroke(); }
            var g = seg(t, 5.5, 8);
            if (g > 0) {
              c.globalAlpha = g;
              /* four gametes from each parent, each with one of each pair, in different combinations */
              [[MUM[0], MUM[0]], [MUM[0], MUM[1]], [MUM[1], MUM[0]], [MUM[1], MUM[1]]].forEach(function (q, i) { gamete(c, 60 + i * 62, 250, q[0], q[1]); });
              [[DAD[0], DAD[0]], [DAD[0], DAD[1]], [DAD[1], DAD[0]], [DAD[1], DAD[1]]].forEach(function (q, i) { gamete(c, 360 + i * 62, 250, q[0], q[1], q[0] === DAD[0]); });
              c.globalAlpha = 1;
            }
          } else if (t < 16) {
            /* a population: any two may mate */
            /* a population of rock pocket mice, the station's own animal: any two may mate, so the pairs change */
            var r = D.rng(3), P = [];
            for (var i = 0; i < 14; i++) P.push([70 + (i % 7) * 76, 120 + Math.floor(i / 7) * 130 + (i % 2) * 20, r() < .5]);
            P.forEach(function (q) { D.mouse(c, q[0], q[1], 14, q[2] ? C.darkMouse : C.sandyMouse); if (q[2]) { c.strokeStyle = 'rgba(220,205,190,.5)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(q[0] + 3, q[1], 19, 11, 0, 0, TAU); c.stroke(); } });
            var PAIRS = [[0, 9], [3, 12], [5, 8], [1, 11], [6, 10]];
            var pr = Math.min(PAIRS.length - 1, Math.floor((t - 11) / 1.0)), A = P[PAIRS[pr][0]], B = P[PAIRS[pr][1]];
            c.strokeStyle = C.net; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(A[0], A[1] - 16); c.lineTo(B[0], B[1] - 16); c.stroke(); c.setLineDash([]);
          } else {
            /* many sperm cells, one egg cell: any one may fertilise it */
            var ex = 420, ey = 180;
            c.fillStyle = 'rgba(251,146,60,.25)'; c.strokeStyle = C.mum; c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, 70, 0, TAU); c.fill(); c.stroke();
            var k = ease(seg(t, 17, 20)), win = 4;
            for (var j = 0; j < 9; j++) {
              var sx = 60 + (j % 3) * 50, sy = 90 + Math.floor(j / 3) * 90, tx = j === win ? lerp(sx, ex - 66, k) : sx + 20 * k, ty = j === win ? lerp(sy, ey, k) : sy;
              /* each sperm cell carries its own combination of alleles (two bands: gene 1, gene 2); the one that fuses gives its
                 bands to the zygote (29 Nov 2026) */
              if (!(j === win && k >= 1)) D.sperm(c, tx, ty, j === win ? Math.atan2(ey - sy, ex - sx) * (1 - k) : 0, 1.15, SPB[j % 4], { w: Math.sin(t * 8 + j) * 4, hi: j === win && k > 0 });
            }
            if (k >= 1) {
              /* the zygote: one of each pair from each parent: the egg cell's chromosomes and the winning sperm cell's */
              D.rod(c, ex - 22, ey - 4, 56, 9, MUM[0], .3, C.Cb); D.rod(c, ex - 8, ey - 4, 56, 9, DAD[0], .3, SPB[win % 4][0]);
              D.rod(c, ex + 12, ey + 4, 34, 9, MUM[1], .6, C.G); D.rod(c, ex + 26, ey + 4, 34, 9, DAD[1], .6, SPB[win % 4][1]);
            }
          }
        });
      }
      function labels(t) {
        var it = [];
        if (t < 11) { it.push({ id: 'm', text: 'mother', x: 150, y: 48, side: 'T' }, { id: 'f', text: 'father', x: 450, y: 48, side: 'T' }); }
        if (t >= 2.2 && t < 5) it.push({ id: 'n', text: 'a mutation: a new allele', x: 428, y: 140, side: 'B' });
        if (t >= 5.5 && t < 11) it.push({ id: 'g', text: 'gametes: one of each pair, in different combinations', x: 300, y: 274, side: 'B' });
        if (t >= 11 && t < 16) it.push({ id: 'p', text: 'a population: any two may mate', x: 300, y: 40, side: 'T' });
        if (t >= 16) { it.push({ id: 's', text: 'many sperm cells', x: 110, y: 270, side: 'B' }); it.push({ id: 'z', text: t > 20 ? 'the zygote: a new combination of alleles' : 'one egg cell', x: 420, y: 110, side: 'T' }); }
        return it;
      }
      return scene(W, H, draw, labels);
    }
  }));

  /* ==================================================================================== 7. Natural selection, step by step */
  /* The model (true direction measured by tools): each generation every mouse leaves 3 offspring; owls take a sandy mouse
     on lava with chance .5 and a dark mouse with chance .15; then the survivors breed. One gene, dark dominant is not
     modelled: the share of dark fur follows the share of the allele, which is all the syllabus asks. */
  var NS = [ /* 32 places on the lava for mice, fixed, so a picture is the same every time */ ];
  (function () { var r = D.rng(11); for (var i = 0; i < 32; i++) NS.push([34 + r() * 310, 44 + r() * 270, r() * TAU, r()]); })();
  L.add('selectionfilm', Film({
    title: 'Natural selection, step by step',
    aria: 'Rock pocket mice on black lava rock: most have sandy fur, a few dark. Many offspring are born. Owls catch more of the sandy mice, which they can see on the dark rock. The better adapted dark mice survive and reproduce, so in the next generation a larger share of the mice is dark, as the bar chart shows.',
    key: [['sandy', 'mouse with sandy fur'], ['darkm', 'mouse with dark fur'], ['owl', 'owl, a predator', [2]], ['seed', 'seeds: food', [2]]],
    pills: [['d', 'Dark fur:']],
    M: [0, 5, 10, 16, 21, 27],
    steps: [
      { t: 0, h: 'Genetic variation', p: [['ig', 'Genetic variation.', 'card']] },
      { t: 5, h: 'Many offspring', p: [['ig', 'Many offspring.', 'card']] },
      { t: 10, h: 'A struggle for survival', p: [['ig', 'A struggle for survival.', 'card'],
                                                  /* IB D4.1.3: overproduction and competition for resources limit the carrying capacity */
                                                  ['ib', 'IB Biology: food and space limit how many individuals an environment can support, its **carrying capacity**.']] },
      { t: 16, h: 'Better adapted, more offspring', p: [['ig', 'Better adapted.', 'card'],
                                                         /* IB D4.1.5: fitness */
                                                         ['ib', 'The survival value and reproductive potential of a genotype is its **fitness**.']] },
      { t: 21, h: 'Alleles passed on', p: [['ig', 'Alleles passed on.', 'card'],
                                             ['ig', 'Repeated over many generations, most mice on the lava become dark: the population is **adapted** to its environment.']] }
    ],
    make: function () {
      var W = 620, H = 360, GW = 380;
      var p0 = .2, p1;
      /* the next generation's share of dark fur, from the model */
      (function () { var dS = .5, dD = .15; p1 = p0 * (1 - dD) / (p0 * (1 - dD) + (1 - p0) * (1 - dS)); })();
      function isDark(q, p) { return q[3] < p; }
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          D.ground(c, 0, 0, GW, H, '#3A332E', '#211C19');
          /* rough lava texture */
          var r = D.rng(2); c.fillStyle = 'rgba(255,255,255,.035)';
          for (var i = 0; i < 120; i++) { c.beginPath(); c.arc(r() * GW, r() * H, 2 + r() * 6, 0, TAU); c.fill(); }
          var gen2 = t >= 21, p = gen2 ? p1 : p0;
          var born = seg(t, 5.5, 8.5), owl = seg(t, 10.5, 15), surv = t >= 16;
          NS.forEach(function (q, i) {
            var adult = i < 12, kid = !adult;
            if (kid && !gen2 && born <= (i - 12) / 20) return;
            var dark = isDark(q, gen2 ? p1 : p0);
            /* the owls take more sandy mice: a mouse is gone once the owl has passed it */
            var eaten = !gen2 && t >= 10 && ((dark ? q[3] * 7 % 1 < .15 : q[3] * 7 % 1 < .55) && owl > q[0] / GW);
            if (eaten) return;
            var s = kid && !gen2 ? 8.5 : 12;
            /* a dark mouse is hard to see on the lava, as an owl finds it: a faint pale outline lets the reader find it */
            if (dark) { c.strokeStyle = 'rgba(220,205,190,.55)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(q[0] + s * .2, q[1], s * 1.35, s * .82, 0, 0, TAU); c.stroke(); }
            D.mouse(c, q[0], q[1], s, dark ? C.darkMouse : C.sandyMouse, { a: q[2] * .25, flip: i % 2 });
            /* step 4: the survivors reproduce: two young beside each survivor */
            if (!gen2 && t >= 16 && adult) {
              var y2 = seg(t, 16.5, 19);
              if (y2 > 0) for (var b = 0; b < 2; b++) D.mouse(c, q[0] + (b ? 16 : -14), q[1] + 16, 6, dark ? C.darkMouse : C.sandyMouse, { alpha: y2, flip: b });
            }
          });
          /* the owl sweeps over the rock in step 3 */
          if (owl > 0 && owl < 1) {
            var ox = owl * (GW + 80) - 40, oy = 60 + Math.sin(owl * 6) * 20;
            c.fillStyle = C.owl; c.beginPath(); c.ellipse(ox, oy, 26, 14, 0, 0, TAU); c.fill();
            c.beginPath(); c.moveTo(ox - 26, oy); c.quadraticCurveTo(ox - 60, oy - 26, ox - 80, oy - 4); c.quadraticCurveTo(ox - 50, oy + 4, ox - 26, oy); c.fill();
            c.beginPath(); c.moveTo(ox + 26, oy); c.quadraticCurveTo(ox + 60, oy - 26, ox + 80, oy - 4); c.quadraticCurveTo(ox + 50, oy + 4, ox + 26, oy); c.fill();
          }
          /* seeds, the food mice compete for, in step 3 */
          if (t >= 10 && t < 16) { var rs = D.rng(9); c.fillStyle = '#C8A26A'; for (var j = 0; j < 10; j++) { c.beginPath(); c.ellipse(20 + rs() * 340, 30 + rs() * 300, 3.5, 2.2, rs() * 3, 0, TAU); c.fill(); } }
          /* the bar chart: the share of dark and sandy fur in the population */
          var bx = GW + 46, by = 70, bh = 210, bw = 54;
          c.strokeStyle = C.dim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(bx - 12, by); c.lineTo(bx - 12, by + bh); c.lineTo(W - 18, by + bh); c.stroke();
          var pShow = gen2 ? lerp(p0, p1, ease(seg(t, 21.5, 24))) : p0;
          [['sandy', 1 - pShow, C.sandyMouse], ['dark', pShow, '#8C7F76']].forEach(function (b, i) {
            var hh = bh * b[1], x = bx + i * (bw + 30);
            c.fillStyle = b[2]; c.fillRect(x, by + bh - hh, bw, hh);
            D.text(c, Math.round(b[1] * 100) + ' %', x + bw / 2, by + bh - hh - 12, { size: 13 });
            D.text(c, b[0] + ' fur', x + bw / 2, by + bh + 16, { size: 12.5, weight: 500 });
          });
          D.text(c, gen2 ? 'next generation' : 'this generation', bx + 72, 40, { size: 13.5, color: C.net });
        });
      }
      function labels(t) {
        var it = [{ id: 'l', text: 'black lava rock', x: 300, y: 340, side: 'B' }];
        if (t >= 5 && t < 10) it.push({ id: 'o', text: 'offspring: more than the food can support', x: 190, y: 30, side: 'T' });
        if (t >= 10 && t < 16) it.push({ id: 'w', text: 'an owl sees the sandy mice', x: 120, y: 30, side: 'T' });
        if (t >= 16 && t < 21) it.push({ id: 'y', text: 'survivors reproduce', x: 190, y: 30, side: 'T' });
        return it;
      }
      function read(t, pill) { var gen2 = t >= 21, p = gen2 ? lerp(p0, p1, ease(seg(t, 21.5, 24))) : p0; pill('d', Math.round(p * 100) + ' % of the mice', 'ok'); }
      return scene(W, H, draw, labels, read);
    }
  }));

  /* ==================================================================================== 8. A resistant strain, step by step */
  var BAC = [];
  (function () { var r = D.rng(23); for (var i = 0; i < 70; i++) BAC.push([40 + r() * 520, 50 + r() * 250]); })();
  var RES = (function () { var best = 0, d0 = 1e9; BAC.forEach(function (q, i) { var d = Math.hypot(q[0] - 240, q[1] - 190); if (d < d0) { d0 = d; best = i; } }); return best; })();
  L.add('resistancefilm', Film({
    title: 'A resistant strain, step by step',
    aria: 'Bacteria in an infected wound. By chance, a mutation gives one bacterium an allele for resistance. The patient takes an antibiotic, which kills the other bacteria. The resistant bacterium survives and divides by binary fission, again and again, until the infection is a strain of resistant bacteria.',
    key: [['bact', 'bacterium, not resistant', [0, 1]], ['res', 'bacterium with the allele for resistance'], ['dead', 'killed by the antibiotic', [1, 2]], ['drug', 'the antibiotic', [1, 2, 3]]],
    M: [0, 5, 11, 16, 22],
    steps: [
      { t: 0, h: 'A mutation, by chance', p: [['ig', 'A mutation.', 'card']] },
      { t: 5, h: 'The antibiotic kills the others', p: [['ig', 'The antibiotic.', 'card']] },
      { t: 11, h: 'The survivors reproduce', p: [['ig', 'The survivors.', 'card']] },
      { t: 16, h: 'A resistant strain', p: [['ig', 'A resistant strain.', 'card'],
                                             /* IB D4.1.15: an unintended consequence of human actions, by natural selection */
                                             ['ib', 'IB Biology: resistance is an unintended result of using antibiotics, and it is **natural** selection, not artificial selection.']] }
    ],
    make: function () {
      var W = 600, H = 340, R = BAC[RES];
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          D.ground(c, 0, 0, W, H, C.tissue[0], C.tissue[1]);
          var drug = seg(t, 5.2, 6.5);
          if (drug > 0) { c.fillStyle = 'rgba(235,240,245,' + (.18 * drug).toFixed(3) + ')';   /* as VarDraw's drug: never violet */ c.fillRect(0, 0, W, H); }
          var mut = t >= 2.4, die = seg(t, 6.5, 10);
          BAC.forEach(function (q, i) {
            if (i === RES) return;
            var gone = die * 1.4 > (i % 10) / 10 + .2;
            if (gone && t > 11) return;
            D.coccus(c, q[0], q[1], 7, gone ? '#6B7480' : C.bact, { alpha: gone ? .5 : 1 });
          });
          /* the resistant one, and its offspring by binary fission: 1, 2, 4, 8 … */
          var gens = t < 11 ? 0 : Math.min(7, Math.floor((t - 11) / 1.4) + 1), n = Math.pow(2, gens);
          for (var j = 0; j < n; j++) {
            var a = j * 2.399, rr = 15 * Math.sqrt(j), x = R[0] + Math.cos(a) * rr, y = R[1] + Math.sin(a) * rr;
            D.coccus(c, x, y, 7, mut ? C.bactRes : C.bact, { ring: j === 0 && mut && t < 11 });
          }
          if (t >= 18) {
            /* the strain spreads to another person */
            var k = ease(seg(t, 18, 20.5));
            D.arrow(c, 440, 250, 440 + 100 * k, 250, 8, C.net, { head: 14, headW: 12 });
            D.person(c, 570, 300, 80, C.boy, { alpha: k });
          }
        });
      }
      function labels(t) {
        var it = [{ id: 'w', text: 'an infected wound', x: 80, y: 330, side: 'B' }];
        if (t >= 2.4 && t < 11) it.push({ id: 'm', text: 'a mutation: resistant by chance', x: R[0], y: R[1] - 14, side: 'T' });
        if (t >= 11 && t < 16) it.push({ id: 'b', text: 'binary fission', x: R[0], y: R[1] + 30, side: 'B' });
        if (t >= 18) it.push({ id: 's', text: 'spreads to another person', x: 570, y: 220, side: 'T' });
        return it;
      }
      return scene(W, H, draw, labels);
    }
  }));

  /* ==================================================================================== 9. Selective breeding, step by step */
  L.add('breedingfilm', Film({
    title: 'Selective breeding, step by step',
    aria: 'A field of wild cabbage plants, with a histogram of leaf width under them. The farmer chooses the plants with the widest leaves and crosses them. From their offspring the farmer again chooses the widest leaves. Generation after generation the whole histogram moves to the right: kale.',
    key: [['leafy', 'a cabbage plant'], ['cont', 'leaf width: continuous variation']],
    pills: [['g', 'Generation:'], ['m', 'Mean leaf width:']],
    M: [0, 5, 10, 15, 22],
    steps: [
      { t: 0, h: 'Choose the parents', p: [['ig', 'Choose.', 'card']] },
      { t: 5, h: 'Cross them', p: [['ig', 'Cross.', 'card']] },
      { t: 10, h: 'Choose again', p: [['ig', 'Choose again.', 'card']] },
      { t: 15, h: 'Over many generations', p: [['ig', 'Many generations.', 'card'],
                                                /* IB A4.1.3: selective breeding as evidence for evolution */
                                                ['ib', 'IB Biology uses this as **evidence for evolution**: the changes from the wild species happen in only a few hundred generations.']] }
    ],
    make: function () {
      var W = 600, H = 380, N = 16;
      /* leaf width (cm) of 16 plants in a generation: mean m, spread .9 cm */
      var Z = []; (function () { var r = D.rng(4); for (var i = 0; i < N; i++) { var s = 0; for (var k = 0; k < 6; k++) s += r(); Z.push((s - 3) * 1.3); } })();
      function mean(g) { return 6 + .8 * g; }
      function widths(g) { return Z.map(function (z) { return mean(g) + .9 * z; }); }
      function genAt(t) { return t < 10 ? 0 : t < 15 ? 1 : 1 + Math.floor(ease(seg(t, 15.5, 21)) * 9); }
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          var g = genAt(t), ws = widths(g), top = ws.slice().sort(function (a, b) { return b - a; })[3];
          var chooseA = t < 5 ? seg(t, 1, 2.5) : t >= 10 && t < 15 ? seg(t, 11, 12.5) : 0;
          /* the field: 16 plants, each drawn with its leaf width */
          ws.forEach(function (w, i) {
            var x = 40 + (i % 8) * 74, y = 120 + Math.floor(i / 8) * 86, chosen = w >= top;
            D.plant(c, x, y, 62, Math.min(33, 8 + (w - 4) * 2.4), { alpha: chosen || !chooseA ? 1 : 1 - .6 * chooseA });
            if (chosen && chooseA > 0) { c.strokeStyle = 'rgba(255,243,196,' + chooseA.toFixed(3) + ')'; c.lineWidth = 2; D.rr(c, x - 34, y - 72, 68, 78, 8); c.stroke(); }
          });
          if (t >= 5 && t < 10) {
            /* the chosen four crossed: two pairs, joined */
            var k = ease(seg(t, 5.3, 7.5)), ch = []; ws.forEach(function (w, i) { if (w >= top) ch.push(i); });
            c.strokeStyle = C.net; c.lineWidth = 2; c.setLineDash([5, 5]);
            for (var q = 0; q + 1 < ch.length; q += 2) {
              var a = ch[q], b = ch[q + 1], ax = 40 + (a % 8) * 74, ay = 70 + Math.floor(a / 8) * 86, bx = 40 + (b % 8) * 74, by = 70 + Math.floor(b / 8) * 86;
              c.beginPath(); c.moveTo(ax, ay); c.lineTo(lerp(ax, bx, k), lerp(ay, by, k)); c.stroke();
            }
            c.setLineDash([]);
          }
          /* the histogram of leaf width, 4 to 18 cm */
          var GX = 60, GY = 230, GWd = 500, GH = 100, bins = 14, bwd = GWd / bins;
          var cnt = []; for (var j = 0; j < bins; j++) cnt.push(0);
          ws.forEach(function (w) { var j = Math.max(0, Math.min(bins - 1, Math.floor(w - 4))); cnt[j]++; });
          c.strokeStyle = C.dim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(GX, GY); c.lineTo(GX, GY + GH); c.lineTo(GX + GWd, GY + GH); c.stroke();
          cnt.forEach(function (n, j) { if (!n) return; var hh = GH * n / 8; c.fillStyle = C.cont; c.fillRect(GX + j * bwd, GY + GH - hh, bwd, hh); c.strokeStyle = C.screen0; c.lineWidth = 1; c.strokeRect(GX + j * bwd, GY + GH - hh, bwd, hh); });
          for (var v = 4; v <= 18; v += 2) D.text(c, String(v), GX + (v - 4) * bwd, GY + GH + 13, { size: 11.5, color: C.dim, weight: 500 });
          D.text(c, 'leaf width / cm', GX + GWd / 2, GY + GH + 32, { size: 12.5 });
        });
      }
      function labels(t) {
        var it = [];
        if (t < 5 || (t >= 10 && t < 15)) it.push({ id: 'c', text: 'chosen: the widest leaves', x: 300, y: 30, side: 'T' });
        if (t >= 5 && t < 10) it.push({ id: 'x', text: 'crossed', x: 300, y: 30, side: 'T' });
        return it;
      }
      function read(t, pill) { var g = genAt(t); pill('g', String(g + 1), 'ok'); pill('m', (mean(g)).toFixed(1) + ' cm', 'warn'); }
      return scene(W, H, draw, labels, read);
    }
  }));

  /* ==================================================================================== widgets */
  function widget(spec, title, sub) {
    var box = L.h('div', 'widget vw');
    box.appendChild(L.head(spec.title || title, sub, null));
    return box;
  }
  /* calculate the mean and the range: five new values each time, the pupil types both (18.1.5) */
  L.add('meanrange', function (spec) {
    var box = widget(spec, 'Calculate the mean and the range', 'Five students’ hand spans. Type the mean and the range, then check.');
    var vals = [], seed = 1;
    var list = L.h('p', 'vw__vals'), row = L.h('div', 'vw__row');
    row.innerHTML = '<label>mean <input class="vw__in" inputmode="decimal" aria-label="the mean, in cm"> cm</label>' +
                    '<label>range <input class="vw__in" inputmode="decimal" aria-label="the range, in cm"> cm</label>' +
                    '<button class="btn vw__go" type="button">Check</button><button class="btn btn--ghost vw__new" type="button">New values</button>';
    var out = L.h('p', 'vw__out'); out.setAttribute('role', 'status');
    box.appendChild(list); box.appendChild(row); box.appendChild(out);
    var ins = row.querySelectorAll('input');
    function fresh() {
      var r = D.rng(seed++ * 97 + 13); vals = [];
      for (var i = 0; i < 5; i++) vals.push(Math.round((16.5 + r() * 5) * 2) / 2);
      list.innerHTML = vals.map(function (v) { return '<b>' + v + ' cm</b>'; }).join(' · ');
      ins[0].value = ins[1].value = ''; out.textContent = '';
    }
    function num(s) { var x = parseFloat(String(s).replace(',', '.')); return isFinite(x) ? x : null; }
    row.querySelector('.vw__go').addEventListener('click', function () {
      var m = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length, rg = Math.max.apply(null, vals) - Math.min.apply(null, vals);
      var a = num(ins[0].value), b = num(ins[1].value), okM = a != null && Math.abs(a - m) < .051, okR = b != null && Math.abs(b - rg) < .001;
      out.innerHTML = (okM ? '✓ The mean is right.' : '✗ Not the mean yet: add the five values, then divide by 5.') + ' ' +
                      (okR ? '✓ The range is right.' : '✗ Not the range yet: the largest value minus the smallest value.');
      out.className = 'vw__out ' + (okM && okR ? 'is-ok' : 'is-no');
    });
    row.querySelector('.vw__new').addEventListener('click', fresh);
    fresh();
    return box;
  });

  /* be the breeder: choose 4 parents of 12 each generation; the offspring's mean is the parents' mean, with variation */
  L.add('breeder', function (spec) {
    var box = widget(spec, 'Be the breeder', 'You want cows that give more milk. Choose the 4 cows to breed from, then breed the next generation.');
    var gen = 1, herd = [], picked = {}, hist = [], seed = 5;
    var grid = L.h('div', 'vw__herd'), row = L.h('div', 'vw__row'), out = L.h('p', 'vw__out'); out.setAttribute('role', 'status');
    row.innerHTML = '<button class="btn vw__go" type="button" disabled>Breed the next generation</button><button class="btn btn--ghost vw__new" type="button">Start again</button>';
    box.appendChild(grid); box.appendChild(row); box.appendChild(out);
    function make(mean) {
      var r = D.rng(seed++ * 31 + 7); herd = []; picked = {};
      for (var i = 0; i < 12; i++) { var s = 0; for (var k = 0; k < 6; k++) s += r(); herd.push(Math.max(10, Math.round(mean + (s - 3) * 4.2))); }
      draw();
    }
    function draw() {
      grid.innerHTML = herd.map(function (y, i) { return '<button type="button" class="vw__cow' + (picked[i] ? ' is-on' : '') + '" data-i="' + i + '" aria-pressed="' + (picked[i] ? 'true' : 'false') + '">🐄 <b>' + y + '</b> litres a day</button>'; }).join('');
      var n = Object.keys(picked).length, m = herd.reduce(function (a, b) { return a + b; }, 0) / herd.length;
      row.querySelector('.vw__go').disabled = n !== 4;
      out.innerHTML = 'Generation ' + gen + ': the herd’s mean is <b>' + m.toFixed(1) + ' litres a day</b>.' + (hist.length ? ' Earlier generations: ' + hist.map(function (x) { return x.toFixed(1); }).join(', ') + '.' : '') + ' Chosen: ' + n + ' of 4.';
    }
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.vw__cow'); if (!b) return;
      var i = +b.getAttribute('data-i');
      if (picked[i]) delete picked[i]; else if (Object.keys(picked).length < 4) picked[i] = 1;
      draw();
    });
    row.querySelector('.vw__go').addEventListener('click', function () {
      var ks = Object.keys(picked), pm = ks.reduce(function (a, k) { return a + herd[k]; }, 0) / ks.length, m = herd.reduce(function (a, b) { return a + b; }, 0) / herd.length;
      hist.push(m); gen++;
      /* the offspring's mean moves part of the way towards the chosen parents' mean: part of the difference is inherited */
      make(m + .5 * (pm - m));
    });
    row.querySelector('.vw__new').addEventListener('click', function () { gen = 1; hist = []; make(22); });
    make(22);
    return box;
  });

  /* natural and artificial selection side by side (18.3.6) */
  L.add('comparetable', function (spec) {
    var box = widget(spec, 'Natural and artificial selection', null);
    var tb = L.h('table', 'vw__table');
    tb.innerHTML = '<thead><tr><th></th><th>Natural selection</th><th>Artificial selection</th></tr></thead><tbody>' +
      '<tr><th>Who selects</th><td>the environment (predators, food, disease, climate)</td><td>humans</td></tr>' +
      '<tr><th>Which features</th><td>features that help survival and reproduction</td><td>features useful to humans</td></tr>' +
      '<tr><th>How fast</th><td>usually over very many generations</td><td>often in fewer generations</td></tr>' +
      '<tr><th>Examples</th><td>dark rock pocket mice on lava; antibiotic resistant bacteria</td><td>kale, broccoli and cabbage from wild cabbage; cows that give more milk</td></tr></tbody>';
    box.appendChild(tb);
    return box;
  });

  /* real R in this page (js/var-r.js, webR): the pupil types in the dark box, presses Run in R, and sees R's own answers
     and graphs. R downloads only on the first press. The first code draws the picture on the left (hist() as R draws it).
     Daniel, 29 Nov 2026: "show immediately the plot that is run by the code on the left … make it very clear with a little
     message"; then, the same day: "don't just have the students press a button. Make them change the code, type on the box,
     and then change it manually. And, that's the fun thing, not clicking a button." So no button ever puts code in the box:
     each step shows the part to type, the pupil types it (or selects it, copies it and pastes it: Daniel, the same evening,
     "they don't have to type everything … they should select and then control copy, control paste"; no copy button), and the
     step is ticked only when R has run code that holds it. After the tick, the step asks for the pupil's own change.
     The heights: one line list, the 15 girls first, then the 14 boys (step 7 takes them apart by their places). */
  function heights(g) { return D.CLASS.filter(function (p) { return p.g === g; }).map(function (p) { return p.h; }); }
  var R_CODE = (function () {
    var all = heights('girl').concat(heights('boy')), pad = '               ';
    return 'height_cm <- c(' + all.slice(0, 8).join(', ') + ',\n' + pad + all.slice(8, 15).join(', ') + ',\n' +
      pad + all.slice(15, 22).join(', ') + ',\n' + pad + all.slice(22).join(', ') + ')\n' +
      'mean(height_cm)          # the mean\n' +
      'range(height_cm)         # smallest and largest value\n' +
      'diff(range(height_cm))   # largest minus smallest\n' +
      'hist(height_cm)';
  })();
  /* the code without its notes: # starts a note, unless it stands between quotation marks ("#FF8800" is a colour) */
  function bare(code) { return code.replace(/("[^"\n]*"|'[^'\n]*')|#.*$/gm, function (m, q) { return q || ''; }); }
  /* a keyboard set to Korean, Chinese or Japanese, or one that makes curly quotation marks, types signs that R cannot
     read: they change to R's own as they are typed (one sign for one sign, so the cursor stays) */
  function plain(s) {
    return s.replace(/[^\x00-\x7F]/g, function (ch) {
      var n = ch.charCodeAt(0);
      if (n >= 0xFF01 && n <= 0xFF5E) return String.fromCharCode(n - 0xFEE0);
      if (n >= 0x201C && n <= 0x201F) return '"';
      if (n >= 0x2018 && n <= 0x201B) return "'";
      return n === 0x3000 || n === 0xA0 ? ' ' : ch;
    });
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  /* a step: n its short name; h its name; say what to do; show the code, the part to type between ‹ and ›; ok(code) the step is done;
     miss what is not there yet; own the pupil's own change, asked for after the tick */
  var R_STEPS = [
    { n: 'Run', h: 'Run the code', say: 'Press <b>▶ Run in R</b>, at the top of the dark box. R reads the code one line at a time.',
      ok: function () { return true; },
      own: 'R’s graph is in the picture. Under the dark box are its answers: the mean, then the smallest and the largest value, then the range. <b>Now you change the code.</b>' },
    { n: 'Colour', h: 'Add colour', say: 'In the last line, click just before the last bracket <code>)</code>. Type the yellow part, then run it.',
      show: 'hist(height_cm‹, col = "tomato"›)',
      ok: function (c) { return /\bhist\s*\([\s\S]*\bcol\s*=\s*["'][^"']+["']/.test(c); },
      miss: 'the graph has no colour yet. Type the yellow part inside the brackets of <b>hist</b>.',
      own: '<b>Now choose your own colour.</b> Change the word between the quotation marks, for example to <code>"gold"</code>, <code>"purple"</code> or <code>"seagreen"</code>. R knows 657 colours.' },
    { n: 'Axes', h: 'Name the axes', say: 'After the colour, type a comma, press Enter, and type the rest of the yellow part.',
      show: 'hist(height_cm, col = "COLOUR"‹,\n     xlab = "height / cm", ylab = "number of students"›)',
      ok: function (c) { return /\bxlab\s*=\s*["'][^"']+["']/.test(c) && /\bylab\s*=\s*["'][^"']+["']/.test(c); },
      miss: 'one axis still has R’s own name. Type both <b>xlab =</b> and <b>ylab =</b>, each with its words between quotation marks.',
      own: '<b>Now give your graph a title.</b> Before the last bracket type a comma, press Enter, then type <code>main =</code> and your own title between quotation marks.' },
    { n: 'Bars', h: 'Change the bars', say: 'After <code>height_cm</code> in <b>hist</b>, type the yellow part. It sets how many bars R tries to draw.',
      show: 'hist(height_cm‹, breaks = 12›, col = "COLOUR",\n     xlab = "height / cm", ylab = "number of students")',
      ok: function (c) { return /\bbreaks\s*=\s*\d+/.test(c); },
      miss: 'R still chooses the bars. Type <b>breaks =</b> and a number inside the brackets of <b>hist</b>.',
      own: '<b>Now change the number.</b> Type 4 and run it, then 20. Which graph shows the shape of the class best?' },
    { n: '190 cm', h: 'One very tall student', say: 'In the first line, change the first height, 158, to 190. Run it, and read R’s answers again.',
      show: 'height_cm <- c(‹190›, ' + heights('girl').slice(1, 8).join(', ') + ',',
      ok: function (c) { return /\bc\(\s*190\b/.test(c); },
      miss: 'the first height is not 190 yet. Delete <b>158</b> and type <b>190</b>.',
      own: 'One extreme value changes the range a lot, from 26 to 50, but the mean only a little, from 152.2 to 153.3. <b>Now type 158 again,</b> and run it.' },
    { n: 'Box plot', h: 'Draw a box plot', ib: true, say: 'Click after the last line, press Enter, and type a new line.',
      show: '‹boxplot(height_cm, col = "lightgreen")›',
      ok: function (c) { return /\bboxplot\s*\(\s*height_cm\b/.test(c); },
      miss: 'there is no box plot yet. Type the yellow line under your last line.',
      own: 'Your code draws two graphs: the picture shows the last one. The thick line in the box is the median. <b>Now name its axis yourself,</b> with <code>ylab =</code>.' },
    { n: 'Girls and boys', h: 'Compare girls and boys', ib: true, say: 'The first 15 heights in the list are the girls’, the other 14 the boys’. Type three new lines at the end. The arrow is two signs: &lt; and then -.',
      show: '‹girls <- height_cm[1:15]›\n‹boys <- height_cm[16:29]›\n‹boxplot(girls, boys, names = c("girls", "boys"))›',
      ok: function (c) { return /\bboxplot\s*\(\s*(girls\s*,\s*boys|boys\s*,\s*girls)\b/.test(c); },
      miss: 'the two groups are not in one graph yet. Type all three yellow lines under your last line.',
      own: '<b>Which group has the larger range?</b> Ask R: type <code>diff(range(girls))</code> and <code>diff(range(boys))</code>, each on a new line.' }
  ];
  L.add('rconsole', function (spec) {
    var box = widget(spec, 'Your first plots in R', 'This is real R, running in this page. You type the code.');
    box.appendChild(L.h('p', 'vw__rnote', '<span class="vw__rarr">◀ </span><b>The code in the dark box draws the graph in the picture.</b> Type a change in the box, press <b>▶ Run in R</b>, and the picture changes.'));
    var now = 0, of = 0, done = {}, root = document.documentElement;
    var chips = L.h('div', 'vw__rchips'), task = L.h('div', 'vw__rtask');
    chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'The steps');
    R_STEPS.forEach(function (st, i) {
      var b = L.h('button', 'vw__rchip' + (st.ib ? ' vw__rchip--ib' : '')); b.type = 'button';
      b.addEventListener('click', function () { show(i); });
      chips.appendChild(b);
    });
    var ta = L.h('textarea', 'vw__code vw__rcode');
    ta.value = R_CODE; ta.spellcheck = false;
    ['autocapitalize', 'autocomplete', 'autocorrect'].forEach(function (k) { ta.setAttribute(k, 'off'); });
    ta.setAttribute('aria-label', 'Your R code: type in this box');
    var row = L.h('div', 'vw__rbar');
    /* Run and what R is doing stand on the box itself, and what R made of the step stands in the step above it, so that
       a pupil who types sees the step, the code, the button and the reply without scrolling */
    row.innerHTML = '<span class="vw__rstat" role="status"></span><button class="btn btn--ghost vw__new" type="button">Start again</button><button class="btn vw__go" type="button">▶ Run in R</button>';
    var stat = row.querySelector('.vw__rstat'), says = L.h('div', 'vw__rsays'); says.setAttribute('role', 'status'); says.hidden = true;
    var out = L.h('div', 'vw__rout'), IDLE = 'Your R code: type here'; out.hidden = true; stat.textContent = IDLE;
    [chips, task, row, ta, out].forEach(function (el) { box.appendChild(el); });
    box.appendChild(L.h('p', 'widget__note', '<b>c()</b> puts the 29 heights in one list, named <b>height_cm</b> by the arrow <code>&lt;-</code> (two signs: &lt; and then -). Everything after <b>#</b> is a note for people: R does not run it. <b>Ctrl + Enter</b> (on a Mac, <b>⌘ + Enter</b>) also runs your code. Nothing you type leaves the page.'));
    var go = row.querySelector('.vw__go'), mine = false;

    function last() { return root.classList.contains('no-extras') ? R_STEPS.filter(function (s) { return !s.ib; }).length : R_STEPS.length; }
    /* the step and the code box together on the screen: the steps at the top, under what stays there */
    function bring() { (chips.offsetHeight < 80 ? chips : task).scrollIntoView({ block: 'start' }); }
    function fit() { ta.rows = Math.max(9, Math.min(16, ta.value.split('\n').length + 1)); }
    function mark() {
      R_STEPS.forEach(function (st, i) {
        var b = chips.children[i];
        b.className = 'vw__rchip' + (st.ib ? ' vw__rchip--ib' : '') + (i === now ? ' is-now' : '') + (done[i] ? ' is-done' : '');
        b.innerHTML = '<i aria-hidden="true">' + (done[i] ? '✓' : i + 1) + '</i> ' + st.n + (st.ib ? ' <span class="vw__rib">IB</span>' : '');
        b.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + st.h + (st.ib ? ', IB' : '') + (done[i] ? ', done' : ''));
        if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }
    function show(i) {
      now = i; of = last(); says.hidden = true; mark();
      var st = R_STEPS[i], own = ta.value.match(/\bcol\s*=\s*["']([^"'\n]+)["']/);
      task.className = 'vw__rtask';
      task.innerHTML = '<p class="vw__rsh">Step ' + (i + 1) + ' of ' + of + ': ' + st.h + '</p><p class="vw__rst">' + st.say + '</p>' +
        (st.show ? '<pre class="vw__rgoal">' + esc(st.show.replace('COLOUR', own ? own[1] : 'tomato')).replace(/‹/g, '<mark>').replace(/›/g, '</mark>') + '</pre>' : '');
      task.appendChild(says);
    }
    /* what R made of the step: done, with the pupil's own change to try; the pupil's own change, after the tick; or what
       is not there yet */
    function tell(res) {
      var ok = res.ok, st = R_STEPS[now], again = ok && done[now], good = again || (ok && st.ok(bare(ta.value))), end = now + 1 >= last();
      if (good) done[now] = true;
      says.hidden = false; task.className = 'vw__rtask' + (good ? ' is-ok' : '');
      var why = res.out.filter(function (x) { return x.say; })[0];
      says.innerHTML = again ? '<p><b>✓ R ran your change.</b> Change the code again, or ' + (end ? 'make a graph of your own: you can write R code now.' : 'go to the next step.') + '</p>'
        : good ? '<p><b>✓ Step ' + (now + 1) + ' done.</b> ' + st.own + '</p>'
        : '<p>' + (ok ? 'R ran your code, but ' + st.miss : '<b>R found a mistake.</b> ' + (why ? esc(why.say) : 'Read R’s message, in red under the box.') + ' Correct it and run it again.') + '</p>';
      if (good && !end) {
        var nx = L.h('button', 'btn vw__rnx', 'Next step: ' + R_STEPS[now + 1].h + ' ▶'); nx.type = 'button';
        nx.addEventListener('click', function () { show(now + 1); bring(); ta.focus({ preventScroll: true }); });
        says.appendChild(nx);
      }
      mark();
      bring();
    }
    window.VarR.on(function (state, msg) { if (mine || state === 'error') { stat.textContent = state === 'ready' ? IDLE : msg; stat.className = 'vw__rstat' + (state === 'error' ? ' is-no' : ''); } });
    function runIt() {
      mine = true; go.disabled = true;
      window.VarR.run(ta.value, { w: 480, h: 360, pt: 15 }).then(function (res) {
        out.innerHTML = ''; out.hidden = false;
        tell(res);
        if (res.out.length) {
          var pre = L.h('pre', 'vw__rtext');
          res.out.forEach(function (x) { var sp = document.createElement('span'); if (x.type === 'stderr') sp.className = 'is-err'; sp.textContent = x.data + '\n'; pre.appendChild(sp); });
          out.appendChild(pre);
        }
        if (res.images.length) {
          window.dispatchEvent(new CustomEvent('vw-rplot', { detail: { images: res.images } }));
          /* on a phone the picture is folded away above: the graph stands here too */
          if (window.matchMedia && window.matchMedia('(max-width: 1000px)').matches) window.VarR.images(res.images, out);
          out.appendChild(L.h('p', 'widget__note', '<b><span class="vw__rarr">◀ </span>Your graph is in the picture.</b>' + (res.images.length > 1 ? ' Your code drew ' + res.images.length + ' graphs: the picture shows the last one.' : '')));
        }
        if (!res.out.length && !res.images.length) out.appendChild(L.h('p', 'widget__note', 'R ran your code. It gave no answer to show: a line that only names a list (like <code>height_cm &lt;- …</code>) prints nothing.'));
      }, function () { /* the status line says why R could not start */ }).then(function () { go.disabled = false; mine = false; });
    }
    go.addEventListener('click', runIt);
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!go.disabled) runIt(); } });
    ta.addEventListener('input', function (e) {
      var v = e.isComposing ? ta.value : plain(ta.value);
      if (v !== ta.value) { var at = ta.selectionStart; ta.value = v; ta.setSelectionRange(at, at); }
      fit();
    });
    row.querySelector('.vw__new').addEventListener('click', function () { ta.value = R_CODE; fit(); out.innerHTML = ''; out.hidden = says.hidden = true; stat.textContent = IDLE; show(now); });
    /* the IB lines switched off: the two IB steps go (css), and the box goes back to the last step that stays */
    if (window.MutationObserver) new MutationObserver(function () { if (last() !== of) show(Math.min(now, last() - 1)); }).observe(root, { attributes: true, attributeFilter: ['class'] });
    fit(); show(0);
    return box;
  });

  /* where to carry on with R (Daniel, 29 Nov 2026: "make sure that it's very clear that what do they do with learn R, or R on your computer") */
  L.add('rnext', function (spec) {
    var box = widget(spec, 'Carry on with R', 'Two ways. Start with the first.');
    box.appendChild(L.h('div', 'vw__rways',
      '<div class="vw__rway"><h4>1 · In your browser: Learn R</h4><p>Nothing to install. It opens in a new tab and uses this same class of 29.</p>' +
      '<p><a class="btn" href="https://nlcsbiology.com/learn-r/ks3.html" target="_blank" rel="noopener">Start Learn R: variation in our class \u2197</a></p>' +
      '<p>For the IB Internal Assessment: <a href="https://nlcsbiology.com/learn-r/ib.html" target="_blank" rel="noopener">Learn R: statistics in R \u2197</a> (box plots, t-tests, the graphs of an IA, step by step).</p></div>' +
      '<div class="vw__rway"><h4>2 · On your own computer: install R</h4><ol><li>Download and install <b>R</b> from <a href="https://cran.r-project.org/" target="_blank" rel="noopener">cran.r-project.org \u2197</a> (free).</li>' +
      '<li>Download and install <b>RStudio Desktop</b> from <a href="https://posit.co/download/rstudio-desktop/" target="_blank" rel="noopener">posit.co \u2197</a> (free).</li>' +
      '<li>Open RStudio. Copy the code in the dark box above, paste it into the <b>Console</b> and press Enter.</li>' +
      '<li>Save your graph with the button <b>Export</b> in RStudio, or here with <b>Save this graph</b>.</li></ol></div>'));
    return box;
  });
})(window);
