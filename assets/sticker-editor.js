/* MOUV. sticker text editor
   ─ draws the site's product stickers on <canvas> with the same type as the
     static PNGs (KR: Glacial Indifference for Latin/digits falling through to
     Freesentation 500/700 for Hangul · EN: Glacial Indifference + Libre Caslon
     Text) so Kate can retype the copy and get a transparent PNG.
   ─ preview and export are the same drawing code: what she sees is the file. */
(function () {
  'use strict';

  var COPY = window.STICKER_COPY || [];
  var DSF = 2;

  var FAM = {
    F: 'Freesentation',
    L: 'Lora',
    G: 'Glacial Indifference',
    C: 'Libre Caslon Text',
    P: 'Playfair Display',
    N: 'Neujoh'
  };

  /* cards whose big line is an editorial serif italic instead of the usual
     face (KR collagen 01 · "Sip & Glow") */
  var SERIF_TITLE = { kr: { collagen: 1 } };

  /* ───────────────────────────── type specs ───────────────────────────── */
  /* every number here is taken from the generators that produced the live PNGs
     (gen_kr_new.py for KR, gen2.py / gen3.py for EN) */
  var SPEC = {
    kr: {
      W: 900, pad: 48,
      big: { W: 1080, H: 1080, padT: 88, padB: 88, padL: 152, padR: 60, rowPL: 148, rowMB: 18,
             tt: { size: 64, lh: 1.14, ls: 0.005, w: 700, fam: 'G', fam2: 'F' },
             dd: { size: 35, lh: 1.12, ls: 0, w: 500, fam: 'G', fam2: 'F', op: 0.62, mt: 3 },
             availT: 720, availD: 720 },
      /* Korean text: Glacial Indifference owns every Latin letter and numeral,
         Hangul falls through to Freesentation on the same baseline */
      k: '',
      t01: { t1: { size: 112, lh: 1.05, ls: 0.005, w: 700, fam: 'G', fam2: 'F' },
             t1serif: { size: 112, lh: 1.05, ls: -0.01, w: 700, fam: 'P', fam2: 'F', italic: 1 },
             t2: { size: 30, lh: 1.15, ls: 0.2, w: 400, fam: 'G', fam2: 'F', op: 0.6, mt: 12, lower: 1 } },
      t02: { lines: { size: 62, lh: 1.24, ls: 0.005, w: 500, fam: 'G', fam2: 'F' } },
      t03: { head: { size: 26, lh: 1.15, ls: 0.14, w: 500, fam: 'G', fam2: 'F', op: 0.82 },
             headPB: 8, headMB: 14,
             itemGap: 22, itemMB: 18,
             num: { size: 26, lh: 1, w: 400, fam: 'G', fam2: 'F', op: 0.4, minw: 38 },
             n: { size: 40, lh: 1, ls: 0.005, w: 700, fam: 'G', fam2: 'F' },
             d: { size: 27, lh: 1.18, ls: 0, w: 500, fam: 'G', fam2: 'F', op: 0.62, mt: 4 } },
      t04: { gap: 26, mb: 13, box: 30, boxOp: 0.55,
             t: { size: 48, lh: 1.22, ls: 0.005, w: 500, fam: 'G', fam2: 'F' } },
      t05: { head: { size: 24, lh: 'normal', ls: 0.16, w: 500, fam: 'G', fam2: 'F', op: 0.78 }, headPB: 8, headMB: 16,
             lines: { size: 52, lh: 1.28, ls: 0.005, w: 500, fam: 'G', fam2: 'F' } },
      t06: { tag: { size: 60, lh: 1.22, ls: 0.005, w: 700, fam: 'G', fam2: 'F' },
             ruleW: 56, ruleMT: 18,
             sub: { size: 25, lh: 1.2, ls: 0.2, w: 400, fam: 'G', fam2: 'F', op: 0.58, mt: 12 },
             /* collagen 06 · "글로우 한잔" — soft rounded Hangul, no divider line */
             tagNeujoh: { size: 68, lh: 1.08, ls: 0, w: 400, fam: 'N' },
             subSip: { size: 23, lh: 1.2, ls: 0.24, w: 400, fam: 'G', fam2: 'F', op: 0.62, mt: 8 } },
      /* lumispa 09 · 전용 클렌저 — head + rule + three points (KR: no numbers), 1080 square */
      t09: { W: 1080, H: 1080, padX: 90, padY: 80, ruleOp: 0.42,
             head: { size: 48, lh: 1.18, ls: 0.005, w: 700, fam: 'G', fam2: 'F' },
             headPB: 18, headMB: 56,
             itemGap: 24, itemMB: 52,
             num: { size: 27, lh: 1, w: 400, fam: 'G', op: 0.38, top: 13 },
             n: { size: 58, lh: 1.02, ls: 0.002, w: 700, fam: 'G', fam2: 'F' },
             d: { size: 37, lh: 1.38, ls: 0.004, w: 500, fam: 'G', fam2: 'F', op: 0.62, mt: 13, gap: 1 } },
      /* lumispa 08 · 하루 두 번 — header + stacked AM / PM blocks, 1080 square */
      t08: { W: 1080, H: 1080, padX: 88, padY: 84,
             head: { size: 58, lh: 1.18, ls: 0.005, w: 700, fam: 'G', fam2: 'F' }, headMB: 66,
             am: { size: 23, lh: 1, ls: 0.1, w: 400, fam: 'G', op: 0.5 },
             lb: { size: 23, lh: 1, ls: 0.12, w: 500, fam: 'F', op: 0.72 },
             ebGap: 13, ebMB: 22,
             lead: { size: 52, lh: 1.18, ls: 0.005, w: 700, fam: 'G', fam2: 'F' }, leadGap: 2,
             body: { size: 40, lh: 1.3, ls: 0.005, w: 500, fam: 'G', fam2: 'F', op: 0.64 },
             bodyMT: 17, bodyGap: 2, blockGap: 70 }
    },
    en: {
      W: 900, pad: 48,
      big: { W: 1080, H: 1080, padT: 88, padB: 88, padL: 152, padR: 60, rowPL: 148, rowMB: 42,
             tt: { size: 52, lh: 1.14, ls: -0.004, w: 700, fam: 'G' },
             dd: { size: 32, lh: 1.26, ls: 0.004, w: 400, fam: 'G', op: 0.62, mt: 8 },
             availT: 587, availD: 760 },
      t01: { t1: { size: 88, lh: 1.06, ls: -0.012, w: 700, fam: 'G' },
             t2: { size: 31, lh: 1.2, ls: 0.13, w: 400, fam: 'C', italic: 1, op: 0.72, mt: 22, lower: 1 } },
      t02: { lines: { size: 62, lh: 1.24, ls: 0.002, w: 400, fam: 'C' } },
      t03: { head: { size: 29, lh: 1.3, ls: 0.1, w: 400, fam: 'C', italic: 1, op: 0.82, lower: 1 },
             headPB: 16, headMB: 34,
             itemGap: 22, itemMB: 30,
             num: { size: 25, lh: 1.4, w: 400, fam: 'C', op: 0.4, minw: 38 },
             n: { size: 37, lh: 1.32, ls: 0, w: 700, fam: 'G' },
             d: { size: 25, lh: 1.48, ls: 0.006, w: 400, fam: 'G', op: 0.6, mt: 6 } },
      t04: { gap: 26, mb: 32, box: 30, boxOp: 0.55,
             t: { size: 43, lh: 1.3, ls: 0.004, w: 400, fam: 'G' } },
      t05: { head: { size: 27, lh: 'normal', ls: 0.12, w: 400, fam: 'C', italic: 1, op: 0.82, lower: 1 },
             headPB: 12, headMB: 32,
             lines: { size: 44, lh: 1.44, ls: 0.004, w: 400, fam: 'G' } },
      t06: { tag: { size: 60, lh: 1.3, ls: 0, w: 400, fam: 'C' },
             ruleW: 56, ruleMT: 28,
             sub: { size: 20, lh: 1.3, ls: 0.3, w: 400, fam: 'G', op: 0.58, mt: 20, upper: 1 } },
      /* lumispa 08 · why twice a day — Glacial headline, Caslon italic eyebrow */
      t08: { W: 1080, H: 1080, padX: 88, padY: 84,
             head: { size: 56, lh: 1.18, ls: -0.012, w: 700, fam: 'G' }, headMB: 68,
             am: { size: 22, lh: 1, ls: 0.12, w: 400, fam: 'G', op: 0.5 },
             lb: { size: 32, lh: 1, ls: 0.01, w: 400, fam: 'C', italic: 1, op: 0.78, lower: 1 },
             ebGap: 16, ebMB: 22,
             lead: { size: 50, lh: 1.2, ls: -0.008, w: 700, fam: 'G' }, leadGap: 2,
             body: { size: 38, lh: 1.32, ls: 0.004, w: 400, fam: 'G', op: 0.6 },
             bodyMT: 17, bodyGap: 2, blockGap: 70 },
      /* lumispa 09 · activating cleanser — Caslon italic head + three points */
      t09: { W: 1080, H: 1080, padX: 90, padY: 80, ruleOp: 0.42,
             head: { size: 49, lh: 1.2, ls: 0.005, w: 400, fam: 'C', italic: 1, op: 0.92, lower: 1 },
             headPB: 18, headMB: 56,
             itemGap: 24, itemMB: 52,
             num: { size: 27, lh: 1, w: 400, fam: 'G', op: 0.38, top: 13 },
             n: { size: 58, lh: 1.03, ls: -0.008, w: 700, fam: 'G' },
             d: { size: 36, lh: 1.36, ls: 0.002, w: 400, fam: 'G', op: 0.6, mt: 14, gap: 1 } }
    }
  };

  var KINDS = { '01': 't01', '02': 't02', '03': 't03', '04': 't04', '05': 't05', '06': 't06', '07': 'big',
                '08': 't08', '09': 't09' };

  /* ───────────────────────────── measurement ──────────────────────────── */
  var scratch = document.createElement('canvas').getContext('2d');
  var charW = {};

  function fontOf(p, size) {
    var fams = '"' + FAM[p.fam] + '"';
    if (p.fam2) fams += ', "' + FAM[p.fam2] + '"';
    return (p.italic ? 'italic ' : '') + p.w + ' ' + size + 'px ' + fams + ', sans-serif';
  }
  function adv(ch, font) {
    var k = font + '|' + ch;
    var v = charW[k];
    if (v === undefined) {
      scratch.font = font;
      v = scratch.measureText(ch).width;
      charW[k] = v;
    }
    return v;
  }
  function hasLS(p) { return Math.abs(p.ls || 0) > 0.0005; }

  /* CSS letter-spacing sits after every character, the last one included;
     without tracking the whole string is measured so kerning stays intact */
  function textWidth(text, p, size) {
    size = size === undefined ? p.size : size;
    var font = fontOf(p, size), ls = (p.ls || 0) * size, w = 0, i;
    if (!hasLS(p)) {
      scratch.font = font;
      return scratch.measureText(text).width;
    }
    for (i = 0; i < text.length; i++) w += adv(text.charAt(i), font) + ls;
    return w;
  }

  /* line-height:normal is a font metric; take it from the browser once */
  var normalLH = {};
  function normalLineHeight(p, size) {
    var font = fontOf(p, size);
    if (normalLH[font] !== undefined) return normalLH[font];
    var h = size * 1.2;
    try {
      var d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;' +
        'white-space:nowrap;padding:0;border:0;line-height:normal;font:' +
        font.replace(/"/g, '"');
      d.textContent = 'Hg한';
      document.body.appendChild(d);
      var v = d.getBoundingClientRect().height;
      d.remove();
      if (v > 0) h = v;
    } catch (e) {}
    normalLH[font] = h;
    return h;
  }
  function lineBox(p, size) {
    size = size === undefined ? p.size : size;
    scratch.font = fontOf(p, size);
    var m = scratch.measureText('Hg한');
    var a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
    if (!isFinite(a) || !isFinite(d) || a + d === 0) { a = size * 0.88; d = size * 0.22; }
    var h = p.lh === 'normal' ? normalLineHeight(p, size) : size * p.lh;
    return { h: h, base: (h - (a + d)) / 2 + a };
  }
  function fit(text, p, avail) {
    var size = p.size, w = textWidth(text, p, size), guard = 0;
    while (w > avail + 1 && guard++ < 12) {
      size = size * (avail / w) * 0.995;
      w = textWidth(text, p, size);
    }
    return size;
  }

  /* greedy wrap: breaks at the last space, else between characters (Korean) */
  function wrap(text, p, size, avail) {
    if (textWidth(text, p, size) <= avail) return [text];
    var out = [], line = '', lastSpace = -1, i, ch2, trial;
    for (i = 0; i < text.length; i++) {
      ch2 = text.charAt(i);
      trial = line + ch2;
      if (textWidth(trial, p, size) > avail && line) {
        if (lastSpace > 0 && textWidth(line.slice(0, lastSpace), p, size) > avail * 0.35) {
          out.push(line.slice(0, lastSpace));
          line = line.slice(lastSpace + 1) + ch2;
        } else {
          out.push(line);
          line = ch2;
        }
        lastSpace = line.lastIndexOf(' ');
        while (line.charAt(0) === ' ') line = line.slice(1);
      } else {
        line = trial;
        if (ch2 === ' ') lastSpace = line.length - 1;
      }
    }
    if (line) out.push(line);
    return out;
  }

  function transform(text, p) {
    if (p.lower) return text.toLowerCase();
    if (p.upper) return text.toUpperCase();
    return text;
  }

  /* ───────────────────────────── layout / ops ─────────────────────────── */
  /* an op is a small flat record; paint() knows how to draw each kind */
  function textOps(ops, text, p, size, x, top, align, ink, extra) {
    text = transform(text || '', p);
    if (!text) return;
    var lb = lineBox(p, size);
    var o = { type: 'text', text: text, p: p, size: size, x: x, y: top + lb.base,
              align: align || 'left', ink: ink, op: p.op == null ? 1 : p.op };
    if (extra) for (var k in extra) o[k] = extra[k];
    ops.push(o);
  }

  function measureBlock(text, p, size, avail) {
    var t = transform(text || '', p);
    var lines = textWidth(t, p, size) <= avail ? [t] : wrap(t, p, size, avail);
    var lb = lineBox(p, size);
    return { lines: lines, size: size, lh: lb.h, base: lb.base, h: lines.length * lb.h };
  }

  function blockOps(ops, blk, p, x, top, align, ink) {
    for (var i = 0; i < blk.lines.length; i++) {
      ops.push({ type: 'text', text: blk.lines[i], p: p, size: blk.size, x: x,
                 y: top + i * blk.lh + blk.base, align: align, ink: ink,
                 op: p.op == null ? 1 : p.op });
    }
  }

  function build(kind, data, lang, mode, key) {
    var S = SPEC[lang] || SPEC.kr;
    var ink = mode === 'dark' ? '#111111' : '#FFFFFF';
    var rule = mode === 'dark' ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.45)';
    var ops = [], W, H, pad = S.pad, innerW, y, i, j, n;

    data = data || {};

    if (kind === '01') {
      var p1 = S.t01;
      var big1 = (SERIF_TITLE[lang] && SERIF_TITLE[lang][key] && p1.t1serif) || p1.t1;
      W = S.W; innerW = W - pad * 2;
      /* no subtitle -> title alone: no .t2 line, no 12px gap, and the card
         crops tight around the one line (exactly like the static PNGs) */
      var sub1 = String(data.l2 == null ? '' : data.l2).trim();
      var s1 = fit(transform(data.l1 || '', big1), big1, innerW);
      var b1 = measureBlock(data.l1 || '', big1, s1, innerW);
      y = pad;
      blockOps(ops, b1, big1, W / 2, y, 'center', ink);
      y += b1.h;
      if (sub1) {
        var s2 = fit(transform(sub1, p1.t2), p1.t2, innerW);
        var b2 = measureBlock(sub1, p1.t2, s2, innerW);
        y += p1.t2.mt;
        blockOps(ops, b2, p1.t2, W / 2, y, 'center', ink);
        y += b2.h;
      }
      H = y + pad;

    } else if (kind === '02') {
      var p2 = S.t02, lines2 = data.lines || [];
      W = S.W; innerW = W - pad * 2;
      var min2 = Infinity;
      lines2.forEach(function (t) { min2 = Math.min(min2, fit(t, p2.lines, innerW)); });
      if (!isFinite(min2)) min2 = p2.lines.size;
      var blocks2 = lines2.map(function (t) { return measureBlock(t, p2.lines, min2, innerW); });
      y = pad;
      blocks2.forEach(function (b) { blockOps(ops, b, p2.lines, W / 2, y, 'center', ink); y += b.h; });
      H = y + pad;

    } else if (kind === '03') {
      var p3 = S.t03;
      W = S.W; innerW = W - pad * 2;
      /* Korean 03 cards drop the leading 01 / 02 / 03 numbers (Kate, 2026-12-10):
         the points sit flush left at the 48px padding and use the whole width,
         exactly like the static PNGs. English keeps its number column. */
      var noNum3 = (lang === 'kr');
      var numCol3 = noNum3 ? 0 : (p3.num.minw + p3.itemGap);   /* 0 · 38 + 22 */
      var colW = innerW - numCol3;                           /* 804 · 744 */
      var items = (data.items || []).slice(0, 4);
      var hs = items.length ? Math.min.apply(null, items.map(function (it) { return fit(it[0], p3.n, colW); })) : p3.n.size;
      y = pad;
      /* head + rule — Korean 03 cards have no header row, no rule and no
         leading numbers (Kate, 2026-12-10): the points stand alone */
      if (data.head && !(kind === '03' && lang === 'kr')) {
        var hsHead = fit(transform(data.head, p3.head), p3.head, innerW);
        var bh = measureBlock(data.head, p3.head, hsHead, innerW);
        blockOps(ops, bh, p3.head, pad, y, 'left', ink);
        var ry = y + bh.h + p3.headPB;
        ops.push({ type: 'rect', x: pad, y: ry, w: innerW, h: 1, fill: rule });
        y = ry + 1 + p3.headMB;
      }
      items.forEach(function (it, idx) {
        var nb = measureBlock(it[0], p3.n, hs, colW);
        var db = measureBlock(it[1], p3.d, p3.d.size, colW);
        var nlb = lineBox(p3.n, hs);
        var base = nlb.base, rowH = nb.h + p3.d.mt + db.h, txtTop = y;
        if (!noNum3) {
          var nlb2 = lineBox(p3.num, p3.num.size);
          base = Math.max(nlb.base, nlb2.base);
          rowH = Math.max(base - nlb.base + nb.h, base - nlb2.base + nlb2.h) + p3.d.mt + db.h;
          txtTop = y + base - nlb.base;
          /* number: right-aligned inside its own column, baseline on the title */
          ops.push({ type: 'text', text: String(idx + 1).padStart(2, '0'), p: p3.num, size: p3.num.size,
                     x: pad + p3.num.minw, y: y + base, align: 'right', ink: ink, op: p3.num.op });
        }
        var tx3 = pad + numCol3;
        blockOps(ops, nb, p3.n, tx3, txtTop, 'left', ink);
        blockOps(ops, db, p3.d, tx3, txtTop + nb.h + p3.d.mt, 'left', ink);
        y += rowH + (idx === items.length - 1 ? 0 : p3.itemMB);
      });
      H = y + pad;

    } else if (kind === '04') {
      var p4 = S.t04;
      W = S.W; innerW = W - pad * 2;
      var lines4 = (data.items || []).slice(0, 5);
      var avail4 = innerW - p4.box - p4.gap;
      var min4 = lines4.length ? Math.min.apply(null, lines4.map(function (t) { return fit(t, p4.t, avail4); })) : p4.t.size;
      y = pad;
      lines4.forEach(function (t, idx) {
        var b = measureBlock(t, p4.t, min4, avail4);
        var rowH = Math.max(p4.box, b.h);
        var boxTop = y + (rowH - p4.box) / 2;
        var tx = pad + p4.box + p4.gap;
        blockOps(ops, b, p4.t, tx, y + (rowH - b.h) / 2, 'left', ink);
        ops.push({ type: 'check', x: pad, y: boxTop, s: p4.box, ink: ink, op: p4.boxOp, lw: 2 });
        y += rowH + (idx === lines4.length - 1 ? 0 : p4.mb);
      });
      H = y + pad;

    } else if (kind === '05') {
      var p5 = S.t05;
      W = S.W; innerW = W - pad * 2;
      var lines5 = data.lines || [];
      var min5 = Infinity;
      lines5.forEach(function (t) { min5 = Math.min(min5, fit(t, p5.lines, innerW)); });
      if (!isFinite(min5)) min5 = p5.lines.size;
      y = pad;
      if (data.head) {
        var hSize = fit(transform(data.head, p5.head), p5.head, innerW);
        var hb = measureBlock(data.head, p5.head, hSize, innerW);
        var hw = textWidth(transform(data.head, p5.head), p5.head, hSize);
        var bx = W / 2 - hw / 2;
        blockOps(ops, hb, p5.head, W / 2, y, 'center', ink);
        var ry2 = y + hb.h + p5.headPB;
        ops.push({ type: 'rect', x: bx + (p5.head.ls ? 0 : 0), y: ry2, w: hw - (p5.head.ls || 0) * hSize, h: 1, fill: rule });
        y = ry2 + 1 + p5.headMB;
      }
      lines5.forEach(function (t) {
        var b = measureBlock(t, p5.lines, min5, innerW);
        blockOps(ops, b, p5.lines, W / 2, y, 'center', ink);
        y += b.h;
      });
      H = y + pad;

    } else if (kind === '06') {
      var p6 = S.t06;
      /* collagen 06 KR: the tagline is set in Neujoh Regular and the divider
         line is dropped (matches the static PNG) */
      var nj6 = (lang === 'kr' && key === 'collagen');
      var tagP6 = nj6 ? p6.tagNeujoh : p6.tag;
      var subP6 = nj6 ? p6.subSip : p6.sub;
      W = S.W; innerW = W - pad * 2;
      var st6 = fit(transform(data.tag || '', tagP6), tagP6, innerW);
      var tb = measureBlock(data.tag || '', tagP6, st6, innerW);
      var ss6 = fit(transform(data.sub || '', subP6), subP6, innerW);
      var sb = measureBlock(data.sub || '', subP6, ss6, innerW);
      y = pad;
      blockOps(ops, tb, tagP6, W / 2, y, 'center', ink);
      y += tb.h;
      if (nj6) {
        y += subP6.mt;
      } else {
        y += p6.ruleMT;
        ops.push({ type: 'rect', x: W / 2 - p6.ruleW / 2, y: y, w: p6.ruleW, h: 1, fill: rule });
        y += 1 + subP6.mt;
      }
      blockOps(ops, sb, subP6, W / 2, y, 'center', ink);
      y += sb.h;
      H = y + pad;

    } else if (kind === '07') {
      var B = S.big, items7 = (data.items || []).slice(0, 4);
      W = B.W; H = B.H;
      var colW7 = B.W - B.padL - B.padR - B.rowPL;
      var ts = items7.length ? Math.min.apply(null, items7.map(function (it) { return fit(it.t, B.tt, B.availT); })) : B.tt.size;
      var ds = B.dd.size;
      items7.forEach(function (it) {
        var mx = 0;
        (it.d || []).forEach(function (l) { mx = Math.max(mx, textWidth(l, B.dd, ds)); });
        if (mx > B.availD) ds = Math.min(ds, ds * (B.availD / mx) * 0.998);
      });
      var rows = items7.map(function (it) {
        var tb = measureBlock(it.t, B.tt, ts, B.availT);
        var dl = (it.d || []).filter(function (l) { return l && l.length; });
        var dH = dl.length ? dl.length * (ds * B.dd.lh) : 0;
        return { tb: tb, dl: dl, h: tb.h + (dl.length ? B.dd.mt + dH : 0) };
      });
      var contentH = rows.reduce(function (a, r) { return a + r.h; }, 0)
        + B.rowMB * Math.max(0, rows.length - 1);
      y = (H - contentH) / 2;
      rows.forEach(function (r, idx) {
        var rowTop = y;
        var ptrY = rowTop + r.tb.h / 2 - 2;
        ops.push({ type: 'ptr', x: B.padL, y: ptrY, ink: ink, op: 1, dot: 18, line: 118, x0: 9, th: 4 });
        blockOps(ops, r.tb, B.tt, B.padL + B.rowPL, rowTop, 'left', ink);
        var dy = rowTop + r.tb.h + B.dd.mt;
        r.dl.forEach(function (line) {
          var lb = lineBox(B.dd, ds);
          ops.push({ type: 'text', text: line, p: B.dd, size: ds, x: B.padL + B.rowPL,
                     y: dy + lb.base, align: 'left', ink: ink, op: B.dd.op });
          dy += lb.h;
        });
        y += r.h + (idx === rows.length - 1 ? 0 : B.rowMB);
      });

    } else if (kind === '09') {
      /* lumispa 09 · head + hairline + three points on the 1080 square.
         Each point's copy is stored as title + its two lines, so the canvas
         breaks exactly where the PNG does; long lines shrink like the PNG. */
      var B9 = S.t09, items9 = (data.items || []).slice(0, 3);
      W = B9.W; H = B9.H;
      var innerW9 = W - B9.padX * 2;
      var rule9 = mode === 'dark' ? 'rgba(0,0,0,' + B9.ruleOp + ')' : 'rgba(255,255,255,' + B9.ruleOp + ')';
      var numP = B9.num, nP = B9.n, dP = B9.d, headP9 = B9.head;

      /* the number column is as wide as the widest of 01 / 02 / 03 —
         Korean 09 cards drop those numbers (Kate, 2026-12-10), the way the
         Korean 03 cards did: the points sit flush left at the padding and use
         the whole width. English keeps its number column. */
      var noNum9 = (lang === 'kr');
      var numW9 = 0;
      if (!noNum9) {
        for (i = 1; i <= items9.length; i++) {
          numW9 = Math.max(numW9, textWidth(('0' + i).slice(-2), numP, numP.size));
        }
      }
      var numCol9 = noNum9 ? 0 : numW9 + B9.itemGap;
      var colW9 = innerW9 - numCol9;

      /* one size per role across the three rows, as in the static PNG */
      var ns9 = nP.size, ds9 = dP.size;
      items9.forEach(function (it) {
        ns9 = Math.min(ns9, fit(it.t || '', nP, colW9));
        (it.d || []).forEach(function (t) { ds9 = Math.min(ds9, fit(t, dP, colW9)); });
      });
      var hs9 = fit(transform(data.head || '', headP9), headP9, innerW9);

      var headLH9 = lineBox(headP9, hs9).h;
      var nLH9 = lineBox(nP, ns9).h, dLH9 = lineBox(dP, ds9).h;
      var bodyH9 = function (it) {
        var nb = (it.d || []).length;
        return nb ? nb * dLH9 + (nb - 1) * dP.gap : 0;
      };
      var rowH9 = function (it) { return nLH9 + (bodyH9(it) ? dP.mt + bodyH9(it) : 0); };
      var contentH9 = headLH9 + B9.headPB + 1 + B9.headMB;
      items9.forEach(function (it, i) { contentH9 += (i ? B9.itemMB : 0) + rowH9(it); });

      var y9 = Math.max(B9.padY, (H - contentH9) / 2);
      textOps(ops, data.head || '', headP9, hs9, B9.padX, y9, 'left', ink);
      y9 += headLH9 + B9.headPB;
      ops.push({ type: 'rect', x: B9.padX, y: y9, w: innerW9, h: 1, fill: rule9 });
      y9 += 1 + B9.headMB;

      items9.forEach(function (it, idx) {
        if (idx) y9 += B9.itemMB;
        var tx = B9.padX + numCol9;
        /* number: its own box starts at the left padding, 13px down, like CSS */
        if (!noNum9) {
          ops.push({ type: 'text', text: ('0' + (idx + 1)).slice(-2), p: numP, size: numP.size,
                     x: B9.padX, y: y9 + numP.top + lineBox(numP, numP.size).base,
                     align: 'left', ink: ink, op: numP.op });
        }
        textOps(ops, it.t || '', nP, ns9, tx, y9, 'left', ink);
        var dy9 = y9 + nLH9 + dP.mt;
        (it.d || []).forEach(function (t, li) {
          if (li) dy9 += dP.gap;
          textOps(ops, t, dP, ds9, tx, dy9, 'left', ink);
          dy9 += dLH9;
        });
        y9 += rowH9(it);
      });

    } else if (kind === '08') {
      var B8 = S.t08, blocks8 = (data.blocks || []).slice(0, 2);
      W = B8.W; H = B8.H;
      var innerW8 = W - B8.padX * 2;
      var headP = B8.head, amP = B8.am, lbP = B8.lb;
      var leadP = B8.lead, bodyP = B8.body;

      /* one size per role across both blocks, exactly like the PNG */
      var hs8 = fit(transform(data.head || '', headP), headP, innerW8);
      var ls8 = leadP.size, bs8 = bodyP.size;
      blocks8.forEach(function (b) {
        (b.lead || []).forEach(function (t) { ls8 = Math.min(ls8, fit(t, leadP, innerW8)); });
        (b.body || []).forEach(function (t) { bs8 = Math.min(bs8, fit(t, bodyP, innerW8)); });
      });

      var headLH = lineBox(headP, hs8).h;
      var amLH = lineBox(amP, amP.size).h, lbLH = lineBox(lbP, lbP.size).h;
      var ebLH = Math.max(amLH, lbLH);
      var leadLH = lineBox(leadP, ls8).h, bodyLH = lineBox(bodyP, bs8).h;

      var blockH = function (b) {
        var nl = (b.lead || []).length, nb = (b.body || []).length;
        return ebLH + B8.ebMB
          + (nl ? nl * leadLH + (nl - 1) * B8.leadGap : 0)
          + (nb ? B8.bodyMT + nb * bodyLH + (nb - 1) * B8.bodyGap : 0);
      };
      var contentH = headLH + B8.headMB;
      blocks8.forEach(function (b, i) {
        contentH += (i ? B8.blockGap : 0) + blockH(b);
      });

      var y8 = (H - contentH) / 2;
      textOps(ops, data.head || '', headP, hs8, B8.padX, y8, 'left', ink);
      y8 += headLH + B8.headMB;

      blocks8.forEach(function (b, bi) {
        if (bi) y8 += B8.blockGap;
        /* eyebrow: AM / PM in Glacial, the time of day beside it, one baseline */
        var baseA = lineBox(amP, amP.size).base, baseL = lineBox(lbP, lbP.size).base;
        var ebBase = y8 + Math.max(baseA, baseL);
        var amT = transform(b.am || '', amP), lbT = transform(b.label || '', lbP);
        ops.push({ type: 'text', text: amT, p: amP, size: amP.size, x: B8.padX, y: ebBase,
                   align: 'left', ink: ink, op: amP.op });
        var amW = textWidth(amT, amP, amP.size);
        ops.push({ type: 'text', text: lbT, p: lbP, size: lbP.size, x: B8.padX + amW + B8.ebGap,
                   y: ebBase, align: 'left', ink: ink, op: lbP.op });
        y8 += ebLH + B8.ebMB;

        (b.lead || []).forEach(function (t, i) {
          var lb2 = lineBox(leadP, ls8);
          if (i) y8 += B8.leadGap;
          textOps(ops, t, leadP, ls8, B8.padX, y8, 'left', ink);
          y8 += lb2.h;
        });

        if ((b.body || []).length) {
          y8 += B8.bodyMT;
          (b.body || []).forEach(function (t, i) {
            var bl2 = lineBox(bodyP, bs8);
            if (i) y8 += B8.bodyGap;
            textOps(ops, t, bodyP, bs8, B8.padX, y8, 'left', ink);
            y8 += bl2.h;
          });
        }
      });
    }
    return { ops: ops, w: W, h: Math.round(H), kind: kind, lang: lang, mode: mode };
  }

  /* ───────────────────────────── painting ─────────────────────────────── */
  function paint(ctx, scene) {
    var ops = scene.ops, i, o, x0, font, ch, ls;
    for (i = 0; i < ops.length; i++) {
      o = ops[i];
      if (o.type === 'rect') {
        ctx.globalAlpha = 1;
        ctx.fillStyle = o.fill;
        ctx.fillRect(o.x, o.y, o.w, o.h);
      } else if (o.type === 'check') {
        ctx.save();
        ctx.globalAlpha = o.op;
        ctx.strokeStyle = o.ink;
        ctx.lineWidth = o.lw;
        ctx.translate(o.x + o.s / 2, o.y + o.s / 2 + 4.5 - 4);
        ctx.rotate(40 * Math.PI / 180);
        ctx.beginPath();
        ctx.moveTo(5, -9.5);
        ctx.lineTo(5, 9.5);
        ctx.lineTo(-5, 9.5);
        ctx.stroke();
        ctx.restore();
      } else if (o.type === 'ptr') {
        ctx.save();
        ctx.globalAlpha = o.op;
        ctx.fillStyle = o.ink;
        ctx.beginPath();
        ctx.arc(o.x + o.dot / 2, o.y + o.th / 2, o.dot / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(o.x + o.x0, o.y, o.line, o.th);
        ctx.restore();
      } else {
        var p = o.p, size = o.size;
        font = fontOf(p, size);
        ls = (p.ls || 0) * size;
        var w = textWidth(o.text, p, size);
        x0 = o.align === 'center' ? o.x - w / 2 : (o.align === 'right' ? o.x - w : o.x);
        ctx.globalAlpha = o.op;
        ctx.fillStyle = o.ink;
        ctx.font = font;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        if (!hasLS(p)) {
          ctx.fillText(o.text, x0, o.y);
        } else {
          var cx = x0;
          for (var k = 0; k < o.text.length; k++) {
            ch = o.text.charAt(k);
            ctx.fillText(ch, cx, o.y);
            cx += adv(ch, font) + ls;
          }
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function renderCanvas(kind, data, lang, mode, key) {
    var scene = build(kind, data, lang, mode, key);
    var c = document.createElement('canvas');
    c.width = Math.round(scene.w * DSF);
    c.height = Math.round(scene.h * DSF);
    var ctx = c.getContext('2d');
    ctx.scale(DSF, DSF);
    paint(ctx, scene);
    c._scene = scene;
    return c;
  }

  /* ───────────────────────────── the editor UI ────────────────────────── */
  var FIELDS = {
    '01': [{ k: 'l1', label: '큰 문구', en: 'Title', big: 1 }, { k: 'l2', label: '작은 문구', en: 'Subtitle' }],
    '02': { list: 'lines', label: '문구', en: 'Line' },
    '03': { head: 'head', headLabel: '헤드', headEn: 'Heading', items: 3 },
    '04': { list: 'items', label: '체크리스트', en: 'Checklist line' },
    '05': { head: 'head', headLabel: '헤드', headEn: 'Heading', list: 'lines', label: '문구', en: 'Line' },
    '06': [{ k: 'tag', label: '한 줄 문구', en: 'Tagline', big: 1 }, { k: 'sub', label: '서브 문구', en: 'Sub line' }],
    '07': { items: 4 },
    '08': { head: 'head', headLabel: '헤드', headEn: 'Heading', blocks: 2 },
    '09': { head: 'head', headLabel: '헤드', headEn: 'Heading', items: 3 }
  };

  var el = null, state = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function defaultData(key, kind) {
    var prod = COPY.filter(function (p) { return p.key === key; })[0];
    if (!prod) return null;
    return prod[state.lang] && prod[state.lang][kind] ? prod[state.lang][kind] : null;
  }

  function storedAll() {
    try { return JSON.parse(localStorage.getItem('mouv_sticker_edits') || '{}'); } catch (e) { return {}; }
  }
  function stored(key, lang, kind) {
    var a = storedAll();
    return a[lang] && a[lang][key] && a[lang][key][kind];
  }
  function store(key, lang, kind, data) {
    var a = storedAll();
    a[lang] = a[lang] || {};
    a[lang][key] = a[lang][key] || {};
    a[lang][key][kind] = data;
    try { localStorage.setItem('mouv_sticker_edits', JSON.stringify(a)); } catch (e) {}
  }
  function unstore(key, lang, kind) {
    var a = storedAll();
    if (a[lang] && a[lang][key]) {
      delete a[lang][key][kind];
      if (!Object.keys(a[lang][key]).length) delete a[lang][key];
    }
    try { localStorage.setItem('mouv_sticker_edits', JSON.stringify(a)); } catch (e) {}
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function buildFields() {
    var kind = state.kind, spec = FIELDS[kind], d = state.data, h = [];
    var en = state.lang === 'en';
    function row(label, value, path, ph) {
      return '<label class="ed-field"><span>' + esc(label) + '</span>' +
        '<input type="text" data-path="' + path + '" value="' + esc(value) + '" placeholder="' + esc(ph || '') +
        '" autocomplete="off" spellcheck="false"></label>';
    }
    if (Array.isArray(spec)) {
      spec.forEach(function (f) {
        h.push(row(en ? f.en : f.label, d[f.k] || '', f.k));
      });
    } else {
      if (spec.head && !(kind === '03' && state.lang === 'kr'))
        h.push(row(en ? spec.headEn : spec.headLabel, d[spec.head] || '', spec.head));
      if (spec.blocks) {
        for (var bi = 0; bi < spec.blocks; bi++) {
          var blk = d.blocks && d.blocks[bi] ? d.blocks[bi] : {};
          h.push('<div class="ed-group"><div class="ed-group-t">' + (bi + 1) + '</div>' +
            row('AM / PM', blk.am || '', 'blocks.' + bi + '.am') +
            row(en ? 'Time of day' : '아침 / 저녁', blk.label || '', 'blocks.' + bi + '.label'));
          (blk.lead || []).forEach(function (t, li) {
            h.push(row((en ? 'Big line' : '큰 문구') + ' ' + (li + 1), t || '', 'blocks.' + bi + '.lead.' + li));
          });
          (blk.body || []).forEach(function (t, li) {
            h.push(row((en ? 'Line' : '설명') + ' ' + (li + 1), t || '', 'blocks.' + bi + '.body.' + li));
          });
          h.push('</div>');
        }
      }
      if (spec.items) {
        for (var i = 0; i < spec.items; i++) {
          var it = d.items && d.items[i] ? d.items[i] : [];
          if (kind === '07' || kind === '09') {
            h.push('<div class="ed-group"><div class="ed-group-t">' + (i + 1) + '</div>' +
              row(en ? 'Title' : '제목', it.t || '', 'items.' + i + '.t') +
              row(en ? 'Line 1' : '설명 1', (it.d && it.d[0]) || '', 'items.' + i + '.d.0') +
              row(en ? 'Line 2' : '설명 2', (it.d && it.d[1]) || '', 'items.' + i + '.d.1') + '</div>');
          } else {
            h.push('<div class="ed-group"><div class="ed-group-t">' + (i + 1) + '</div>' +
              row(en ? 'Point' : '포인트', it[0] || '', 'items.' + i + '.0') +
              row(en ? 'Description' : '설명', it[1] || '', 'items.' + i + '.1') + '</div>');
          }
        }
      }
      if (spec.list) {
        var arr = d[spec.list] || [];
        for (var j = 0; j < arr.length; j++) {
          h.push(row((en ? spec.en : spec.label) + ' ' + (j + 1), arr[j] || '', spec.list + '.' + j));
        }
      }
    }
    return h.join('');
  }

  function setPath(obj, path, value) {
    var parts = path.split('.'), o = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = parts[i];
      if (o[k] == null) o[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      o = o[k];
    }
    o[parts[parts.length - 1]] = value;
    if (Array.isArray(o)) {
      for (var n = 0; n < o.length; n++) if (o[n] === undefined) o[n] = '';
    }
  }

  function drawPreview() {
    var c = renderCanvas(state.kind, state.data, state.lang, state.mode, state.key);
    var cv = document.getElementById('ed-canvas');
    cv.width = c.width;
    cv.height = c.height;
    var g = cv.getContext('2d');
    g.drawImage(c, 0, 0);
    state.canvas = c;
    var wrapEl = document.querySelector('.editor-stage');
    wrapEl.classList.toggle('dark-ink', state.mode === 'dark');
    /* fit the canvas into the sheet */
    var maxW = Math.min(460, wrapEl.clientWidth - 0), maxH = 300;
    var s = Math.min(maxW / c.width, maxH / c.height, 1);
    cv.style.width = Math.round(c.width * s) + 'px';
    cv.style.height = Math.round(c.height * s) + 'px';
    /* retina downscale keeps it crisp */
    cv.style.imageRendering = 'auto';
  }

  function retitle() {
    var en = state.lang === 'en';
    var labelMap = en ? EN_LABELS_SITE : KR_LABELS_SITE;
    var t = document.getElementById('ed-title');
    t.textContent = state.name + ' · ' + (labelMap[state.kind] || state.kind);
    document.getElementById('ed-kicker').textContent = en ? 'MOUV. STICKER · EDIT TEXT' : 'MOUV. STICKER · 문구 수정';
    document.getElementById('ed-hint').textContent = en
      ? 'Retype below — the transparent preview updates as you type. Long lines shrink to fit.'
      : '아래 글자를 고치면 투명 미리보기가 바로 바뀌어요. 길면 글씨가 자동으로 줄어들어요.';
    document.getElementById('ed-copy').textContent = en ? '📋 Copy' : '📋 투명 복사';
    document.getElementById('ed-save').textContent = en ? '📥 Save' : '📥 사진첩 저장';
    document.getElementById('ed-reset').textContent = en ? 'Reset' : '초기화';
    document.getElementById('ed-close').setAttribute('aria-label', en ? 'Close' : '닫기');
  }

  var KR_LABELS_SITE = {}, EN_LABELS_SITE = {};
  function setLabels(kr, en) { KR_LABELS_SITE = kr; EN_LABELS_SITE = en; }

  function open(opts) {
    if (!el) buildShell();
    state = {
      key: opts.key, kind: opts.kind, label: opts.label, name: opts.name,
      lang: opts.lang, mode: opts.mode, toastTimer: null
    };
    var def = defaultData(state.key, state.kind);
    if (!def) return;
    var saved = stored(state.key, state.lang, state.kind);
    state.data = saved ? clone(saved) : clone(def);
    state.default = clone(def);
    retitle();
    document.getElementById('ed-fields').innerHTML = buildFields();
    document.getElementById('ed-title').textContent = state.name + ' · ' + state.label;
    document.getElementById('ed-fields').scrollTop = 0;
    el.hidden = false;
    document.body.classList.add('editor-open');
    requestAnimationFrame(function () {
      el.classList.add('show');
      drawPreview();          /* the sheet needs to be on screen to measure */
    });
  }

  function close() {
    if (!el) return;
    el.classList.remove('show');
    document.body.classList.remove('editor-open');
    setTimeout(function () { el.hidden = true; }, 220);
    try { document.dispatchEvent(new CustomEvent('sticker-editor-close')); } catch (e) {}
  }

  function toast(msg, good) {
    var t = document.getElementById('ed-toast');
    t.textContent = msg;
    t.classList.toggle('good', !!good);
    t.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function busy(on, msg) {
    var c = document.getElementById('ed-canvas');
    var ov = document.getElementById('ed-busy');
    if (msg) ov.textContent = msg;
    ov.classList.toggle('show', !!on);
  }

  function fileName() {
    var kinds = { '01': 'title', '02': 'benefit', '03': 'tech', '04': 'checklist',
                  '05': 'routine', '06': 'tagline', '07': 'key4', '08': 'twice', '09': 'cleanser' };
    return state.key + '-' + state.kind + '-' + kinds[state.kind] + '-' + state.lang +
      (state.mode === 'dark' ? '-dark' : '') + '.png';
  }

  function blobOf(canvas) {
    return new Promise(function (res, rej) {
      canvas.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, 'image/png');
    });
  }

  async function doCopy() {
    var en = state.lang === 'en';
    try {
      var c = state.canvas;
      /* the ClipboardItem promise form is what iOS Safari accepts inside a tap */
      var p = new Promise(function (res) { c.toBlob(function (b) { res(b); }, 'image/png'); });
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': p })]);
      toast(en ? '✓ Copied — paste it in your story' : '✓ 복사 완료! 스토리에 붙여넣기', true);
    } catch (e) {
      try {
        var blob = await blobOf(state.canvas);
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        toast(en ? '✓ Copied — paste it in your story' : '✓ 복사 완료! 스토리에 붙여넣기', true);
      } catch (e2) {
        toast(en ? 'Copy is blocked here — tap 📥 Save' : '복사가 안 되면 📥 사진첩 저장을 눌러주세요');
      }
    }
  }

  async function doSave() {
    var en = state.lang === 'en';
    try {
      var blob = await blobOf(state.canvas);
      var file = new File([blob], fileName(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: fileName() });
        toast(en ? 'Tap “Save Image” to keep it' : "'이미지 저장'을 누르면 앨범에 저장돼요", true);
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = fileName();
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast(en ? 'Saved to your downloads' : 'PNG 저장 완료', true);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      toast(en ? 'Could not save — try 📋 Copy' : '저장이 안 되면 📋 투명 복사를 눌러주세요');
    }
  }

  function doReset() {
    var en = state.lang === 'en';
    state.data = clone(state.default);
    unstore(state.key, state.lang, state.kind);
    document.getElementById('ed-fields').innerHTML = buildFields();
    drawPreview();
    document.getElementById('ed-stage-label') &&
      (document.getElementById('ed-stage-label').style.opacity = '0');
    toast(en ? 'Back to the original copy' : '원래 문구로 되돌렸어요');
  }

  function buildShell() {
    el = document.createElement('div');
    el.className = 'editor';
    el.hidden = true;
    el.innerHTML =
      '<div class="editor-backdrop" data-close="1"></div>' +
      '<div class="editor-sheet" role="dialog" aria-modal="true">' +
        '<button class="editor-x" id="ed-close" data-close="1" aria-label="닫기">✕</button>' +
        '<div class="ed-kicker" id="ed-kicker">MOUV. STICKER · 문구 수정</div>' +
        '<div class="ed-title" id="ed-title">—</div>' +
        '<div class="ed-hint" id="ed-hint"></div>' +
        '<div class="editor-stage"><canvas id="ed-canvas"></canvas><div class="ed-busy" id="ed-busy">폰트 불러오는 중…</div></div>' +
        '<div class="ed-fields" id="ed-fields"></div>' +
        '<div class="ed-actions">' +
          '<button class="ed-btn ghost" id="ed-reset">초기화</button>' +
          '<button class="ed-btn" id="ed-copy">📋 투명 복사</button>' +
          '<button class="ed-btn" id="ed-save">📥 사진첩 저장</button>' +
        '</div>' +
        '<div class="ed-toast" id="ed-toast"></div>' +
      '</div>';
    document.body.appendChild(el);

    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-close]');
      if (t) close();
    });
    document.getElementById('ed-copy').addEventListener('click', doCopy);
    document.getElementById('ed-save').addEventListener('click', doSave);
    document.getElementById('ed-reset').addEventListener('click', doReset);
    document.getElementById('ed-fields').addEventListener('input', function (ev) {
      var inp = ev.target;
      if (!inp || !inp.dataset || !inp.dataset.path) return;
      setPath(state.data, inp.dataset.path, inp.value);
      drawPreview();
      store(state.key, state.lang, state.kind, state.data);
    });
    window.addEventListener('resize', function () { if (state && state.canvas) drawPreview(); });
  }

  /* fonts must be live before the first canvas draw, or the fallback sticks */
  function loadFonts() {
    var wants = [
      '500 100px "Freesentation"', '700 100px "Freesentation"',
      '400 100px "Glacial Indifference"', '700 100px "Glacial Indifference"',
      '400 100px "Libre Caslon Text"', 'italic 400 100px "Libre Caslon Text"',
      'italic 700 100px "Playfair Display"',
      '400 100px "Neujoh"'
    ];
    var jobs = wants.map(function (f) {
      try { return document.fonts.load(f); } catch (e) { return Promise.resolve(); }
    });
    return Promise.all(jobs).then(function () { return document.fonts.ready; }).catch(function () {});
  }

  window.StickerEditor = {
    open: open, close: close, setLabels: setLabels, loadFonts: loadFonts,
    renderCanvas: renderCanvas, _build: build
  };
})();
