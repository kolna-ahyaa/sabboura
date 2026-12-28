(function (g) {
  'use strict';
  function draw(ctx, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.scale(0.78, 0.78);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(54, 44, 64, 32, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dca27a'; ctx.strokeStyle = '#7a4b2f'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(24, 8); ctx.quadraticCurveTo(70, 24, 120, 68);
    ctx.quadraticCurveTo(136, 88, 102, 100); ctx.quadraticCurveTo(54, 80, 16, 28);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(-0.55);
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -4); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(14, -7.5, 86, 15, 5); else ctx.rect(14, -7.5, 86, 15);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(78, -7.5, 14, 15); ctx.strokeRect(78, -7.5, 14, 15);
    ctx.fillStyle = '#111827'; ctx.fillRect(92, -7.5, 8, 15);
    ctx.restore();
    ctx.fillStyle = '#e6b08a';
    ctx.beginPath(); ctx.ellipse(38, -6, 24, 11, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(30, 12, 20, 10, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(18, 1, 14, 8.5, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  g.SabbouraPen = { draw: draw };
})(window);
