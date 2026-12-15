import { FFmpeg } from 'https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js';
import { fetchFile, toBlobURL } from 'https://unpkg.com/@ffmpeg/util@0.12.1/dist/esm/index.js';

const saveBtn = document.querySelector('.btn-save');
const canvasEl = document.getElementById('whiteboard');
let audioCtx, audioDest, audioSrc;

async function setupAudio() {
  if (!audioPlayer.src) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') await audioCtx.resume();
  if (!audioSrc) {
    audioSrc = audioCtx.createMediaElementSource(audioPlayer);
    audioDest = audioCtx.createMediaStreamDestination();
    audioSrc.connect(audioCtx.destination);
    audioSrc.connect(audioDest);
  }
}
async function fixMp4(blob) {
  const ffmpeg = new FFmpeg();
  await ffmpeg.load({
    coreURL: await toBlobURL('https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.js', 'text/javascript'),
    wasmURL: await toBlobURL('https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.wasm', 'application/wasm'),
  });
  await ffmpeg.writeFile('in.mp4', await fetchFile(blob));
  await ffmpeg.exec(['-i', 'in.mp4', '-c', 'copy', '-movflags', '+faststart', 'out.mp4']);
  const data = await ffmpeg.readFile('out.mp4');
  return new Blob([data.buffer], { type: 'video/mp4' });
    }
saveBtn.addEventListener('click', async () => {
  await setupAudio();
  const stream = canvasEl.captureStream(30);
  if (audioDest) audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

  const mime = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')
    ? 'video/mp4;codecs=avc1.42E01E,mp4a.40.2' : 'video/webm';
  const rec = new MediaRecorder(stream, { mimeType: mime });
  const chunks = [];

  rec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
  rec.onstop = async () => {
    const raw = new Blob(chunks, { type: mime });
    saveBtn.textContent = '⏳ جاري الإصلاح...';
    try {
      const fixed = await fixMp4(raw);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(fixed);
      a.download = 'sabboura.mp4';
      a.click();
    } catch (err) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(raw);
      a.download = 'sabboura.mp4';
      a.click();
    }
    saveBtn.textContent = '📥 حفظ الفيديو في الهاتف 📱';
  };

  saveBtn.textContent = '⏺️ جاري التسجيل...';
  if (audioPlayer.src) {
    audioPlayer.currentTime = 0;
    await audioPlayer.play().catch(()=>{});
  }
  tl.restart();
  rec.start();
  setTimeout(() => { rec.stop(); audioPlayer.pause(); }, 8000);
});
