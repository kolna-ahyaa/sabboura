window.onerror = (m) => alert('خطأ: ' + m);
const canvas = document.getElementById('whiteboard');
const ctx = canvas.getContext('2d');
const playBtn = document.getElementById('playBtn');
const timerEl = document.getElementById('timer');
const W = canvas.width, H = canvas.height;

// طبقة النص المخفية
const txtLayer = document.createElement('canvas');
txtLayer.width = W; txtLayer.height = H;
const tctx = txtLayer.getContext('2d');
function prepareText() {
  tctx.clearRect(0, 0, W, H);
  tctx.fillStyle = '#111';
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';

  const lines = window.boardLines && window.boardLines.length
    ? window.boardLines
    : ['أفكار كبيرة', 'تبدأ من هنا ...'];

  const size = lines.length === 1 ? 110 : lines.length === 2 ? 88 : 68;
  const gap = size * 1.25;
  const startY = 230 - ((lines.length - 1) * gap) / 2;

  tctx.font = `bold ${size}px "Aref Ruqaa", "Cairo", sans-serif`;
  lines.slice(0, 4).forEach((line, i) => {
    tctx.fillText(line, 720, startY + i * gap);
  });
}
const state = { pText: 0, pBulb: 0, pBars: 0, pArrow: 0, px: 1180, py: 190 };

const state = { pText: 0, pBulb: 0, pBars: 0, pArrow: 0, px: 1180, py: 190 };

function drawBulb(progress) {
  const cx = 190, cy = 470, r = 62;
  ctx.save();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.setLineDash([500]);
  ctx.lineDashOffset = 500 * (1 - progress);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  // عنق اللمبة
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy + r - 5);
  ctx.lineTo(cx - 18, cy + r + 34);
  ctx.lineTo(cx + 18, cy + r + 34);
  ctx.lineTo(cx + 24, cy + r - 5);
  ctx.stroke();
  ctx.restore();
  // أشعة صفراء
  ctx.save();
  ctx.strokeStyle = '#f5b400';
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 6);
    if (progress < i / 7) continue;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18));
    ctx.lineTo(cx + Math.cos(a) * (r + 42), cy + Math.sin(a) * (r + 42));
    ctx.stroke();
  }
  ctx.restore();
  }function drawBars(p) {
  const heights = [70, 115, 160, 215];
  const baseY = 610, startX = 310, bw = 44, gap = 24;
  ctx.save();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 6;
  heights.forEach((h, i) => {
    const local = Math.min(1, Math.max(0, p * 4 - i));
    if (local <= 0) return;
    const x = startX + i * (bw + gap);
    ctx.strokeRect(x, baseY - h * local, bw, h * local);
  });
  ctx.restore();
}

function drawArrow(p) {
  if (p <= 0) return;
  ctx.save();
  ctx.strokeStyle = '#e53935';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.setLineDash([600]);
  ctx.lineDashOffset = 600 * (1 - p);
  ctx.beginPath();
  ctx.moveTo(300, 430);
  ctx.quadraticCurveTo(450, 360, 590, 250);
  ctx.stroke();
  // رأس السهم
  if (p > 0.75) {
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(555, 255);
    ctx.lineTo(595, 245);
    ctx.lineTo(580, 285);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMarker(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.7);
  ctx.fillStyle = '#222';
  ctx.fillRect(0, -9, 75, 18);
  ctx.fillStyle = '#f5b400';
  ctx.fillRect(-12, -9, 14, 18);
  ctx.restore();
}

function render() {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
ctx.fillStyle = 'rgba(0,0,0,0.35)';
ctx.font = 'bold 26px Cairo';
ctx.textAlign = 'left';
ctx.fillText('Sabboura', 30, H - 25);
ctx.restore();
  // النص يظهر من اليمين لليسار
  if (state.pText > 0) {
    ctx.save();
    ctx.beginPath();
    const edge = W * (1 - state.pText);
    ctx.moveTo(W, 0);
    for (let y = 0; y <= H; y += 40) {
      const wobble = Math.sin(y * 0.05 + state.pText * 15) * 16;
      ctx.lineTo(edge + wobble, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(txtLayer, 0, 0);
    ctx.restore();
  }

  drawBulb(state.pBulb);
  drawBars(state.pBars);
  drawArrow(state.pArrow);
  drawMarker(state.px, state.py);

  const sec = Math.min(8, Math.floor(tl.progress / 125));
  timerEl.textContent = `00:0${sec} / 00:08`;
}

let tl;

function buildTimeline() {
  tl = anime.timeline({ easing: 'easeInOutSine', update: render });
  tl.add({ targets: state, pText: 1, px: 720, py: 320, duration: 3000 })
    .add({ targets: state, pBulb: 1, px: 200, py: 440, duration: 1700 })
    .add({ targets: state, pBars: 1, px: 560, py: 560, duration: 1700 })
    .add({ targets: state, pArrow: 1, px: 590, py: 250, duration: 1600 });
  tl.pause();
  render();
}

window.resetBoardText = () => {
  state.pText = 0; state.pBulb = 0; state.pBars = 0; state.pArrow = 0;
  prepareText();
  buildTimeline();
};

playBtn.addEventListener('click', () => {
  if (audioPlayer.src) {
    audioPlayer.currentTime = 0;
    audioPlayer.play().catch(()=>{});
  }
  tl.restart();
});

document.fonts.ready.then(() => {
  prepareText();
  buildTimeline();
});
