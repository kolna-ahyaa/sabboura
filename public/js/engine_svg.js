(function (g) {
  'use strict';
  let svgPath = null;
  function ensurePath() {
    if (!svgPath) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
      svg.style.position = 'absolute'; svg.style.visibility = 'hidden';
      svgPath = document.createElementNS(ns, 'path');
      svg.appendChild(svgPath); document.body.appendChild(svg);
    }
    return svgPath;
  }
  function drawScene(ctx, data, box, p) {
    const lib = g.SabbouraShapes || {};
    const shape = lib.get ? lib.get(data.shape) : null;
    if (!shape) return g.SabbouraDraw ? g.SabbouraDraw.drawScene(ctx, data.text || '', box, p) : null;
    const cx = box.x + box.w / 2;
    const labelH = data.text ? Math.min(85, box.h * 0.28) : 0;
    const areaH = box.h - labelH;
    const cy = box.y + areaH / 2;
    const s = Math.max(0.4, Math.min(box.w, areaH) / 155);
    const path = ensurePath();
    path.setAttribute('d', shape.d);
    const L = path.getTotalLength();
    const prog = Math.max(0, Math.min(1, p));
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.strokeStyle = data.color || '#1f2937';
    ctx.lineWidth = 6 / s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([L, L]); ctx.lineDashOffset = L * (1 - prog);
    ctx.stroke(new Path2D(shape.d));
    ctx.restore();
    if (data.text && g.SabbouraDraw) {
      const tBox = { x: box.x, w: box.w, y: box.y + areaH + 4, h: labelH - 8 };
      g.SabbouraDraw.drawScene(ctx, data.text, tBox, Math.min(1, prog * 1.4));
    }
    const pt = path.getPointAtLength(L * prog);
    return { x: cx + pt.x * s, y: cy + pt.y * s };
  }
  g.SabbouraSvg = { drawScene: drawScene };
})(window);
