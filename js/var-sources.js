/* ============================================================
   var-sources.js: the four sources of genetic variation (18.1.10), drawn once for the film and for the station's picture.

   Daniel, 1 Dec 2026, on the film before this one: for mutation "you just show something in the chromosome. You don't really
   show a change in the sequence, so you don't really show a mutation"; for meiosis, showing it "shows that the alleles are
   separating, and that actually adds the variation"; random mating was "very awkwardly done, very ugly"; the sperm cells
   "can also be improved". So:
     0 mutation       the DNA is copied base by base, one base wrongly; copied again, the base pair is changed: a new allele
     1 meiosis        the two ways two pairs can be arranged, side by side, followed to the four gametes of each
     2 random mating  a population; chance chooses three pairs; each pair's own offspring
     3 fertilisation  the same egg cell three times, a different sperm cell each time: three different zygotes
   ONE STORY, ONE CODE. Gene 1 gives the colour of the fur: its old allele (cream band) sandy fur, the new allele (black
   band) dark fur, dominant, as in the rock pocket mice of station 7. Gene 2 is another gene, with two alleles (pale pink,
   dark pink). None of these is a base's colour (A blue, T red, G green, C yellow) and none is violet.
   Every frame is worked out from its step k, the step's own time u (seconds) and amb, the time of what never stops
   (tails, floating bases, breathing). o.mini: the small panel of the station's picture.
   ============================================================ */
