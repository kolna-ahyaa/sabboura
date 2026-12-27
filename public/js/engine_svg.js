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
    const lib = g.SabbouraShapes || {}, shape = lib.get ? lib.get(data.shape) : null;
    if (!shape) return g.SabbouraDraw ? g.SabbouraDraw.drawScene(ctx, data.text || '', box, p) : null;
    const cx = box.x + box.w / 2, labelH = data.text ? Math.min(75, box.h * 0.25) : 0;
    const areaH = box.h - labelH, cy = box.y + areaH / 2;
    const s = Math.max(0.5, Math.min(box.w, areaH) / 155);
    const path = ensurePath(); path.setAttribute('d', shape.d);
    const L = path.getTotalLength(), prog = Math.max(0, Math.min(1, p));
    const curLen = L * prog;
    const cur = path.getPointAtLength(curLen);
    const res = { x: cx + cur.x * s, y: cy + cur.y * s };
    if (prog > 0) {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
      ctx.strokeStyle = data.color || '#1f2937'; ctx.lineWidth = 6 / s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      const steps = Math.max(12, Math.ceil(curLen / 2));
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const t = (curLen * i) / steps;
        const pt = path.getPointAtLength(t);
        if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 15) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
        prev = pt;
      }
      ctx.stroke(); ctx.restore();
    }
    if (data.text && g.SabbouraDraw) {
      const tBox = { x: box.x, w: box.w, y: box.y + areaH + 4, h: labelH - 8 };
      g.SabbouraDraw.drawScene(ctx, data.text, tBox, Math.min(1, prog * 1.4));
    }
    return res;
  }
  g.SabbouraSvg = { drawScene: drawScene };
})(window);
