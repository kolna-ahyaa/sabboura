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
    const L = path.getTotalLength(), N = Math.max(200, Math.min(360, Math.ceil(L / 1.5)));
    const pts = []; let prev = null;
    for (let i = 0; i <= N; i++) {
      const len = (L * i) / N, pt = path.getPointAtLength(len);
      const jump = prev ? Math.hypot(pt.x - prev.x, pt.y - prev.y) > 14 : false;
      pts.push({ x: pt.x, y: pt.y, len: len, jump: jump });
      prev = pt;
    }
    cache[d] = { pts: pts, L: L, d: d }; return cache[d];
  }
  function drawScene(ctx, data, box, p) {
    const lib = g.SabbouraShapes || {}, shape = lib.get ? lib.get(data.shape) : null;
    if (!shape) return g.SabbouraDraw ? g.SabbouraDraw.drawScene(ctx, data.text || '', box, p) : null;
    const cx = box.x + box.w / 2, labelH = data.text ? Math.min(70, box.h * 0.25) : 0;
    const areaH = box.h - labelH, cy = box.y + areaH / 2;
    const s = Math.max(0.55, Math.min(box.w, areaH) / 150);
    const S = sample(shape.d), prog = Math.max(0, Math.min(1, p)), curLen = S.L * prog;
    const path = ensurePath(); path.setAttribute('d', shape.d);
    const exact = path.getPointAtLength(curLen);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.strokeStyle = data.color || '#1f2937'; ctx.lineWidth = 5.5 / s;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    let started = false;
    for (let i = 0; i < S.pts.length; i++) {
      const pt = S.pts[i];
      if (pt.len <= curLen) {
        if (i === 0 || pt.jump) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        started = true;
      } else {
        const prev = S.pts[i - 1];
        if (prev) {
          const span = Math.max(0.0001, pt.len - prev.len), t = (curLen - prev.len) / span;
          if (!pt.jump) {
            ctx.lineTo(prev.x + (pt.x - prev.x) * t, prev.y + (pt.y - prev.y) * t);
            started = true;
          }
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
    return { x: cx + exact.x * s, y: cy + exact.y * s };
  }
  g.SabbouraSvg = { drawScene: drawScene };
})(window);
