const saveBtn = document.querySelector('.btn-save');
const canvasEl = document.getElementById('whiteboard');
let audioCtx, audioDest, audioSrc;

async function setupAudio() {
  if (!audioPlayer.src) return;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume(); // استئناف الصوت بعد تفاعل المستخدم
  }
  if (!audioSrc) {
    audioSrc = audioCtx.createMediaElementSource(audioPlayer);
    audioDest = audioCtx.createMediaStreamDestination();
    audioSrc.connect(audioCtx.destination); // السماع من السماعة
    audioSrc.connect(audioDest);             // تمرير الصوت للتسجيل
  }
}

function getSupportedMime() {
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=h264',
    'video/webm;codecs=vp8,opus',
    'video/webm'
  ];
  return candidates.find(m => MediaRecorder.isTypeSupported(m)) || '';
}

saveBtn.addEventListener('click', async () => {
  await setupAudio();

  const stream = canvasEl.captureStream(30);
  if (audioDest) {
    audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  }

  const mime = getSupportedMime();
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {});
  const chunks = [];

  rec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
  rec.onstop = () => {
    const blob = new Blob(chunks, { type: mime || 'video/webm' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sabboura.' + (mime.includes('mp4') ? 'mp4' : 'webm');
    a.click();
    saveBtn.textContent = '📥 حفظ الفيديو في الهاتف 📱';
  };

  saveBtn.textContent = '⏺️ جاري التسجيل...';
  if (audioPlayer.src) {
    audioPlayer.currentTime = 0;
    await audioPlayer.play().catch(()=>{});
  }
  tl.restart();
  rec.start();

  setTimeout(() => {
    rec.stop();
    audioPlayer.pause();
  }, 8000);
});
