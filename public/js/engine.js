(function (g) {
  'use strict';
  const cv = document.getElementById('board'), ctx = cv ? cv.getContext('2d') : null;
  let scenes = [], curP = 1, raf = 0, playing = false, t0 = 0, durMs = 8000, pen = null;
  function buildScenes() {
    const lines = Array.isArray(g.boardLines) ? g.boardLines : [], n = Math.max(1, lines.length);
    scenes = lines.map(function (item, i) {
      const s = i / n, e = (i + 1) / n, isObj = item && typeof item === 'object';
      const type = isObj ? (item.type || 'text') : 'text';
      const data = isObj ? item : { text: item };
      return { id: 's' + i, text: data.text || '', startPct: s, endPct: e, elements: [{
        type: type, data: data, startPct: s, endPct: e,
        draw: function (lp, c, box) {
          if (this.type === 'svg' && g.SabbouraSvg) return g.SabbouraSvg.drawScene(c, this.data, box, lp);
          return g.SabbouraDraw.drawScene(c, this.data.text || this.data, box, lp);
        }
      }] };
    });
  }
  function render(p) {
    if (!ctx) return;
    if (typeof p === 'number') curP = p;
    if (!scenes.length && g.boardLines && g.boardLines.length) buildScenes();
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1280, 720);
    const n = Math.max(1, scenes.length), padX = 90, topY = 70, bandH = 500 / n;
    pen = null;
    for (let i = 0; i < scenes.length; i++) {
      const sc = scenes[i], den = Math.max(0.0001, sc.endPct - sc.startPct);
      const lp = Math.max(0, Math.min(1, (curP - sc.startPct) / den));
      if (lp > 0) {
        const box = { x: padX, w: 1280 - padX * 2, y: topY + i * bandH + 8, h: bandH - 16 };
        const pt = sc.elements[0].draw(lp, ctx, box);
        if (lp < 1) pen = pt;
      }
    }
    if (pen) g.SabbouraDraw.drawPen(ctx, pen.x, pen.y);
    if (g.SabbouraPlan && g.SabbouraPlan.getPlan().watermark && g.SabbouraWatermark) {
      g.SabbouraWatermark.draw(ctx);
    }
  }
  function stop() {
    playing = false; if (raf) cancelAnimationFrame(raf); raf = 0;
    const a = g.SabbouraAudio && g.SabbouraAudio.getAudioEl();
    if (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} }
  }
  function play() {
    stop(); buildScenes(); if (!scenes.length) return;
    const a = g.SabbouraAudio && g.SabbouraAudio.getAudioEl();
    const ad = (g.SabbouraAudio && g.SabbouraAudio.getDuration()) || 0;
    durMs = Math.max(1000, g.SabbouraPlan.effectiveMaxSec(null, ad, Infinity) * 1000);
    if (a && ad > 0) { try { a.currentTime = 0; g.SabbouraAudio.resumeCtx().then(function () { a.play().catch(function(){}); }); } catch (e) {} }
    playing = true; t0 = performance.now(); render(0);
    function tick(now) {
      if (!playing) return; const p = Math.min(1, (now - t0) / durMs); render(p);
      if (p < 1) raf = requestAnimationFrame(tick); else { playing = false; raf = 0; }
    }
    raf = requestAnimationFrame(tick);
  }
  g.render = function (p) { buildScenes(); render(typeof p === 'number' ? p : curP); };
  g.tl = { restart: play, play: play, stop: stop };
})(window);
