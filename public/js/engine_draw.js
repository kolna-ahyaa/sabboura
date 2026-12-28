(function (g) {
  'use strict';
  const FONT = "'Aref Ruqaa', 'Cairo', serif", PADX = 32, cache = new Map();
  function layout(ctx, text, box) {
    const key = String(text || '') + '|' + box.w + '|' + box.h;
    if (cache.has(key)) return cache.get(key);
    let fs = 68, lines = [], availW = box.w - PADX * 2;
    for (; fs >= 26; fs -= 4) {
      ctx.font = '700 ' + fs + 'px ' + FONT; ctx.direction = 'rtl';
      const ws = String(text || '').trim().split(/\s+/).filter(Boolean);
      lines = []; let cur = '';
      for (let i = 0; i < ws.length; i++) {
        const t = cur ? cur + ' ' + ws[i] : ws[i];
        if (ctx.measureText(t).width > availW && cur) { lines.push(cur); cur = ws[i]; } else cur = t;
      }
      if (cur) lines.push(cur);
      if (lines.length * fs * 1.4 <= box.h - 24) break;
    }
    ctx.font = '700 ' + fs + 'px ' + FONT;
    const items = [], lineH = fs * 1.4, sp = ctx.measureText(' ').width;
    const baseY = box.y + (box.h - lines.length * lineH) / 2 + 8;
    for (let i = 0; i < lines.length; i++) {
      const ws = lines[i].split(/\s+/); let x = box.x + box.w - PADX; const y = baseY + i * lineH;
      for (let j = 0; j < ws.length; j++) {
        const w = ctx.measureText(ws[j]).width;
        items.push({ text: ws[j], x: x, y: y, w: w }); x -= w + sp;
      }
    }
    const res = { fs: fs, items: items };
    if (cache.size > 40) cache.clear(); cache.set(key, res); return res;
  }
  function drawScene(ctx, text, box, p) {
    const L = layout(ctx, text, box), n = L.items.length;
    const startPt = n ? { x: L.items[0].x, y: L.items[0].y + L.fs * 0.78 }
                      : { x: box.x + box.w - PADX, y: box.y + box.h * 0.55 };
    if (!n || p <= 0) return startPt;
    const pos = Math.min(1, Math.max(0, p)) * n, full = Math.floor(pos), frac = pos - full;
    ctx.save(); ctx.font = '700 ' + L.fs + 'px ' + FONT;
    ctx.fillStyle = '#111'; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    for (let i = 0; i < full && i < n; i++) ctx.fillText(L.items[i].text, L.items[i].x, L.items[i].y);
    let penPt = startPt, act = L.items[Math.min(full, n - 1)];
    if (frac > 0 && full < n) {
      const rw = act.w * frac;
      ctx.save(); ctx.beginPath();
      ctx.rect(act.x - rw - 4, act.y - L.fs * 0.65, rw + 8, L.fs * 2.3);
      ctx.clip(); ctx.fillText(act.text, act.x, act.y); ctx.restore();
      penPt = { x: act.x - rw, y: act.y + L.fs * 0.78 };
    } else if (full > 0 && full < n) {
      const next = L.items[full];
      penPt = { x: next.x, y: next.y + L.fs * 0.78 };
    } else if (full >= n && n > 0) {
      const last = L.items[n - 1];
      penPt = { x: last.x - last.w, y: last.y + L.fs * 0.78 };
    }
    ctx.restore(); return penPt;
  }
  function drawPen(ctx, x, y) {
    if (g.SabbouraPen) { g.SabbouraPen.draw(ctx, x, y); return; }
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -26); ctx.lineTo(6, -30); ctx.lineTo(10, -4); ctx.closePath();
    ctx.fillStyle = '#1f2937'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fillStyle = '#e11d48'; ctx.fill();
    ctx.restore();
  }
  g.SabbouraDraw = { layout: layout, drawScene: drawScene, drawPen: drawPen };
})(window);
