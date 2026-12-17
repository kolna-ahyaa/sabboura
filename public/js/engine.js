const c = document.getElementById('whiteboard'), x = c.getContext('2d'), W = c.width, H = c.height;
const pBtn = document.getElementById('playBtn'), tEl = document.getElementById('timer');
const tlC = document.createElement('canvas'); tlC.width = W; tlC.height = H;
const tx = tlC.getContext('2d');

function prep() {
  tx.clearRect(0, 0, W, H); tx.fillStyle = '#111'; tx.textAlign = 'center'; tx.textBaseline = 'middle';
  const L = (window.boardLines && window.boardLines.length) ? window.boardLines : ['أفكار كبيرة', 'تبدأ من هنا ...'];
  const s = L.length === 1 ? 110 : (L.length === 2 ? 88 : 68), g = s * 1.25, y0 = 230 - ((L.length - 1) * g) / 2;
  tx.font = 'bold ' + s + 'px "Aref Ruqaa","Cairo",sans-serif';
  for (let i = 0; i < Math.min(L.length, 4); i++) tx.fillText(L[i], 700, y0 + i * g);
}
const st = { pText: 0, pBulb: 0, pBars: 0, pArrow: 0, px: 1180, py: 190 };function bulb(p) {
  const cx = 190, cy = 470, r = 62;
  x.save(); x.strokeStyle = '#222'; x.lineWidth = 7; x.lineCap = 'round'; x.setLineDash([500]); x.lineDashOffset = 500 * (1 - p);
  x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(cx - 24, cy + r - 5); x.lineTo(cx - 18, cy + r + 34); x.lineTo(cx + 18, cy + r + 34); x.lineTo(cx + 24, cy + r - 5); x.stroke(); x.restore();
  x.save(); x.strokeStyle = '#f5b400'; x.lineWidth = 6;
  for (let i = 0; i < 7; i++) { const a = Math.PI * .75 + i * (Math.PI * 1.5 / 6); if (p < i / 7) continue;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18)); x.lineTo(cx + Math.cos(a) * (r + 42), cy + Math.sin(a) * (r + 42)); x.stroke(); }
  x.restore();
}
function bars(p) {
  const hs = [70, 115, 160, 215], by = 610, sx = 310, bw = 44, g = 24;
  x.save(); x.strokeStyle = '#111'; x.lineWidth = 6;
  hs.forEach((h, i) => { const l = Math.min(1, Math.max(0, p * 4 - i)); if (l <= 0) return;
    const px = sx + i * (bw + g); x.strokeRect(px, by - h * l, bw, h * l); });
  x.restore();
}function arrow(p) {
  if (p <= 0) return; x.save(); x.strokeStyle = '#e53935'; x.lineWidth = 8; x.lineCap = 'round'; x.setLineDash([600]); x.lineDashOffset = 600 * (1 - p);
  x.beginPath(); x.moveTo(300, 430); x.quadraticCurveTo(450, 360, 590, 250); x.stroke();
  if (p > .75) { x.setLineDash([]); x.beginPath(); x.moveTo(555, 255); x.lineTo(595, 245); x.lineTo(580, 285); x.stroke(); }
  x.restore();
}
function marker(px, py) {
  x.save(); x.translate(px, py); x.rotate(-.7); x.fillStyle = '#222'; x.fillRect(0, -9, 75, 18); x.fillStyle = '#f5b400'; x.fillRect(-12, -9, 14, 18); x.restore();
}
function render() {
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.save(); x.fillStyle = 'rgba(0,0,0,.35)'; x.font = 'bold 26px Cairo'; x.textAlign = 'left'; x.fillText('Sabboura', 30, H - 25); x.restore();
  if (st.pText > 0) { x.save(); x.beginPath(); const e = W * (1 - st.pText); x.moveTo(W, 0);
    for (let y = 0; y <= H; y += 40) x.lineTo(e + Math.sin(y * .05 + st.pText * 15) * 16, y);
    x.lineTo(W, H); x.closePath(); x.clip(); x.drawImage(tlC, 0, 0); x.restore(); }
  bulb(st.pBulb); bars(st.pBars); arrow(st.pArrow); marker(st.px, st.py);
  const sec = tl ? Math.min(8, Math.floor(tl.progress / 125)) : 0;
  tEl.textContent = '00:0' + sec + ' / 00:08';
}
let tl;
function build() {
  tl = anime.timeline({ easing: 'easeInOutSine', update: render });
  tl.add({ targets: st, pText: 1, px: 720, py: 320, duration: 3000 })
    .add({ targets: st, pBulb: 1, px: 200, py: 440, duration: 1700 })
    .add({ targets: st, pBars: 1, px: 560, py: 560, duration: 1700 })
    .add({ targets: st, pArrow: 1, px: 590, py: 250, duration: 1600 });
  tl.pause(); render();
}
window.resetBoardText = function () { st.pText = 0; st.pBulb = 0; st.pBars = 0; st.pArrow = 0; prep(); build(); };
pBtn.addEventListener('click', function () {
  const ap = document.getElementById('audioPlayer');
  if (ap && ap.src) { ap.currentTime = 0; ap.play().catch(function () {}); }
  if (tl) tl.restart();
});
document.fonts.ready.then(function () { prep(); build(); });
