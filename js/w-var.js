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

  /* ==================================================================================== 5. Why offspring are different
     drawn in js/var-sources.js (Daniel, 1 Dec 2026), which the station's picture uses too */
  var V4 = global.VarSources;
  if (V4) L.add('sourcesfilm', Film({
    title: 'Why offspring are different',
    aria: 'Four steps. Mutation: in a cell that makes sperm cells, the DNA of a gene is copied, and one base is copied wrongly; copied again, the base pair is changed from G with C to T with A, so one cell has a new allele. Meiosis: the two pairs of chromosomes of a cell can be arranged in two ways; one chromosome of each pair goes to each side, then the two copies of each chromosome separate, so the two ways give four different kinds of gamete. Random mating: in a population of eight mice chance chooses three pairs, and each pair has different offspring. Random fertilisation: the same egg cell is shown three times; each time a different sperm cell fuses with it, so the three zygotes have different combinations of alleles.',
    key: [['bases', 'bases: A pairs with T, G pairs with C', [0], 'ATGC'], ['dad2', 'the father’s chromosomes', [0, 1, 3]], ['mum', 'the mother’s chromosomes', [3]],
          ['alS', 'old allele: sandy fur', [0, 1, 3]], ['alD', 'new allele: dark fur (dominant)', [0, 1, 3]], ['al2', 'two alleles of another gene', [1, 3]],
          ['chipS', 'old allele: sandy fur', [2]], ['chipD', 'new allele: dark fur (dominant)', [2]], ['fem', 'female', [2]], ['mal', 'male', [2]]],
    M: V4.AT,
    steps: [
      { t: V4.AT[0], h: 'Mutation', p: [['ig', 'Mutation.', 'card'],
                                 ['ig', 'Here one base is **copied wrongly**. A **gene mutation** is a **random change** in the **base sequence of DNA**.']] },
      { t: V4.AT[1], h: 'Meiosis', p: [['ig', 'Meiosis.', 'card'],
                                 ['ig', 'Only two pairs of chromosomes are drawn. The pairs can be arranged in **two ways**, so the alleles separate into **four** different combinations. (Faint cells show the stage before.)'],
                                 /* IB D2.1.11: random orientation of bivalents and crossing over */
                                 ['ib', 'IB Biology: in meiosis each pair (a **bivalent**) has a **random orientation**, and **crossing over** exchanges parts of the two chromosomes of a pair.']] },
      { t: V4.AT[2], h: 'Random mating', p: [['ig', 'Random mating.', 'card'],
                                 ['ig', 'Here three pairs form **by chance**. Different pairs can have offspring with **different combinations** of alleles. The two squares are a mouse’s two alleles of the fur gene.']] },
      { t: V4.AT[3], h: 'Random fertilisation', p: [['ig', 'Random fertilisation.', 'card'],
                                 ['ig', 'An egg cell is fertilised **once**. Here are three **possible** zygotes of one egg cell: each time a different sperm cell fuses with it.']] }
    ],
    make: function () {
      var amb = 0;
      function draw(c, t) { D.frame(c, 0, 0, V4.W, V4.H, 16, function () { var k = V4.step(t); V4.draw(c, k, t - V4.AT[k], t + amb); }); }
      var s = scene(V4.W, V4.H, draw, function (t) { var k = V4.step(t); return V4.names(k, t - V4.AT[k]); });
      s.idle = function (dt) { amb += dt; };        /* tails, breathing and floating bases never stop while a step waits */
      return s;
    }
  }));

  /* ==================================================================================== 7. Natural selection, step by step */
  /* Daniel, 2 Dec 2026: "you don't really see ... a proper eagle, hunting the mice, and then it's very hard to tell that
     actually that's why either the light ones or the black ones are surviving". The film tells it with counted mice, and
     the picture, the bar chart and the read-outs give the same numbers:
       the parents: 10 mice, 2 dark (20 %); each has 2 young with its own fur: 30 mice, 6 dark (20 %);
       an owl hunts them at night, by sight: on the black lava it sees the sandy mice (a ring), swoops and carries them
       off, night after night: 12 of the 24 sandy mice, 1 of the 6 dark mice;
       the 17 survivors (5 dark, 29 %) each have 2 young with their own fur: the next generation, 34 mice, 10 dark (29 %).
     One gene, and each young mouse has its parent's fur: dominance is not shown (the syllabus does not ask it here).
     The predator is an owl because owls (the great horned owl among them) hunt rock pocket mice at night, by sight
     (Hoekstra, Drumm and Nachman 2004; Nachman, Hoekstra and D'Agostino 2003). */
  var NSW = 400, NSH = 360;                       /* the lava; the bar chart stands to its right */
  var PERCH = { x: 6, y: 4, h: 128, feet: [54, 96] };   /* the owl's branch, top left: no mouse stands under it */
  function nsPlaces(seed, n) {
    return D.apart(seed, n + 14, 30, 40, NSW - 30, 326, 52, 40).filter(function (p) { return !(p[0] < 120 && p[1] < 158); }).slice(0, n);
  }
  var NSEL = (function () {
    var P1 = nsPlaces(17, 30), r = D.rng(5), mice = [], i;
    for (i = 0; i < 10; i++) mice.push({ x: P1[i][0], y: P1[i][1], dark: i === 3 || i === 7, parent: -1, flip: i % 2, a: (r() - .5) * .4 });
    for (i = 0; i < 20; i++) {
      var pa = mice[i >> 1];
      mice.push({ x: P1[10 + i][0], y: P1[10 + i][1], dark: pa.dark, parent: i >> 1, side: i % 2 ? 1 : -1, flip: (i + 1) % 2, a: (r() - .5) * .4 });
    }
    var sandy = [], dark = [];
    mice.forEach(function (m, k) { (m.dark ? dark : sandy).push(k); });
    function nearest(list, x, y, not) {
      var b = -1, d0 = 1e9;
      list.forEach(function (k) { var d = Math.hypot(mice[k].x - x, mice[k].y - y); if (not.indexOf(k) < 0 && d < d0) { d0 = d; b = k; } });
      return b;
    }
    /* the two catches seen slowly, then ten more sandy mice and one dark one, quickly: 12 of 24 sandy, 1 of 6 dark */
    /* every mouse the owl catches stands at least 110 px from the bar chart, so its wings stay over the rock */
    var reach = function (k) { return mice[k].x < NSW - 110; };
    var A = nearest(sandy, 220, 200, []), B = nearest(sandy, 250, 110, [A]);
    var rest = sandy.filter(function (k) { return k !== A && k !== B && reach(k); }).map(function (k) { return [r(), k]; })
      .sort(function (p, q) { return p[0] - q[0]; }).slice(0, 10).map(function (p) { return p[1]; });
    var darkCaught = dark.filter(function (k) { return mice[k].parent >= 0 && reach(k); })[1];
    rest.splice(6, 0, darkCaught);
    var order = [A, B].concat(rest), hunt = [], u = 3.5;
    hunt.push({ m: A, t0: u, grab: u + 1.25, t1: u + 2.55, from: 'perch', flip: 0 }); u += 2.65;
    hunt.push({ m: B, t0: u, grab: u + 1.1, t1: u + 2.15, from: 'right', flip: 1 }); u += 2.25;
    for (i = 2; i < order.length; i++) { hunt.push({ m: order[i], t0: u, grab: u + .42, t1: u + .74, from: i % 2 ? 'right' : 'left', flip: i % 2 }); u += .8; }
    var caughtAt = {};
    hunt.forEach(function (h) { caughtAt[h.m] = h.grab; mice[h.m].caught = h; });
    /* when the owl sees each sandy mouse: in turn, the nearest first; the dark mouse it catches, only as it swoops */
    var eye = [PERCH.x + D.OWL.perch.eye[0] * PERCH.h / D.OWL.perch.h, PERCH.y + D.OWL.perch.eye[1] * PERCH.h / D.OWL.perch.h];
    sandy.slice().sort(function (p, q) { return Math.hypot(mice[p].x - eye[0], mice[p].y - eye[1]) - Math.hypot(mice[q].x - eye[0], mice[q].y - eye[1]); })
      .forEach(function (k, n) { mice[k].seen = .7 + 2.5 * n / (sandy.length - 1); });
    mice[darkCaught].seen = mice[darkCaught].caught.t0 - .3;
    var surv = mice.map(function (m, k) { return k; }).filter(function (k) { return !mice[k].caught; });
    /* the survivors' young, 2 each with the parent's fur, then each to a place of the next generation (the nearest free) */
    var P2 = nsPlaces(29, surv.length * 2), free = P2.map(function () { return true; }), young = [];
    surv.forEach(function (k, n) {
      [-1, 1].forEach(function (sd) {
        var m = mice[k], x0 = m.x + sd * 13, y0 = m.y + 14, b = -1, d0 = 1e9;
        P2.forEach(function (p, j) { var d = Math.hypot(p[0] - x0, p[1] - y0); if (free[j] && d < d0) { d0 = d; b = j; } });
        free[b] = false;
        young.push({ x0: x0, y0: y0, x: P2[b][0], y: P2[b][1], dark: m.dark, flip: sd > 0 ? 0 : 1, a: (r() - .5) * .4 });
      });
    });
    /* a name's line runs straight up (or down) to its mouse: the mouse it names has no other mouse above (below) it */
    function clear(list, pts, up) {
      var best = list[0], bd = 1e9;
      list.forEach(function (k) {
        var p = pts[k], ok = pts.every(function (q, j) { return j === k || Math.abs(q.x - p.x) > 22 || (up ? q.y > p.y : q.y < p.y); });
        var d = Math.abs(p.x - NSW / 2); if (ok && d < bd) { bd = d; best = k; }
      });
      return best;
    }
    var all = mice.map(function (m, k) { return k; }), gen1 = mice.slice(0, 10), survP = surv.map(function (k) { return mice[k]; });
    var dS = surv.map(function (k, j) { return j; }).filter(function (j) { return survP[j].dark; });
    return { mice: mice, hunt: hunt, back: [u + .1, u + 1.1], eye: eye, surv: surv, young: young,
             nS: sandy.length, nD: dark.length,
             label: { sandy: clear([0, 1, 2, 4, 5, 6, 8, 9], gen1, true), dark: clear([3, 7], gen1, false),
                      young: clear(all.slice(10).filter(function (k) { return !mice[k].dark; }), mice, true),
                      darkSafe: surv[clear(dS, survP, false)], parent: surv[clear(dS, survP, true)],
                      next: clear(young.map(function (y, j) { return j; }), young, true) } };
  })();
  /* the step times: the hunt's own length sets the third */
  var NS3 = 10, NS4 = NS3 + Math.ceil((NSEL.back[1] + .3) * 10) / 10, NS5 = NS4 + 6, NSEND = NS5 + 7;
  /* a point of a curve from a through c to b */
  function qb(a, c, b, k) { var j = 1 - k; return [j * j * a[0] + 2 * j * k * c[0] + k * k * b[0], j * j * a[1] + 2 * j * k * c[1] + k * k * b[1]]; }
  /* where the owl is at the hunt's time u: on its branch (pa, how much of it shows), or flying (al): its talons at
     (x, y), turned by tilt, facing left with flip, with the mouse it carries. It opens its wings as it leaves the branch,
     and folds them as it lands on it again */
  function owlAt(u) {
    var H = NSEL.hunt, i, h, m, s, x, k, p, q, dir, al;
    if (u < H[0].t0 || u >= NSEL.back[1]) return { pa: 1, al: 0 };
    if (u >= NSEL.back[0]) {
      k = D.ease(seg(u, NSEL.back[0], NSEL.back[1]));
      p = qb([-140, -90], [10, -30], PERCH.feet, k); q = qb([-140, -90], [10, -30], PERCH.feet, Math.min(1, k + .02));
      al = 1 - seg(u, NSEL.back[1] - .15, NSEL.back[1]);
      return { x: p[0], y: p[1], flip: 0, tilt: Math.atan2(q[1] - p[1], q[0] - p[0]) * .3, carry: -1, al: al, pa: 1 - al };
    }
    for (i = 0; i < H.length; i++) {
      h = H[i]; if (u < h.t0 || u > h.t1) continue;
      m = NSEL.mice[h.m]; dir = h.flip ? -1 : 1;
      s = h.from === 'perch' ? PERCH.feet : [m.x - dir * 150, -140];
      x = [m.x + dir * 150, -160];
      if (u < h.grab) { k = D.ease(seg(u, h.t0, h.grab)); p = qb(s, [(s[0] + m.x) / 2, m.y - 16], [m.x, m.y], k); q = qb(s, [(s[0] + m.x) / 2, m.y - 16], [m.x, m.y], Math.min(1, k + .02)); }
      else if (u < h.grab + .12) { p = [m.x, m.y]; q = [m.x + dir, m.y]; }
      else { k = seg(u, h.grab + .12, h.t1); k = k * k; p = qb([m.x, m.y], [m.x + dir * 70, m.y - 20], x, k); q = qb([m.x, m.y], [m.x + dir * 70, m.y - 20], x, Math.min(1, k + .02)); }
      var ang = Math.atan2(q[1] - p[1], (q[0] - p[0]) * dir);
      al = i === 0 ? seg(u, h.t0, h.t0 + .15) : 1;
      return { x: p[0], y: p[1], flip: h.flip, tilt: dir * Math.max(-.5, Math.min(.5, ang * .3)), carry: u >= h.grab ? h.m : -1, al: al, pa: 1 - al };
    }
    return { pa: 0, al: 0 };
  }
  L.add('selectionfilm', Film({
    title: 'Natural selection, step by step',
    aria: 'Rock pocket mice on black lava rock at night. There are 10 parents: 8 have sandy fur, 2 have dark fur, which is hard to see on the black rock. Each has 2 young with the same fur: 30 mice, 20 % dark, more than the seeds can feed. An owl on a branch looks at the mice: it sees the sandy mice and marks them, swoops and carries them off, night after night. It catches 12 of the 24 sandy mice but only 1 of the 6 dark mice. The 17 survivors, 29 % dark, each have 2 young with the same fur. In the next generation, 34 mice, 29 % have dark fur, as the bar chart shows.',
    key: [['sandy', 'mouse with sandy fur'], ['darkm', 'mouse with dark fur'], ['owl', 'owl, a predator', [2]], ['seen', 'a mouse the owl sees', [2]], ['seed', 'seeds: food', [1, 2]]],
    pills: [['d', 'Dark fur:'], ['c', 'Caught by the owl:']],
    M: [0, 5, NS3, NS4, NS5, NSEND],
    steps: [
      { t: 0, h: 'Genetic variation', p: [['ig', 'Genetic variation.', 'card']] },
      { t: 5, h: 'Many offspring', p: [['ig', 'Many offspring.', 'card']] },
      { t: NS3, h: 'A struggle for survival', still: NS3 + NSEL.hunt[0].grab + .1, p: [['ig', 'A struggle for survival.', 'card'],
                                                  /* IB D4.1.3: overproduction and competition for resources limit the carrying capacity */
                                                  ['ib', 'IB Biology: food and space limit how many individuals an environment can support, its **carrying capacity**.']] },
      { t: NS4, h: 'Better adapted, more offspring', p: [['ig', 'Better adapted.', 'card'],
                                                         /* IB D4.1.5: fitness */
                                                         ['ib', 'The survival value and reproductive potential of a genotype is its **fitness**.']] },
      { t: NS5, h: 'Alleles passed on', p: [['ig', 'Alleles passed on.', 'card'],
                                             ['ig', 'Repeated over many generations, most mice on the lava become dark: the population is **adapted** to its environment.']] }
    ],
    make: function () {
      var W = 620, H = NSH, M = NSEL.mice, Y = NSEL.young, ADULT = 11, BABY = 5.5;
      D.owlImg('perch'); D.owlImg('fly');
      var SEEDS = (function () { var rs = D.rng(9), o = []; for (var j = 0; j < 12; j++) o.push([24 + rs() * (NSW - 48), 150 + rs() * 190, rs() * 3]); return o; })();
      function col(dark) { return dark ? C.darkMouse : C.sandyMouse; }
      /* where mouse k of the first generation is at time t, and its size: a young one is born beside its parent, then goes
         to a place of its own */
      function posOf(k, t) {
        var m = M[k]; if (m.parent < 0) return { x: m.x, y: m.y, s: ADULT, a: 1 };
        var u = t - 5; if (u < .3) return null;
        var pa = M[m.parent], bx = pa.x + m.side * 13, by = pa.y + 14, k2 = D.ease(seg(u, 1.6, 3.8));
        return { x: lerp(bx, m.x, k2), y: lerp(by, m.y, k2), s: lerp(BABY, ADULT, k2), a: clamp((u - .3) / .8) };
      }
      /* how many of each fur are alive, and the bar chart's title */
      function census(t) {
        if (t < NS3) { var born = t >= 5.7; return { s: born ? 24 : 8, d: born ? 6 : 2, of: 'the mice', title: 'this generation' }; }
        if (t < NS4) {
          var u = t - NS3, cs = 0, cd = 0;
          NSEL.hunt.forEach(function (h) { if (u >= h.grab) { if (M[h.m].dark) cd++; else cs++; } });
          return { s: NSEL.nS - cs, d: NSEL.nD - cd, cs: cs, cd: cd, of: 'the mice', title: 'this generation' };
        }
        var sd = NSEL.surv.filter(function (k) { return M[k].dark; }).length, ss = NSEL.surv.length - sd;
        if (t < NS5) return { s: ss, d: sd, cs: NSEL.nS - ss, cd: NSEL.nD - sd, of: 'the survivors', title: 'the survivors' };
        return { s: 2 * ss, d: 2 * sd, cs: NSEL.nS - ss, cd: NSEL.nD - sd, of: 'the mice', title: 'next generation' };
      }
      function ring(c, x, y, a) {
        c.save(); c.globalAlpha *= a * .9; c.strokeStyle = C.sun; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y + 1, 15.5, 0, TAU); c.stroke(); c.restore();
      }
      function draw(c, t) {
        D.frame(c, 0, 0, W, H, 16, function () {
          D.ground(c, 0, 0, NSW, H, '#3A332E', '#211C19');
          var r = D.rng(2); c.fillStyle = 'rgba(255,255,255,.035)';
          for (var i = 0; i < 120; i++) { c.beginPath(); c.arc(r() * NSW, r() * H, 2 + r() * 6, 0, TAU); c.fill(); }
          /* the seeds, the food the mice compete for (steps 2 and 3) */
          var sa = t < NS4 ? seg(t, 5.4, 6.2) : 0;
          if (sa > 0) { c.save(); c.globalAlpha *= sa; c.fillStyle = '#C8A26A'; SEEDS.forEach(function (q) { c.beginPath(); c.ellipse(q[0], q[1], 3.5, 2.2, q[2], 0, TAU); c.fill(); }); c.restore(); }
          var u = t - NS3, owl = t >= NS3 && t < NS4 + .5 ? owlAt(Math.min(u, NSEL.back[1] + 5)) : null;
          if (t < NS4) {
            /* the first generation, and the hunt */
            var ringA = 1 - seg(u, NSEL.back[0], NSEL.back[1]);
            M.forEach(function (m, k) {
              if (m.caught && t >= NS3 && u >= m.caught.grab) return;
              var p = posOf(k, t); if (!p) return;
              D.mouse(c, p.x, p.y, p.s, col(m.dark), { a: m.a, flip: m.flip, hide: m.dark, alpha: p.a });
              if (t >= NS3 && m.seen != null && u >= m.seen) {
                /* the owl's look reaches the mouse, then the ring stays */
                if (u < m.seen + .45 && u < NSEL.hunt[0].t0) {
                  var g = 1 - Math.abs(u - m.seen - .1) / .35;
                  if (g > 0) { c.save(); c.globalAlpha *= g * .7; c.strokeStyle = C.sun; c.lineWidth = 1.4; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(NSEL.eye[0], NSEL.eye[1]); c.lineTo(p.x, p.y); c.stroke(); c.restore(); }
                }
                ring(c, p.x, p.y, Math.min(1, (u - m.seen) / .2) * ringA);
              }
            });
          } else {
            /* the survivors and their young; then the young are the next generation */
            var u4 = t - NS4, u5 = t - NS5, pa = t < NS5 ? 1 : 1 - seg(u5, 0, 1.2);
            if (pa > 0) NSEL.surv.forEach(function (k) { var m = M[k]; D.mouse(c, m.x, m.y, ADULT, col(m.dark), { a: m.a, flip: m.flip, hide: m.dark, alpha: pa }); });
            Y.forEach(function (y) {
              var born = seg(u4, .5, 1.6), k2 = t < NS5 ? 0 : D.ease(seg(u5, .6, 3.6));
              if (born <= 0) return;
              D.mouse(c, lerp(y.x0, y.x, k2), lerp(y.y0, y.y, k2), lerp(BABY * born, ADULT, k2), col(y.dark), { a: y.a, flip: y.flip, hide: y.dark, alpha: born });
            });
          }
          /* the owl: on its branch, or flying with its talons forward; a mouse it has caught hangs from its talons */
          if (owl) {
            var gone = t >= NS4 ? 1 - seg(t, NS4, NS4 + .5) : 1;
            if (owl.pa > 0) D.owlPerched(c, PERCH.x, PERCH.y, PERCH.h, { alpha: owl.pa * gone });
            if (owl.al > 0) {
              c.save();
              if (owl.carry >= 0) D.mouse(c, owl.x - (owl.flip ? -4 : 4), owl.y + 8, ADULT, col(M[owl.carry].dark), { a: (owl.flip ? .5 : -.5) + owl.tilt, flip: owl.flip ? 0 : 1, hide: M[owl.carry].dark });
              D.owlFlying(c, owl.x, owl.y, 218, { a: owl.tilt, flip: owl.flip, alpha: owl.al });
              c.restore();
            }
          }
          /* the bar chart: the share of sandy and dark fur, with the numbers of mice */
          var n = census(t), tot = n.s + n.d, bx = NSW + 44, by = 76, bh = 196, bw = 52;
          c.strokeStyle = C.dim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(bx - 12, by); c.lineTo(bx - 12, by + bh); c.lineTo(W - 18, by + bh); c.stroke();
          [['sandy fur', n.s, C.sandyMouse], ['dark fur', n.d, '#8C7F76']].forEach(function (b, i) {
            var hh = bh * b[1] / tot, x = bx + i * (bw + 36);
            c.fillStyle = b[2]; c.fillRect(x, by + bh - hh, bw, hh);
            D.text(c, Math.round(100 * b[1] / tot) + ' %', x + bw / 2, by + bh - hh - 12, { size: 13 });
            D.text(c, b[0], x + bw / 2, by + bh + 16, { size: 12.5, weight: 500 });
            D.text(c, b[1] + ' mice', x + bw / 2, by + bh + 34, { size: 12, weight: 500, color: C.dim });
          });
          D.text(c, n.title, bx + 70, 40, { size: 13.5, color: C.net });
        });
      }
      function labels(t) {
        var it = [], u = t - NS3, lb = NSEL.label, m;
        it.push({ id: 'l', text: 'black lava rock', x: NSW - 40, y: 346, side: 'B' });
        if (t < 5) {
          m = M[lb.sandy]; it.push({ id: 's1', text: 'sandy fur: easy to see on the rock', x: m.x, y: m.y, side: 'T' });
          m = M[lb.dark]; it.push({ id: 'd1', text: 'dark fur: hard to see on the rock', x: m.x, y: m.y, side: 'B' });
        } else if (t < NS3) {
          /* once the young stand in their own places */
          var p = posOf(lb.young, t); if (p && t >= 8.8) it.push({ id: 'o', text: 'offspring: more than the food can support', x: p.x, y: p.y, side: 'T' });
        } else if (t < NS4) {
          var H0 = NSEL.hunt;
          if (u < H0[0].t0 || u >= NSEL.back[1]) it.push({ id: 'w', text: 'the owl sees the sandy mice', x: NSEL.eye[0], y: NSEL.eye[1], side: 'T' });
          for (var i = 0; i < 2; i++) if (u >= H0[i].t0 && u < H0[i].grab + .3) { m = M[H0[i].m]; it.push({ id: 'c', text: 'the owl catches a sandy mouse', x: m.x, y: m.y, side: 'T' }); }
          m = M[lb.darkSafe];
          it.push(u < NSEL.back[0] ? { id: 'd3', text: 'a dark mouse: hard to see', x: m.x, y: m.y, side: 'B' } : { id: 'sv', text: 'most dark mice survive', x: m.x, y: m.y, side: 'B' });
        } else if (t < NS5) {
          m = M[lb.parent]; if (t >= NS4 + .8) it.push({ id: 'y', text: 'survivors reproduce', x: m.x, y: m.y, side: 'T' });
        } else if (t >= NS5 + 3.6) {
          var yg = Y[lb.next]; it.push({ id: 'g', text: 'the next generation', x: yg.x, y: yg.y, side: 'T' });
        }
        return it;
      }
      function read(t, pill) {
        var n = census(t), tot = n.s + n.d;
        pill('d', Math.round(100 * n.d / tot) + ' % of ' + n.of + ' (' + n.d + ' of ' + tot + ')', 'ok');
        pill('c', t < NS3 || (n.cs + n.cd) === 0 ? 'none yet' : n.cs + ' of ' + NSEL.nS + ' sandy mice, ' + n.cd + ' of ' + NSEL.nD + ' dark mice', 'warn');
      }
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
    box.classList.add('widget--r');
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
