(function (g) {
  'use strict';
  function draw(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // ظل خفيف
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(45, 25, 60, 30, -0.3, 0, Math.PI * 2); ctx.fill();
    // الكف والذراع
    ctx.fillStyle = '#e0a87e'; ctx.strokeStyle = '#7c4a2d'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(18, 10); ctx.quadraticCurveTo(60, 15, 105, 50);
    ctx.quadraticCurveTo(120, 70, 90, 85); ctx.quadraticCurveTo(50, 70, 15, 30);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // جسم القلم
    ctx.save(); ctx.rotate(-0.6);
    ctx.fillStyle = '#f3f4f6';
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(15,-7); ctx.lineTo(15,7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(15, -9, 75, 18); ctx.strokeRect(15, -9, 75, 18);
    ctx.fillStyle = '#111';
    ctx.fillRect(70, -9, 12, 18);
    ctx.restore();
    // الأصابع
    ctx.fillStyle = '#e6b08a';
    ctx.beginPath(); ctx.ellipse(32, -5, 24, 12, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(25, 12, 20, 11, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(12, -6, 14, 9, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // رأس القلم عند نقطة الرسم (0,0)
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  g.SabbouraPen = { draw: draw };
})(window);
