(function (g) {
  'use strict';
  const FONT = "'Aref Ruqaa', 'Cairo', serif";
  function layout(ctx, text, box) {
    let fs = 68, lines = [];
    for (; fs >= 26; fs -= 4) {
      ctx.font = '700 ' + fs + 'px ' + FONT;
      const ws = String(text || '').trim().split(/\s+/);
      lines = []; let cur = '';
      for (let i = 0; i < ws.length; i++) {
        const t = cur ? cur + ' ' + ws[i] : ws[i];
        if (ctx.measureText(t).width > box.w && cur) { lines.push(cur); cur = ws[i]; }
        else cur = t;
      }
      if (cur) lines.push(cur);
      if (lines.length * fs * 1.35 <= box.h) break;
    }
    ctx.font = '700 ' + fs + 'px ' + FONT;
    const items = [], lineH = fs * 1.35, sp = ctx.measureText(' ').width;
    for (let i = 0; i < lines.length; i++) {
      const ws = lines[i].split(/\s+/); let x = box.x + box.w; const y = box.y + i * lineH;
      for (let j = 0; j < ws.length; j++) {
        const w = ctx.measureText(ws[j]).width;
        items.push({ text: ws[j], x: x, y: y, w: w });
        x -= w + sp;
      }
    }
    return { fs: fs, items: items };
  }
  function drawScene(ctx, text, box, p) {
    const L = layout(ctx, text, box), n = L.items.length;
    if (!n || p <= 0) return { x: box.x + box.w, y: box.y + 30 };
    const pos = Math.min(1, p) * n, full = Math.floor(pos), frac = pos - full;
    ctx.save(); ctx.font = '700 ' + L.fs + 'px ' + FONT;
    ctx.fillStyle = '#111'; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    for (let i = 0; i < full && i < n; i++) ctx.fillText(L.items[i].text, L.items[i].x, L.items[i].y);
    const act = L.items[Math.min(full, n - 1)];
    if (frac > 0 && full < n) {
      ctx.save(); ctx.beginPath();
      ctx.rect(act.x - act.w * frac - 2, act.y - 4, act.w * frac + 4, L.fs * 1.4);
      ctx.clip(); ctx.fillText(act.text, act.x, act.y); ctx.restore();
    }
    ctx.restore();
    return { x: act.x - act.w * (frac || 1), y: act.y + L.fs * 0.45 };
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