(function (global) {
  'use strict';
  var D = global.VarDraw;
  if (!D) return;
  var C = D.C, seg = D.seg, ease = D.ease, lerp = D.lerp, clamp = D.clamp, TAU = D.TAU;
  var W = 600, H = 390;
  var DUR = [12, 12.5, 13, 14.5];
  var AT0 = [0, 12, 24.5, 37.5, 52];
  var MUM = ['#FB923C', '#C2410C'], DAD = ['#38BDF8', '#0E7490'];
  var AL = { S: '#FBEBCB', D: '#120E0C', p: '#FBCFE8', q: '#A21A55' };
  function out(k) { k = clamp(k); return 1 - Math.pow(1 - k, 3); }
  function back(k) { k = clamp(k); var s = 1.4; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }

  /* ---------------------------------------------------------------- a chromosome: one rod, or two copies (chromatids)
     joined at one point (rep 0 to 1); ONE band, the allele it carries */
  function chrom(c, x, y, L, w, col, band, bc, o) {
    o = o || {};
    var rep = o.rep || 0, cent = o.cent == null ? -.08 : o.cent, N = 18, apart = o.apart || 0;
    c.save(); c.translate(x, y); c.rotate(o.ang || 0); c.lineCap = 'round'; c.lineJoin = 'round';
    function path(side, u0, u1) {
      c.beginPath();
      for (var i = 0; i <= N; i++) {
        var u = lerp(u0, u1, i / N), d = Math.abs(u - cent), bend = side * rep * (w * .46 + w * .62 * Math.pow(d / .5, 1.7));
        c[i ? 'lineTo' : 'moveTo'](bend + side * apart + (side ? 0 : w * .12 * Math.sin(u * 5)), u * L);
      }
    }
    (rep > .01 ? [-1, 1] : [0]).forEach(function (side) {
      path(side, -.5, .5); c.strokeStyle = 'rgba(6,14,24,.75)'; c.lineWidth = w + 2.4; c.stroke();
      path(side, -.5, .5); c.strokeStyle = col; c.lineWidth = w; c.stroke();
      c.save(); c.translate(-w * .2, 0); path(side, -.46, .46); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = w * .24; c.stroke(); c.restore();
      if (bc == null) return;
      c.lineCap = 'butt';
      var hb = Math.max(.075, w * .46 / L), col2 = side > 0 && o.bc2 ? o.bc2 : bc;
      path(side, band - hb - 1.5 / L, band + hb + 1.5 / L); c.strokeStyle = 'rgba(6,14,24,.85)'; c.lineWidth = w + .4; c.stroke();
      path(side, band - hb, band + hb); c.strokeStyle = col2; c.lineWidth = w; c.stroke();
      if (col2 === AL.D) { path(side, band - hb - 2.6 / L, band - hb - 1.2 / L); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = w; c.stroke(); path(side, band + hb + 1.2 / L, band + hb + 2.6 / L); c.stroke(); }
      c.lineCap = 'round';
    });
    if (rep > .01 && !apart) { c.fillStyle = col; c.beginPath(); c.arc(0, cent * L, w * .5, 0, TAU); c.fill(); }
    c.restore();
  }
  /* ---------------------------------------------------------------- cells */
  function cellFill(c, x, y, r, tint) {
    var g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r * 1.05), t = tint || '120,185,235';
    g.addColorStop(0, 'rgba(' + t + ',.30)'); g.addColorStop(.75, 'rgba(' + t + ',.15)'); g.addColorStop(1, 'rgba(' + t + ',.26)');
    return g;
  }
  function cell(c, x, y, r, o) {
    o = o || {};
    c.fillStyle = cellFill(c, x, y, r, o.tint); c.strokeStyle = o.edge || 'rgba(196,226,250,.75)'; c.lineWidth = o.lw || 1.8;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
  }
  /* one cell becoming two, side by side (or one above the other): two circles of radius r, d apart, as one outline */
  function two(c, x, y, d, r, vert, o) {
    o = o || {};
    c.save(); c.translate(x, y); if (vert) c.rotate(Math.PI / 2);
    c.fillStyle = cellFill(c, 0, 0, r + d / 2, o.tint); c.strokeStyle = 'rgba(196,226,250,.75)'; c.lineWidth = 1.8;
    if (d >= 2 * r) { [-1, 1].forEach(function (s) { c.fillStyle = cellFill(c, s * d / 2, 0, r, o.tint); c.beginPath(); c.arc(s * d / 2, 0, r, 0, TAU); c.fill(); c.stroke(); }); }
    else { var a = Math.acos(d / 2 / r); c.beginPath(); c.arc(-d / 2, 0, r, a, TAU - a); c.arc(d / 2, 0, r, Math.PI + a, 3 * Math.PI - a); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }
  /* a level line with two short ends, over (-1) or under (1) what it holds: a name can end on its middle */
  function bracket(c, x0, x1, y, dirn, a) {
    c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(232,241,248,.75)'; c.lineWidth = 1.6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x0, y - 6 * dirn); c.lineTo(x0, y); c.lineTo(x1, y); c.lineTo(x1, y - 6 * dirn); c.stroke(); c.restore();
  }
  function ring(c, x, y, r, k) { c.strokeStyle = 'rgba(255,243,196,' + (k == null ? 1 : k) + ')'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  function tile(c, b, x, y, w, h, o) {
    o = o || {};
    c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha; c.translate(x + w / 2, y + h / 2); c.rotate(o.ang || 0); var s = o.s || 1; c.scale(s, s);
    var g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, D.mixHex(D.BASE[b], '#FFFFFF', .22)); g.addColorStop(1, D.BASE[b]);
    c.fillStyle = g; D.rr(c, -w / 2 + 1.2, -h / 2, w - 2.4, h, 4); c.fill();
    D.text(c, b, 0, .5, { size: Math.min(17, w * .6), color: '#0B1622', weight: 800 });
    c.restore();
  }

  /* ======================================================================================= 0. mutation */
  var OLD = 'CTTCAGGAACCTG', BAD = 5, WRONG = 'T';             /* the station 4 film's own gene, from its 5th base, and the same change: its 10th base, G, is copied wrongly as T */
  var CMP = OLD.split('').map(function (b) { return D.PAIR[b]; }).join(''), NEW = OLD.slice(0, BAD) + WRONG + OLD.slice(BAD + 1);
  var N = OLD.length, TW = 29.4, TX = 198, TH = 25, YU = 62, YL = 274;         /* the two copies' rows: old above, new below */
  var FREE = (function () { var r = D.rng(21), a = []; for (var i = 0; i < 2 * N; i++) a.push([TX + 8 + r() * (TW * N - 30), 134 + r() * 92, (r() - .5) * 1.3, r() * TAU]); return a; })();
  function tBase(i) { return 2.7 + i * .2 + (i > BAD ? .85 : 0); }          /* a short wait after the wrong base: it is seen */
  function again(i) { return 7.6 + i * .1; }
  function mutation(c, u, amb) {
    var open = ease(seg(u, 1.5, 2.6)), y1 = lerp(168, YU, open), y2 = lerp(168 + TH + 3, YL + TH + 3, open), div = ease(seg(u, 6.1, 7.3)), done = seg(u, 9.4, 10);
    /* the place on the chromosome, and its DNA beside it */
    var cx = 92, upY = lerp(196, 104, div), loY = lerp(196, 288, div), R = lerp(62, 54, div), bx = cx - 24, byU = upY - 21, byL = loY - 21;
    c.fillStyle = 'rgba(255,243,196,.07)';
    function wedge(px, py, a, b) { c.beginPath(); c.moveTo(px, py); c.lineTo(TX - 9, a); c.lineTo(TX - 9, b); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,243,196,.35)'; c.lineWidth = 1; c.stroke(); }
    var zoom = seg(u, .3, 1);
    c.save(); c.globalAlpha *= zoom;
    if (div <= 0) wedge(bx + 8, 172, y1 - 8, y2 + TH + 8);
    else { wedge(bx + 8, byU, YU - 8, YU + 2 * TH + 11); wedge(bx + 8, byL, YL - 8, YL + 2 * TH + 11); }
    c.restore();
    /* the cell that makes sperm cells: its chromosomes are copied with the DNA, and the two cells get one copy each */
    var rep = ease(seg(u, 2.7, 6));
    if (div <= 0) cell(c, cx, 196, 62); else two(c, cx, 196, loY - upY, R, true);
    [[-24, 0, 58, 10, DAD[0], -.4, 1], [-4, 4, 58, 10, DAD[1], -.4, 0], [17, 4, 36, 10, DAD[0], .12, 2], [36, 0, 36, 10, DAD[1], .12, 3]].forEach(function (q) {
      var gene1 = q[2] > 40, al = gene1 ? AL.S : null, changed = q[6] === 1 && done > .5 ? AL.D : al;
      if (div <= 0) chrom(c, cx + q[0], 196 + q[1], q[2], q[3] - 1.6 * rep, q[4], q[5], al, { rep: rep * .62 });
      else { chrom(c, cx + q[0], upY + q[1], q[2] * lerp(1, .9, div), q[3] - 1.2, q[4], q[5], al); chrom(c, cx + q[0], loY + q[1], q[2] * lerp(1, .9, div), q[3] - 1.2, q[4], q[5], changed); }
    });
    if (zoom > 0) { c.globalAlpha *= zoom; if (div <= 0) ring(c, bx + (rep > .3 ? 1 : 0), 172, lerp(12, 14, rep), .9); else { ring(c, bx, byU, 11, .9); ring(c, bx, byL, 11 + 5 * Math.sin(Math.PI * seg(u, 9.4, 10.2)), .95); } c.globalAlpha = c.globalAlpha / zoom; }
    /* free bases, until each is used */
    var i, k, f, x, y, b;
    for (i = 0; i < 2 * N; i++) {
      var low = i >= N, j = i % N, t0 = tBase(j); f = FREE[i]; b = low ? NEW.charAt(j) : CMP.charAt(j);
      k = out(seg(u, t0, t0 + .55));
      if (u < 2.1) continue;
      var tx = TX + j * TW, ty = low ? YL : YU + TH + 3, fl = seg(u, 2.1, 2.7);
      x = lerp(f[0] + 5 * Math.sin(amb * .9 + f[3]), tx, k); y = lerp(f[1] + 5 * Math.cos(amb * .8 + f[3] * 2), ty, k);
      tile(c, b, x, y, TW, TH, { ang: f[2] * (1 - k), s: lerp(.62, 1, k), alpha: lerp(.6 * fl, 1, k) });
    }
    if (u < 9.4) bracket(c, TX, TX + N * TW, y1 - 10, -1, 1 - seg(u, 7.2, 7.4));
    /* the two old strands */
    for (i = 0; i < N; i++) {
      tile(c, OLD.charAt(i), TX + i * TW, y1, TW, TH);
      var gone = ease(seg(u, 7.4, 8));
      if (gone < 1) tile(c, CMP.charAt(i), TX + i * TW, y2 + 18 * gone, TW, TH, { alpha: 1 - gone });
    }
    /* copied again: the strand with the wrong base gets a new partner; A pairs with the T */
    for (i = 0; i < N; i++) {
      var ta = again(i); if (u < 7.5) break; k = out(seg(u, ta, ta + .6)); if (k <= 0) continue;
      b = D.PAIR[NEW.charAt(i)]; f = FREE[i];
      tile(c, b, lerp(f[0], TX + i * TW, k), lerp(340, YL + TH + 3, k), TW, TH, { s: lerp(.6, 1, k), alpha: k, ang: f[2] * (1 - k) });
    }
    /* the place of the change */
    var mx = TX + BAD * TW, seen = seg(u, tBase(BAD) + .45, tBase(BAD) + .75);
    if (seen > 0) {
      c.save(); c.globalAlpha *= seen; c.strokeStyle = C.white; c.lineWidth = 2.8;
      var dy = u < 7.4 || u > again(BAD) + .5 ? 2 * TH + 3 : TH;
      D.rr(c, mx - 1.5, YL - 4, TW + 3, dy + 8, 6); c.stroke();
      if (done > 0) { c.globalAlpha *= done; c.strokeStyle = 'rgba(255,255,255,.75)'; c.setLineDash([4, 4]); D.rr(c, mx - 1.5, YU - 4, TW + 3, 2 * TH + 11, 6); c.stroke(); c.setLineDash([]);
        D.arrow(c, mx + TW / 2, YU + 2 * TH + 20, mx + TW / 2, YL - 16, 7, C.net, { head: 14, headW: 10 }); }
      c.restore();
    }
  }
  function mutationNames(u) {
    var it = [], mid = TX + N * TW / 2, mx = TX + (BAD + .5) * TW, low = YL + 2 * TH + 7;
    if (u < 2.2) { it.push({ id: 'cell', text: 'a cell that makes sperm cells', x: 92, y: 134, side: 'T' }, { id: 'gene', text: 'part of one gene: its sequence of bases', x: mid, y: lerp(168, YU, ease(seg(u, 1.5, 2.6))) - 10, side: 'T' }); }
    else if (u < 7.4) {
      it.push({ id: 'copy', text: 'the DNA is copied', x: mid, y: YU - 10, side: 'T' });
      if (u > tBase(BAD) + .5) it.push({ id: 'bad', text: 'one base copied wrongly: T, not G', x: mx, y: low, side: 'B' });
    } else {
      it.push({ id: 'old', text: 'the old allele: G\u00a0with\u00a0C', x: mx, y: YU - 4, side: 'T' });
      if (u > again(BAD) + .4) it.push({ id: 'new', text: u > 9.4 ? 'a new allele: T\u00a0with\u00a0A' : 'copied again: A\u00a0pairs with\u00a0T', x: mx, y: low, side: 'B' });
      if (u < 9.4) it.push({ id: 'div', text: 'the cell has divided (mitosis)', x: 92, y: 50, side: 'T' });
      if (u > 9.6) it.push({ id: 'here', text: 'this cell has the new allele', x: 92, y: 342, side: 'B' });
    }
    return it;
  }

  /* ======================================================================================= 1. meiosis */
  /* a chromosome of the father: [pair, whose copy, gene's allele]. The new allele is on one of the long pair */
  function pairOf(pair, m) { return { long: pair === 0, col: DAD[m], al: pair === 0 ? (m ? AL.S : AL.D) : (m ? AL.q : AL.p) }; }
  function one(c, pair, m, x, y, s, rep, ang) {
    var q = pairOf(pair, m);
    chrom(c, x, y, (q.long ? 50 : 31) * s, 9 * s, q.col, q.long ? -.3 : .16, q.al, { rep: rep, ang: ang || 0 });
  }
  function spindle(c, x, y, half, cents, a) {
    c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(214,236,252,.38)'; c.lineWidth = 1;
    [-1, 1].forEach(function (s) { cents.forEach(function (q) { c.beginPath(); c.moveTo(x + s * half, y); c.quadraticCurveTo(x + s * half * .5, q[1], q[0], q[1]); c.stroke(); }); });
    c.restore();
  }
  function meiosisHalf(c, cx, u, alt) {
    var Y1 = 74, Y2 = 198, Y3 = 316, R1 = 60, R2 = 42, R3 = 31, X2 = 72, X3 = 36;
    var rep = ease(seg(u, .8, 2)), meet = ease(seg(u, 2, 3.3)), hold = seg(u, 3.3, 3.8);
    var sep = ease(seg(u, 4.2, 5.7)), down = ease(seg(u, 5.6, 6.5)), sep2 = ease(seg(u, 7, 8.2)), down2 = ease(seg(u, 8.1, 8.9));
    /* where each of the four chromosomes lies at first, and when the pairs stand at the middle of the cell */
    var sh = alt ? 1 : -1, first = [[-27, -14, .3], [25, -8, -.35], [sh * 17, 37, sh * .7], [-sh * 16, 33, -sh * .5]];
                                         /* the short pair the other way round */
    var mid = [[-13, -17], [13, -17], [sh * 12, 30], [-sh * 12, 30]];
    var PR = [[0, 0], [0, 1], [1, 0], [1, 1]];
    function side(i) { return mid[i][0] < 0 ? -1 : 1; }
    function inTwo(i) { return PR[i][0] ? [13, 4] : [-11, -2]; }          /* its place in one of the two cells */
    var back1 = seg(u, 5.8, 6.5), back2 = seg(u, 8.2, 8.8);
    bracket(c, cx - 118, cx + 118, 8, -1, 1);                    /* the whole half: its name ends on it at every moment */
    /* the tree's lines, drawn once the cells have gone down */
    c.strokeStyle = 'rgba(196,226,250,.42)'; c.lineWidth = 1.4;
    [-1, 1].forEach(function (s) {
      if (back1 > 0) { c.save(); c.globalAlpha *= u < 7 ? back1 : Math.max(1 - seg(u, 7, 7.3), back2); c.beginPath(); c.moveTo(cx + s * R1 * .58, Y1 + R1 * .84); c.lineTo(cx + s * X2, Y2 - R2); c.stroke(); c.restore(); }
      if (back2 > 0) [-1, 1].forEach(function (z) { c.save(); c.globalAlpha *= back2; c.beginPath(); c.moveTo(cx + s * X2 + z * 16, Y2 + R2 * .92); c.lineTo(cx + s * X2 + z * X3, Y3 - R3); c.stroke(); c.restore(); });
    });
    /* the first cell; after its division it stands above as the record of how its pairs stood */
    var a1 = u < 4.2 ? 1 : .62 * back1;
    if (a1 > 0) {
      c.save(); c.globalAlpha *= a1;
      cell(c, cx, Y1, R1);
      if (meet > .75) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([3, 4]); c.lineWidth = 1; c.beginPath(); c.moveTo(cx, Y1 - R1 + 4); c.lineTo(cx, Y1 + R1 - 4); c.stroke(); c.setLineDash([]); }
      if (hold > 0) spindle(c, cx, Y1, R1 - 5, mid.map(function (q) { return [cx + q[0], Y1 + q[1] - 3]; }), hold);
      PR.forEach(function (q, i) { var p = first[i], m = mid[i]; one(c, q[0], q[1], cx + lerp(p[0], m[0], meet), Y1 + lerp(p[1], m[1], meet), .92, rep * .85, p[2] * (1 - meet)); });
      c.restore();
    }
    /* one of each pair goes to each side, and the cell becomes two */
    var a2 = u < 4.2 ? 0 : u < 7 ? 1 : .6 * back2;
    if (a2 > 0) {
      var y = lerp(Y1, Y2, u < 7 ? down : 1), sp1 = u < 7 ? sep : 1;
      c.save(); c.globalAlpha *= a2;
      two(c, cx, y, 2 * X2 * sp1, lerp(R1, R2, sp1), false);
      if (sp1 < 1) spindle(c, cx, y, lerp(R1 - 5, X2 + R2 - 8, sp1), PR.map(function (q, i) { return [cx + lerp(mid[i][0], side(i) * X2, sp1), y + lerp(mid[i][1], inTwo(i)[1], sp1)]; }), 1 - sp1);
      PR.forEach(function (q, i) { var w = inTwo(i); one(c, q[0], q[1], cx + lerp(mid[i][0], side(i) * X2 + w[0], sp1), y + lerp(mid[i][1], w[1], sp1), lerp(.92, .8, sp1), .85); });
      c.restore();
    }
    /* the two copies of each chromosome separate, and each cell becomes two: four gametes */
    if (u >= 7) [-1, 1].forEach(function (s) {
      var x = cx + s * X2, yy = lerp(Y2, Y3, down2);
      two(c, x, yy, 2 * X3 * sep2, lerp(R2, R3, sep2), false);
      PR.forEach(function (q, i) {
        if (side(i) !== s) return;
        var w = inTwo(i);
        if (sep2 < .12) one(c, q[0], q[1], x + w[0], yy + w[1], .8, .85);
        else [-1, 1].forEach(function (z) { one(c, q[0], q[1], x + lerp(w[0] + z * 4, z * X3 + (q[0] ? 8 : -7), sep2), yy + lerp(w[1], q[0] ? 2 : 0, sep2), lerp(.8, .76, sep2), 0); });
      });
    });
    /* one gamete of each kind */
    var pick = seg(u, 9.6, 10.2);
    if (pick > 0) {
      [-1, 1].forEach(function (s) { ring(c, cx + s * X2 - X3, Y3, R3 + 4, pick); });
      }
    var brk = seg(u, 8.8, 9.2); if (brk > 0) bracket(c, cx - 139, cx + 139, 360, 1, brk);
  }
  function meiosis(c, u) {
    c.strokeStyle = 'rgba(190,220,245,.16)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(300, 14); c.lineTo(300, H - 14); c.stroke();
    meiosisHalf(c, 150, u, false); meiosisHalf(c, 450, u, true);
  }
  function meiosisNames(u) {
    var it = [], one1 = u < 2.4;
    it.push({ id: 'a', text: one1 ? 'a cell that makes sperm cells' : 'one arrangement of the pairs', x: 150, y: 8, side: 'T' }, { id: 'b', text: one1 ? 'another of these cells' : 'the other arrangement', x: 450, y: 8, side: 'T' });
    if (u > 9.9) it.push({ id: 'g', text: 'two kinds of gamete (ringed)', x: 150, y: 360, side: 'B' }, { id: 'h', text: 'two other kinds (ringed)', x: 450, y: 360, side: 'B' });
    else if (u > 8.9) it.push({ id: 'g', text: 'four gametes', x: 150, y: 360, side: 'B' }, { id: 'h', text: 'four gametes', x: 450, y: 360, side: 'B' });
    return it;
  }
  /* ======================================================================================= 2. random mating */
  /* eight mice of one population: place (x, the ground under it), size, female or male, its two alleles of the fur gene */
  var POP = [
    { x: 58, y: 88, s: 20, f: 1, g: 'SS' }, { x: 204, y: 84, s: 20, f: 0, g: 'DS' }, { x: 346, y: 88, s: 20, f: 1, g: 'DD' }, { x: 486, y: 84, s: 20, f: 0, g: 'SS' },
    { x: 122, y: 166, s: 23, f: 0, g: 'SS' }, { x: 266, y: 169, s: 23, f: 1, g: 'DS' }, { x: 408, y: 166, s: 23, f: 0, g: 'DS' }, { x: 546, y: 169, s: 23, f: 1, g: 'SS' }
  ];
  var PAIRS = [{ f: 0, m: 6, kids: ['SS', 'DS', 'SS'], look: [5, 1, 2, 4, 7, 3, 0, 6] }, { f: 5, m: 1, kids: ['DD', 'SS', 'DS'], look: [7, 4, 2, 3, 5, 1] }, { f: 2, m: 3, kids: ['DS', 'DS', 'DS'], look: [7, 4, 2, 3] }];
  var SLOT = [104, 300, 496], PT = 3.75;
  function dark(g) { return g.indexOf('D') >= 0; }
  function chips(c, x, y, g, sz) {
    for (var i = 0; i < 2; i++) {
      var cx = x + (i - .5) * (sz + 2.5) - sz / 2;
      c.fillStyle = 'rgba(6,14,24,.9)'; D.rr(c, cx - 1.4, y - sz / 2 - 1.4, sz + 2.8, sz + 2.8, 3.4); c.fill();
      c.fillStyle = g.charAt(i) === 'D' ? AL.D : AL.S; D.rr(c, cx, y - sz / 2, sz, sz, 2.6); c.fill();
      c.strokeStyle = g.charAt(i) === 'D' ? 'rgba(255,255,255,.9)' : 'rgba(6,14,24,.4)'; c.lineWidth = 1.2; c.stroke();
    }
  }
  function sign(c, x, y, f) {                                   /* female or male, drawn (a font's own sign is not the same everywhere) */
    c.save(); c.strokeStyle = f ? '#FFD7B0' : '#BDE6FF'; c.lineWidth = 1.9; c.lineCap = 'round'; c.lineJoin = 'round';
    if (f) { c.beginPath(); c.arc(x, y - 3, 4.4, 0, TAU); c.moveTo(x, y + 1.6); c.lineTo(x, y + 9); c.moveTo(x - 3.4, y + 5.6); c.lineTo(x + 3.4, y + 5.6); c.stroke(); }
    else { c.beginPath(); c.arc(x - 1.6, y + 2, 4.4, 0, TAU); c.moveTo(x + 1.6, y - 1.2); c.lineTo(x + 6.4, y - 6); c.moveTo(x + 2.6, y - 6.2); c.lineTo(x + 6.6, y - 6.2); c.lineTo(x + 6.6, y - 2.2); c.stroke(); }
    c.restore();
  }
  var STONES = [[18, 128, 9], [150, 118, 7], [318, 124, 10], [446, 118, 6], [582, 122, 9], [196, 196, 8], [474, 196, 8], [30, 200, 7]], GRASS = [[148, 70], [300, 66], [424, 74], [560, 70], [16, 84], [200, 132], [342, 200], [590, 206]];
  function ground(c) {
    var g = c.createLinearGradient(0, 30, 0, H); g.addColorStop(0, 'rgba(96,78,58,0)'); g.addColorStop(.14, 'rgba(96,78,58,.6)'); g.addColorStop(1, 'rgba(58,46,34,.96)');
    c.fillStyle = g; c.fillRect(0, 30, W, H - 30);
    var r = D.rng(5); for (var i = 0; i < 110; i++) { var yy = 66 + Math.pow(r(), .8) * (H - 72), s = .6 + 2.2 * (yy / H); c.fillStyle = 'rgba(' + (r() < .5 ? '255,232,200' : '10,8,6') + ',' + (.04 + r() * .09) + ')'; c.beginPath(); c.ellipse(r() * W, yy, s * 1.6, s * .7, 0, 0, TAU); c.fill(); }
    STONES.forEach(function (q) { var a = c.createLinearGradient(0, q[1] - q[2], 0, q[1] + q[2] * .6); a.addColorStop(0, '#8A7866'); a.addColorStop(1, '#4A3D31'); c.fillStyle = a; c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * .55, 0, 0, TAU); c.fill(); });
    c.strokeStyle = 'rgba(150,158,96,.6)'; c.lineWidth = 1.2; c.lineCap = 'round';
    GRASS.forEach(function (q) { for (var j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(q[0] + j, q[1]); c.quadraticCurveTo(q[0] + j * 1.6, q[1] - 6, q[0] + j * 3.6, q[1] - 11 + Math.abs(j) * 1.6); c.stroke(); } });
  }
  function shadow(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(x, y + s * .88, s * 1.5, s * .3, 0, 0, TAU); c.fill(); }
  function mating(c, u, amb) {
    ground(c);
    bracket(c, 24, W - 24, 46, -1, 1);
    /* the three places in front, where a pair meets */
    SLOT.forEach(function (x, n) {
      var on = seg(u, .4 + n * PT, 1 + n * PT);
      c.fillStyle = 'rgba(8,14,22,' + (.16 + .2 * on) + ')'; c.strokeStyle = 'rgba(255,243,196,' + (.12 + .4 * on) + ')'; c.lineWidth = 1.4; D.rr(c, x - 94, 212, 188, 170, 14); c.fill(); c.stroke();
    });
    var where = POP.map(function (q) { return { x: q.x, y: q.y, s: q.s, flip: q.x > 300 ? 1 : 0, hop: 0 }; }), chosen = {};
    PAIRS.forEach(function (pr, n) {
      var t0 = n * PT + .3;
      [pr.f, pr.m].forEach(function (ix, side) {
        var go = seg(u, t0 + 1.4 + side * .55, t0 + 2.2 + side * .55);      /* one after the other, so they do not meet on the way */
        if (u >= t0 + 1.3) chosen[ix] = n;
        if (go > 0) {
          var q = POP[ix], e = ease(go), w = where[ix], tx = SLOT[n] + (side ? 46 : -46);
          w.x = lerp(q.x, tx, e); w.y = lerp(q.y, 262, ease(go * 1.35)); w.s = lerp(q.s, 24, e); w.hop = go < 1 ? Math.abs(Math.sin(go * Math.PI * 4)) * 12 : 0;
          w.flip = go < .96 ? (tx < q.x ? 1 : 0) : side;                     /* it faces where it goes, then its mate */
        }
      });
    });
    /* chance: a light goes from mouse to mouse, slower and slower, and stays on one female and one male */
    PAIRS.forEach(function (pr, n) {
      var t0 = n * PT + .3, s = seg(u, t0, t0 + 1.3); if (s <= 0 || u > t0 + 1.9) return;
      var fem = pr.look.filter(function (ix) { return POP[ix].f; }), mal = pr.look.filter(function (ix) { return !POP[ix].f; });
      var st = Math.floor(out(s) * 7.99);
      var fi = s >= 1 ? pr.f : fem[(st + (fem.indexOf(pr.f) - 7) + 70 * fem.length) % fem.length], mi = s >= 1 ? pr.m : mal[(st + (mal.indexOf(pr.m) - 7) + 70 * mal.length) % mal.length];
      [fi, mi].forEach(function (ix) { var q = where[ix]; c.strokeStyle = C.net; c.lineWidth = s >= 1 ? 3 : 2; c.fillStyle = 'rgba(255,243,196,' + (s >= 1 ? .26 : .14) + ')'; c.beginPath(); c.ellipse(q.x, q.y + q.s * .8, q.s * 2, q.s * .62, 0, 0, TAU); c.fill(); c.stroke(); });
    });
    /* where a mouse of a pair was: it stays there, very faint, so the population is still seen */
    POP.forEach(function (q, ix) { if (Math.abs(where[ix].x - q.x) > 24 || Math.abs(where[ix].y - q.y) > 24) D.mouse(c, q.x, q.y, q.s, dark(q.g) ? C.darkMouse : C.sandyMouse, { flip: q.x > 300 ? 1 : 0, alpha: .2 }); });
    where.map(function (w, ix) { return ix; }).sort(function (a, b) { return where[a].y - where[b].y; }).forEach(function (ix) {
      var w = where[ix], q = POP[ix], wait = chosen[ix] == null && u > 2 ? .9 : 1;
      shadow(c, w.x, w.y, w.s);
      D.mouse(c, w.x, w.y - w.hop, w.s, dark(q.g) ? C.darkMouse : C.sandyMouse, { flip: w.flip, alpha: wait, breath: Math.sin(amb * 2.6 + ix * 1.7) });
      var up = w.y - w.hop - w.s * .95 - 10;
      sign(c, w.x - 22, up, q.f); chips(c, w.x + 6, up, q.g, 12.5);
    });
    /* the pair's own offspring */
    PAIRS.forEach(function (pr, n) {
      var t0 = n * PT + 3;
      pr.kids.forEach(function (g, j) {
        var a = seg(u, t0 + j * .22, t0 + j * .22 + .5); if (a <= 0) return;
        var x = SLOT[n] + (j - 1) * 59, y = 331, s = 15 * back(a);
        shadow(c, x, y, s * .95);
        D.mouse(c, x, y, s, dark(g) ? C.darkMouse : C.sandyMouse, { flip: j === 2 ? 1 : 0, alpha: clamp(a * 2), breath: Math.sin(amb * 3.4 + j + n * 2) });
        c.save(); c.globalAlpha *= a; chips(c, x, y + 33, g, 11.5); c.restore();
      });
    });
  }
  function matingNames(u) {
    var it = [{ id: 'p', text: u < 1.8 ? 'one population, many generations later' : 'any male may mate with any female', x: 300, y: 46, side: 'T' }];
    PAIRS.forEach(function (pr, n) { if (u > n * PT + 3.2) it.push({ id: 'o' + n, text: ['one pair and its offspring', 'another pair, different offspring', 'a third pair, different offspring'][n], x: SLOT[n], y: 382, side: 'B' }); });
    return it;
  }

  /* ======================================================================================= 3. random fertilisation */
  var EX = 425, EY = 132, ER = 66, RT = 4.3;
  var KIND = [['D', 'p'], ['D', 'q'], ['S', 'p'], ['S', 'q']], WIN = [{ j: 5, k: 3 }, { j: 2, k: 0 }, { j: 8, k: 1 }], EGG = ['S', 'p'];
  var SP = (function () {
    var r = D.rng(8), runs = [];
    for (var n = 0; n < 3; n++) {
      var a = [];
      for (var j = 0; j < 12; j++) {
        var col = j % 3, row = Math.floor(j / 3), kind = j === WIN[n].j ? WIN[n].k : (j + n * 3 + row) % 4;
        a.push({ x: 14 + col * 52 + r() * 18 + (row % 2) * 12, y: 34 + row * 52 + r() * 16 + n * 3, k: kind, ang: lerp(-1, 1, (row + .5) / 4) + (r() - .5) * .3, sp: .72 + r() * .2, w: r() * TAU, stop: 7 + r() * 16 + col * 1.5 });
      }
      /* the first one there has the straightest, shortest way */
      a[WIN[n].j].ang = [.1, -.55, .5][n]; a[WIN[n].j].sp = 1; a[WIN[n].j].stop = 0;
      a[WIN[n].j].x = 120;
      /* the ones that arrive after it stay outside, apart from each other */
      var late = a.filter(function (q, j) { return j !== WIN[n].j; }); late.sort(function (p, q) { return p.y - q.y; });
      late.forEach(function (q, j) { var g = lerp(-1.02, 1.02, j / (late.length - 1)); if (Math.abs(g - a[WIN[n].j].ang) < .1) g += .14; q.ang = g; q.far = 8 + (j % 2) * 26; });
      runs.push(a);
    }
    return runs;
  })();
  function spermAt(q, n, j, v) {
    var win = j === WIN[n].j, k = win ? ease(seg(v, .1, 1.55)) : out(seg(v, .1, 2.5 + (1 - q.sp))), reach = win ? ER + 6 : ER + 18 + q.far;
    var tx = EX - Math.cos(q.ang) * reach, ty = EY + Math.sin(q.ang) * reach;
    var wob = Math.sin(v * 3.1 + q.w) * 9 * (1 - k), x = lerp(q.x, tx, k), y = lerp(q.y, ty, k) + wob, inn = win ? ease(seg(v, 1.55, 2.1)) : 0;
    var aim = Math.atan2(EY - y, EX - x), dirn = lerp(Math.atan2(ty - q.y, tx - q.x), aim, k);
    if (win) { x = lerp(x, EX - Math.cos(q.ang) * (ER - 22), inn); y = lerp(y, EY + Math.sin(q.ang) * (ER - 22), inn); }
    return { x: x, y: y, a: dirn, win: win, inn: inn };
  }
  function sperm(c, q, n, j, v, amb) {
    var p = spermAt(q, n, j, v), win = p.win;
    if (win && v > 2.3) return;
    D.sperm(c, p.x, p.y, p.a, 1.12, [AL[KIND[q.k][0]], AL[KIND[q.k][1]]], { t: amb * (win ? 1.15 : .9) + q.w, hi: win && v > 1.2 && v < 2.1, tail: 1 - p.inn, alpha: win ? 1 - seg(v, 2, 2.3) : 1 });
  }
  function shade(al) { return DAD[al === 'S' || al === 'q' ? 1 : 0]; }      /* as in the cell of step 2 */
  function inCell(c, x, y, s, fa, k) {                          /* a cell's chromosomes: the egg cell's, and (k) the sperm cell's */
    chrom(c, x - 13 * s, y, 34 * s, 7.4 * s, MUM[0], -.3, AL[EGG[0]]); chrom(c, x + 9 * s, y + 1, 22 * s, 7.4 * s, MUM[0], .16, AL[EGG[1]]);
    if (fa && k > 0) { c.save(); c.globalAlpha *= k; chrom(c, x - 2.5 * s, y, 34 * s, 7.4 * s, shade(fa[0]), -.3, AL[fa[0]]); chrom(c, x + 19.5 * s, y + 1, 22 * s, 7.4 * s, shade(fa[1]), .16, AL[fa[1]]); c.restore(); }
  }
  function fertilisation(c, u, amb) {
    var n = Math.min(2, Math.floor(Math.max(0, u - .2) / RT)), v = u - .2 - n * RT, fresh = (n ? seg(v, 0, .35) : 1) * lerp(1, .22, seg(v, 3.05, 3.5)), i, w0 = v;
    /* at the end the egg cell and the sperm cells are seen once more, as they were before fertilisation, over the three zygotes */
    var end = n === 2 && v > 4.3; if (end) { fresh = ease(seg(v, 4.3, 4.9)); w0 = 1.15; }
    /* the results so far: each zygote, and the offspring it becomes */
    c.strokeStyle = 'rgba(190,220,245,.18)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(16, 258); c.lineTo(W - 16, 258); c.stroke();
    var fly = ease(seg(v, 3.05, 3.8));
    SLOT.forEach(function (sx, m) {
      var there = m < n ? 1 : m === n ? seg(v, 3.5, 3.85) : 0, fa = KIND[WIN[m].k];
      if (there <= 0) { c.strokeStyle = 'rgba(190,220,245,.28)'; c.setLineDash([4, 5]); c.lineWidth = 1.2; c.beginPath(); c.arc(sx - 44, 322, 37, 0, TAU); c.stroke(); c.setLineDash([]); return; }
      c.save(); c.globalAlpha *= there;
      cell(c, sx - 44, 322, 37, { tint: '251,170,100', edge: 'rgba(255,214,170,.85)' });
      inCell(c, sx - 47, 322, .92, fa, 1);
      c.restore();
      var mk = m < n ? 1 : seg(v, 3.75, 4.15);
      if (mk > 0) { c.save(); c.globalAlpha *= mk; D.arrow(c, sx + 2, 322, sx + 24, 322, 5, C.net, { head: 10, headW: 8 }); shadow(c, sx + 62, 322, 17); D.mouse(c, sx + 62, 322, 17 * back(mk), dark(fa[0] + EGG[0]) ? C.darkMouse : C.sandyMouse, { breath: Math.sin(amb * 2.6 + m) }); c.restore(); }
    });
    /* the egg cell */
    c.save(); c.globalAlpha *= fresh;
    var block = ease(seg(w0, 1.8, 2.4));
    var z = c.createRadialGradient(EX, EY, ER, EX, EY, ER + 15); z.addColorStop(0, 'rgba(255,232,200,' + (.1 + .2 * block) + ')'); z.addColorStop(1, 'rgba(255,232,200,' + (.22 + .3 * block) + ')');
    c.fillStyle = z; c.strokeStyle = 'rgba(255,232,200,' + (.4 + .5 * block) + ')'; c.lineWidth = 1.2 + 1.6 * block; c.beginPath(); c.arc(EX, EY, ER + 13, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#4A3424'; c.beginPath(); c.arc(EX, EY, ER, 0, TAU); c.fill();
    cell(c, EX, EY, ER, { tint: '251,160,90', edge: '#FDBA74', lw: 2.2 });
    var r = D.rng(13); c.fillStyle = 'rgba(255,220,180,.16)'; for (i = 0; i < 46; i++) { var a = r() * TAU, q = Math.sqrt(r()) * (ER - 8); c.beginPath(); c.arc(EX + Math.cos(a) * q, EY + Math.sin(a) * q, 1 + r() * 1.6, 0, TAU); c.fill(); }
    /* the two nuclei meet and fuse */
    var go = ease(seg(w0, 2.1, 2.8)), fuse = ease(seg(w0, 2.6, 3.05)), w = SP[n][WIN[n].j], fa = KIND[WIN[n].k];
    var nx = EX - Math.cos(w.ang) * (ER - 22) * (1 - go), ny = EY + Math.sin(w.ang) * (ER - 22) * (1 - go);
    c.fillStyle = 'rgba(10,20,34,.6)'; c.strokeStyle = 'rgba(255,220,180,.5)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(EX, EY, lerp(27, 34, fuse), 0, TAU); c.fill(); c.stroke();
    if (w0 > 2 && fuse < 1) { c.save(); c.globalAlpha *= seg(w0, 2, 2.3) * (1 - fuse); c.fillStyle = 'rgba(16,60,90,.85)'; c.strokeStyle = DAD[0]; c.beginPath(); c.arc(nx, ny, lerp(10, 20, go), 0, TAU); c.fill(); c.stroke();
      chrom(c, nx - 4, ny, 20, 5, shade(fa[0]), -.3, AL[fa[0]]); chrom(c, nx + 5, ny, 13, 5, shade(fa[1]), .16, AL[fa[1]]); c.restore(); }
    inCell(c, EX - 3, EY, 1.02, fa, fuse);
    c.restore();
    /* many sperm cells, each with its own combination; any one may be the first */
    c.save(); c.globalAlpha *= fresh;
    SP[n].forEach(function (s, j) { if (j !== WIN[n].j) sperm(c, s, n, j, w0, amb); });
    sperm(c, SP[n][WIN[n].j], n, WIN[n].j, w0, amb);
    c.restore();
    /* the zygote goes down to its place */
    if (fly > 0 && fly < 1) { c.save(); c.globalAlpha *= seg(v, 3.05, 3.2); var fx = lerp(EX, SLOT[n] - 44, fly), fy = lerp(EY, 322, fly); c.fillStyle = '#33261C'; c.beginPath(); c.arc(fx, fy, lerp(ER, 37, fly), 0, TAU); c.fill(); cell(c, fx, fy, lerp(ER, 37, fly), { tint: '251,170,100', edge: 'rgba(255,214,170,.85)' }); inCell(c, fx - 3, fy, lerp(1.02, .92, fly), fa, 1); c.restore(); }
  }
  function fertilisationNames(u) {
    var n = Math.min(2, Math.floor(Math.max(0, u - .2) / RT)), v = u - .2 - n * RT;
    var it = [];
    var last = n === 2 && v > 4.6;
    if (last) v = 1.15;
    if (v < 3.4) {
      /* the name's line stays on one sperm cell of the run, the second from the top */
      var j2 = SP[n].map(function (q, j) { return j; }).filter(function (j) { return j !== WIN[n].j; }).sort(function (p, q) { return SP[n][p].ang - SP[n][q].ang; })[1], p2 = spermAt(SP[n][j2], n, j2, v);
      it.push({ id: 's', text: 'many sperm cells, genetically different', x: p2.x, y: p2.y - 9, side: 'T' }, { id: 'e', text: v > 3 ? 'the zygote' : n && !last ? 'the same egg cell' : 'one egg cell', x: EX + 52, y: EY - 59, side: 'T' });
    }
    SLOT.forEach(function (x, m) { if (m < n || last || (m === n && v > 3.8)) it.push({ id: 'z' + m, text: ['one possible zygote', 'another possible zygote', 'a third possible zygote'][m], x: x - 44, y: 359, side: 'B' }); });
    return it;
  }

  var DRAW = [mutation, meiosis, mating, fertilisation], NAMES = [mutationNames, meiosisNames, matingNames, fertilisationNames];
  global.VarSources = {
    W: W, H: H, DUR: DUR, AT: AT0, AL: AL, PAIRS: PAIRS, POP: POP, SP: SP, WIN: WIN, KIND: KIND, EGG: EGG, OLD: OLD, NEW: NEW, BAD: BAD,
    step: function (t) { for (var k = 3; k > 0; k--) if (t >= AT0[k]) return k; return 0; },
    draw: function (c, k, u, amb) { c.save(); c.globalAlpha *= lerp(.25, 1, ease(seg(u, 0, .35))); DRAW[k](c, u, amb || 0); c.restore(); },
    names: function (k, u) { return NAMES[k](u); },
    chrom: chrom
  };
})(window);
