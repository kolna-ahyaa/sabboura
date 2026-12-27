(function (g) {
  'use strict';
  function draw(ctx, x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(52, 42, 64, 32, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dca27a'; ctx.strokeStyle = '#7a4b2f'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(22, 8); ctx.quadraticCurveTo(68, 22, 118, 66);
    ctx.quadraticCurveTo(134, 86, 100, 98); ctx.quadraticCurveTo(52, 78, 14, 28);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(-0.42);
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -4.5); ctx.lineTo(13, 4.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(13, -8, 84, 16, 5); else ctx.rect(13, -8, 84, 16);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(76, -8, 14, 16); ctx.strokeRect(76, -8, 14, 16);
    ctx.fillStyle = '#111827'; ctx.fillRect(90, -8, 8, 16);
    ctx.restore();
    ctx.fillStyle = '#e6b08a';
    ctx.beginPath(); ctx.ellipse(36, -4, 23, 11, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(28, 13, 19, 10, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(16, 1, 14, 8.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  g.SabbouraPen = { draw: draw };
})(window);
