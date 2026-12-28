(function (g) {
  'use strict';
  const cv = document.getElementById('board'), ctx = cv ? cv.getContext('2d') : null;
  const FRAME_MS = 33; // 30 FPS موحّد للمعاينة والتسجيل
  let scenes = [], curP = 0, raf = 0, playing = false, t0 = 0, durMs = 8000, pen = null, lastDraw = 0;
  function buildScenes() {
    const lines = g.activeDemoScene ? [g.activeDemoScene] : (Array.isArray(g.boardLines) ? g.boardLines : []);
    const n = Math.max(1, lines.length);
    scenes = lines.map(function (item, i) {
      const isObj = item && typeof item === 'object';
      if (isObj && item.type === 'composite' && Array.isArray(item.elements)) {
        return { id: item.id || 's' + i, elements: item.elements.map(function (el) {
          return { type: el.type || 'text', data: el.data || el, startPct: el.startPct || 0, endPct: el.endPct || 1, box: el.box,
            draw: function (lp, c, box) {
              const b = this.box || box;
              if (this.type === 'svg' && g.SabbouraSvg) return g.SabbouraSvg.drawScene(c, this.data, b, lp);
              return g.SabbouraDraw.drawScene(c, this.data.text || this.data, b, lp);
            } };
        }) };
      }
      const type = isObj ? (item.type || 'text') : 'text', data = isObj ? item : { text: item };
      return { id: 's' + i, elements: [{ type: type, data: data, startPct: 0, endPct: 1,
        draw: function (lp, c, box) {
          if (this.type === 'svg' && g.SabbouraSvg) return g.SabbouraSvg.drawScene(c, this.data, box, lp);
          return g.SabbouraDraw.drawScene(c, this.data.text || this.data, box, lp);
        } }] };
    });
  }
  function render(p) {
    if (!ctx) return;
    if (typeof p === 'number') curP = Math.max(0, Math.min(1, p));
    if (!scenes.length && (g.activeDemoScene || (g.boardLines && g.boardLines.length))) buildScenes();
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1280, 720); pen = null;
    if (scenes.length) {
      const n = scenes.length, idx = Math.min(n - 1, Math.floor(curP * n));
      const sc = scenes[idx], sp = Math.max(0, Math.min(1, curP * n - idx));
      const els = (sc.elements || []).slice().sort(function (a, b) { return (a.startPct || 0) - (b.startPct || 0); });
      let prevEnd = { x: 1210, y: 165 }, drawing = false;
      for (let i = 0; i < els.length; i++) {
        const el = els[i], st = el.startPct || 0, en = el.endPct || 1, box = el.box || { x: 105, y: 75, w: 1070, h: 500 };
        if (sp < st) {
          if (!drawing && i > 0) {
            const stPt = el.draw(0, ctx, box) || prevEnd;
            const gap = Math.max(0.0001, st - (els[i - 1].endPct || 0));
            let t = Math.max(0, Math.min(1, (sp - (els[i - 1].endPct || 0)) / gap));
            t = t * t * (3 - 2 * t);
            pen = { x: prevEnd.x + (stPt.x - prevEnd.x) * t, y: prevEnd.y + (stPt.y - prevEnd.y) * t };
          } else if (!drawing && i === 0) pen = el.draw(0, ctx, box) || prevEnd;
          break;
        }
        if (sp >= en) { const pt = el.draw(1, ctx, box); if (pt) prevEnd = pt; }
        else {
          const lp = (sp - st) / Math.max(0.0001, en - st);
          pen = el.draw(lp, ctx, box) || prevEnd; if (pen) prevEnd = pen; drawing = true; break;
        }
      }
      if (!pen && sp > 0) pen = prevEnd;
    }
    if (pen) g.SabbouraDraw.drawPen(ctx, pen.x, pen.y);
    if (g.SabbouraPlan && g.SabbouraPlan.getPlan().watermark && g.SabbouraWatermark) g.SabbouraWatermark.draw(ctx);
  }
  function stop() {
    playing = false; if (raf) cancelAnimationFrame(raf); raf = 0;
    const a = g.SabbouraAudio && g.SabbouraAudio.getAudioEl();
    if (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} }
  }
  function play() {
    stop(); buildScenes(); if (!scenes.length) return;
    const a = g.SabbouraAudio && g.SabbouraAudio.getAudioEl(), ad = (g.SabbouraAudio && g.SabbouraAudio.getDuration()) || 0;
    const eff = g.SabbouraPlan.effectiveMaxSec(null, ad, Infinity); durMs = Math.max(1000, eff * 1000);
    if (a && ad > 0) {
      try { a.currentTime = 0; g.SabbouraAudio.resumeCtx().then(function () { const pr = a.play(); if (pr && pr.catch) pr.catch(function(){}); }); } catch (e) {}
    }
    playing = true; t0 = performance.now(); lastDraw = 0; render(0);
    function tick(now) {
      if (!playing) return;
      if (now - lastDraw < FRAME_MS) { raf = requestAnimationFrame(tick); return; }
      lastDraw = now;
      let p;
      if (a && ad > 0) {
        if (a.ended || a.currentTime >= eff) p = 1;
        else if (a.currentTime > 0) p = a.currentTime / eff;
        else p = 0;
      } else p = (now - t0) / durMs;
      p = Math.max(0, Math.min(1, p)); render(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else { playing = false; raf = 0; if (a && !a.paused) { try { a.pause(); } catch (e) {} } }
    }
    raf = requestAnimationFrame(tick);
  }
  g.render = function (p) { buildScenes(); render(typeof p === 'number' ? p : curP); };
  g.tl = { restart: play, play: play, stop: stop, isPlaying: function () { return playing; } };
})(window);
