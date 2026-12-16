const saveBtn = document.querySelector('.btn-save');
const canvasEl = document.getElementById('whiteboard');
const { FFmpeg } = FFmpegWASM;
const { fetchFile, toBlobURL } = FFmpegUtil;

let audioCtx, audioDest, audioSrc;
let ffmpeg = null;
let ffmpegReady = false;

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
async function loadFFmpeg() {
  if (ffmpegReady) return ffmpeg;
  ffmpeg = new FFmpeg();
  const base = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd/';
  await ffmpeg.load({
    coreURL: await toBlobURL(base + 'ffmpeg-core.js', 'text/javascript'),
    wasmURL: await toBlobURL(base + 'ffmpeg-core.wasm', 'application/wasm')
  });
  ffmpegReady = true;
  return ffmpeg;
}

async function fixToMp4(blob, isMp4) {
  const ff = await loadFFmpeg();
  const input = isMp4 ? 'in.mp4' : 'in.webm';
  await ff.writeFile(input, await fetchFile(blob));

  const args = isMp4
    ? ['-i', input, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'out.mp4']
    : ['-i', input, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'out.mp4'];

  await ff.exec(args);
  const data = await ff.readFile('out.mp4');
  return new Blob([data.buffer], { type: 'video/mp4' });
}
saveBtn.addEventListener('click', async () => {
  if (saveBtn.disabled) return;
  saveBtn.disabled = true;

  try {
    await setupAudio();
    const stream = canvasEl.captureStream(30);
    if (audioDest) audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

    let mime = 'video/webm';
    if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')) {
      mime = 'video/mp4;codecs=avc1.42E01E,mp4a.40.2';
    } else if (MediaRecorder.isTypeSupported('video/mp4')) {
      mime = 'video/mp4';
    }

    const rec = new MediaRecorder(stream, { mimeType: mime });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };

    rec.onstop = async () => {
      try {
        saveBtn.textContent = '⏳ جاري المعالجة...';
        const raw = new Blob(chunks, { type: mime });
        const fixed = await fixToMp4(raw, mime.includes('mp4'));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(fixed);
        a.download = 'sabboura.mp4';
        a.click();
      } catch (err) {
        alert('تعذر معالجة الفيديو: ' + err.message);
      } finally {
        saveBtn.textContent = '📥 حفظ الفيديو في الهاتف 📱';
        saveBtn.disabled = false;
      }
    };
    saveBtn.addEventListener('click', async () => {
  if (saveBtn.disabled) return;
  saveBtn.disabled = true;

  try {
    await setupAudio();
    const stream = canvasEl.captureStream(30);
    if (audioDest) audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

    let mime = 'video/webm';
    if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')) {
      mime = 'video/mp4;codecs=avc1.42E01E,mp4a.40.2';
    } else if (MediaRecorder.isTypeSupported('video/mp4')) {
      mime = 'video/mp4';
    }

    const rec = new MediaRecorder(stream, { mimeType: mime });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };

    rec.onstop = async () => {
      try {
        saveBtn.textContent = '⏳ جاري المعالجة...';
        const raw = new Blob(chunks, { type: mime });
        const fixed = await fixToMp4(raw, mime.includes('mp4'));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(fixed);
        a.download = 'sabboura.mp4';
        a.click();
      } catch (err) {
        alert('تعذر معالجة الفيديو: ' + err.message);
      } finally {
        saveBtn.textContent = '📥 حفظ الفيديو في الهاتف 📱';
        saveBtn.disabled = false;
      }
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

  } catch (err) {
    alert('خطأ في التسجيل: ' + err.message);
    saveBtn.textContent = '📥 حفظ الفيديو في الهاتف 📱';
    saveBtn.disabled = false;
  }
});
