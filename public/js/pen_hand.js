(function (g) {
  'use strict';
  function draw(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.save();
    ctx.translate(12, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    ctx.beginPath(); ctx.ellipse(38, 22, 58, 28, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#dca27a'; ctx.strokeStyle = '#7a4b2f'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(16, 6); ctx.quadraticCurveTo(65, 14, 112, 58);
    ctx.quadraticCurveTo(124, 78, 92, 90); ctx.quadraticCurveTo(48, 72, 12, 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(0.58);
    ctx.fillStyle = '#f3f4f6';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -7); ctx.lineTo(16, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(16, -9, 76, 18, 5); else ctx.rect(16, -9, 76, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111827'; ctx.fillRect(72, -9, 12, 18);
    ctx.restore();
    ctx.fillStyle = '#e6b08a';
    ctx.beginPath(); ctx.ellipse(34, 4, 22, 11, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(24, 17, 18, 10, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(14, 2, 13, 8, 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  g.SabbouraPen = { draw: draw };
})(window);
