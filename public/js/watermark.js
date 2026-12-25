(function (g) {
  'use strict';
  function getName() {
    try { return localStorage.getItem('sabboura_wm') || 'Sabboura'; }
    catch (e) { return 'Sabboura'; }
  }
  function draw(ctx) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    ctx.save();
    ctx.font = "600 28px 'Cairo', sans-serif";
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.direction = 'ltr';
    ctx.fillText(getName(), w / 2, h - 22);
    ctx.restore();
  }
  g.SabbouraWatermark = { draw: draw, getName: getName };
})(window);
