(function (g) {
  'use strict';
  function decide(planKey, requested, durationSec) {
    const plan = g.SabbouraPlan ? g.SabbouraPlan.getPlan(planKey) : { maxQuality: 720 };
    const cap = g.SabbouraCap ? g.SabbouraCap.get() : { can1080: false, safe1080Sec: 0 };
    const dur = typeof durationSec === 'number' ? durationSec : 0;
    const allow1080 = plan.maxQuality >= 1080 && cap.can1080 && dur <= cap.safe1080Sec;
    if (requested === 1080 && allow1080) return { w: 1920, h: 1080, label: '1080p' };
    return { w: 1280, h: 720, label: '720p' };
  }
  function applyToCanvas(canvas, q) {
    if (!canvas || !q) return;
    if (canvas.width !== q.w) canvas.width = q.w;
    if (canvas.height !== q.h) canvas.height = q.h;
  }
  g.SabbouraQuality = { decide: decide, applyToCanvas: applyToCanvas };
})(window);
