const saveBtn = document.querySelector('.btn-save');
const canvasEl = document.getElementById('whiteboard');
let audioCtx, audioDest, audioSrc;

function setupAudio() {
  if (!audioPlayer.src || audioSrc) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  audioSrc = audioCtx.createMediaElementSource(audioPlayer);
  audioDest = audioCtx.createMediaStreamDestination();
  audioSrc.connect(audioDest);
  audioSrc.connect(audioCtx.destination);
}
saveBtn.addEventListener('click', () => {
  setupAudio();
  const stream = canvasEl.captureStream(30);
  if (audioDest) audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

  const mime = MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm';
  const rec = new MediaRecorder(stream, { mimeType: mime });
  const chunks = [];

  rec.ondataavailable = e => chunks.push(e.data);
  rec.onstop = () => {
    const blob = new Blob(chunks, { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sabboura.' + (mime.includes('mp4') ? 'mp4' : 'webm');
    a.click();
    saveBtn.textContent = '📥 حفظ الفيديو في الهاتف 📱';
  };
    saveBtn.textContent = '⏺️ جاري التسجيل...';
  if (audioPlayer.src) {
    audioPlayer.currentTime = 0;
    audioPlayer.play().catch(()=>{});
  }
  tl.restart();
  rec.start();

  setTimeout(() => {
    rec.stop();
    audioPlayer.pause();
  }, 8000);
});
