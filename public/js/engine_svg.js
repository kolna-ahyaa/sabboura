(function (g) {
  'use strict';
  let svgPath = null; const cache = {};
  function ensurePath() {
    if (!svgPath) {
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
      svg.style.position = 'absolute'; svg.style.visibility = 'hidden';
      svgPath = document.createElementNS(ns, 'path');
      svg.appendChild(svgPath); document.body.appendChild(svg);
    }
    return svgPath;
  }
  function sample(d) {
    if (cache[d]) return cache[d];
    const path = ensurePath(); path.setAttribute('d', d);
    const L = path.getTotalLength(), N = Math.max(160, Math.min(300, Math.ceil(L / 2)));
    const pts = []; let prev = null;
    for (let i = 0; i <= N; i++) {
      const len = (L * i) / N, pt = path.getPointAtLength(len);
      const jump = prev ? Math.hypot(pt.x - prev.x, pt.y - prev.y) > 16 : false;
      pts.push({ x: pt.x, y: pt.y, len: len, jump: jump });
      prev = pt;
    }
    cache[d] = { pts: pts, L: L }; return cache[d];
  }
  function drawScene(ctx, data, box, p) {
    const lib = g.SabbouraShapes || {}, shape = lib.get ? lib.get(data.shape) : null;
    if (!shape) return g.SabbouraDraw ? g.SabbouraDraw.drawScene(ctx, data.text || '', box, p) : null;
    const cx = box.x + box.w / 2, labelH = data.text ? Math.min(70, box.h * 0.25) : 0;
    const areaH = box.h - labelH, cy = box.y + areaH / 2;
    const s = Math.max(0.55, Math.min(box.w, areaH) / 150);
    const S = sample(shape.d), prog = Math.max(0, Math.min(1, p)), curLen = S.L * prog;
    let cur = { x: S.pts[0].x, y: S.pts[0].y }, lastDrawn = null, started = false;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.strokeStyle = data.color || '#1f2937'; ctx.lineWidth = 5.5 / s;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i < S.pts.length; i++) {
      const pt = S.pts[i];
      if (pt.len <= curLen) {
        if (i === 0 || pt.jump) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        started = true; lastDrawn = pt; cur = { x: pt.x, y: pt.y };
      } else {
        if (lastDrawn) {
          const span = Math.max(0.0001, pt.len - lastDrawn.len), t = (curLen - lastDrawn.len) / span;
          const ix = lastDrawn.x + (pt.x - lastDrawn.x) * t, iy = lastDrawn.y + (pt.y - lastDrawn.y) * t;
          if (!pt.jump) { ctx.lineTo(ix, iy); started = true; }
          cur = { x: ix, y: iy };
        }
        break;
      }
    }
    if (prog > 0 && started) ctx.stroke();
    ctx.restore();
    if (data.text && g.SabbouraDraw) {
      const tBox = { x: box.x, w: box.w, y: box.y + areaH + 4, h: labelH - 8 };
      g.SabbouraDraw.drawScene(ctx, data.text, tBox, Math.min(1, prog * 1.4));
    }
    return { x: cx + cur.x * s, y: cy + cur.y * s };
  }
  g.SabbouraSvg = { drawScene: drawScene };
})(window);
