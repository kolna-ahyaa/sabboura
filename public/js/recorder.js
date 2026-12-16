const saveBtn = document.querySelector('.btn-save');
const canvasEl = document.getElementById('whiteboard');
const player = document.getElementById('audioPlayer');
let audioCtx, audioDest, audioSrc, ffmpeg = null;

function setBtn(t) {
  if (saveBtn) saveBtn.textContent = t;
}

async function setupAudio() {
  if (!player || !player.src) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') await audioCtx.resume();
  if (!audioSrc) {
    audioSrc = audioCtx.createMediaElementSource(player);
    audioDest = audioCtx.createMediaStreamDestination();
    audioSrc.connect(audioCtx.destination);
    audioSrc.connect(audioDest);
  }
}async function fixVideo(blob, isMp4) {
  if (!window.FFmpegWASM || !window.FFmpegUtil) {
    throw new Error('مكتبة المعالجة لم تُحمّل');
  }
  const { FFmpeg } = window.FFmpegWASM;
  const { fetchFile, toBlobURL } = window.FFmpegUtil;

  if (!ffmpeg) {
    setBtn('⏳ تجهيز المعالج...');
    const core = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd/';
    const umd = 'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd/';
    ffmpeg = new FFmpeg();
    await ffmpeg.load({
      coreURL: await toBlobURL(core + 'ffmpeg-core.js', 'text/javascript'),
      wasmURL: await toBlobURL(core + 'ffmpeg-core.wasm', 'application/wasm'),
      classWorkerURL: await toBlobURL(umd + '814.ffmpeg.js', 'text/javascript')
    });
  }

  const input = isMp4 ? 'in.mp4' : 'in.webm';
  await ffmpeg.writeFile(input, await fetchFile(blob));

  if (isMp4) {
    await ffmpeg.exec(['-i', input, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'out.mp4']);
  } else {
    await ffmpeg.exec(['-i', input, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '30', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'out.mp4']);
  }
  const data = await ffmpeg.readFile('out.mp4');
  return new Blob([data.buffer], { type: 'video/mp4' });
        }if (saveBtn) {
  saveBtn.addEventListener('click', async () => {
    if (saveBtn.disabled) return;
    saveBtn.disabled = true;
    try {
      await setupAudio();
      const stream = canvasEl.captureStream(30);
      if (audioDest) audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

      let mime = 'video/webm';
      if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2'))
        mime = 'video/mp4;codecs=avc1.42E01E,mp4a.40.2';
      else if (MediaRecorder.isTypeSupported('video/mp4'))
        mime = 'video/mp4';

      const rec = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data);   };
      rec.onstop = async () => {
        const raw = new Blob(chunks, { type: mime });
        try {
          setBtn('⏳ جاري المعالجة...');
          const fixed = await fixVideo(raw, mime.includes('mp4'));
          const a = document.createElement('a');
          a.href = URL.createObjectURL(fixed);
          a.download = 'sabboura.mp4';
          a.click();
          setBtn('✅ تم الحفظ');
          setTimeout(() => setBtn('📥 حفظ الفيديو في الهاتف 📱'), 1500);
        } catch (err) {
          alert('تعذر التحويل، سيتم تنزيل الملف الخام: ' + err.message);
          const a = document.createElement('a');
          a.href = URL.createObjectURL(raw);
          a.download = mime.includes('mp4') ? 'sabboura.mp4' : 'sabboura.webm';
          a.click();
          setBtn('📥 حفظ الفيديو في الهاتف 📱');
        } finally {
          saveBtn.disabled = false;
        }
      };

      setBtn('⏺️ جاري التسجيل...');
      if (player.src) {
        player.currentTime = 0;
        await player.play().catch(()=>{});
      }
      if (typeof tl !== 'undefined') tl.restart();
      rec.start();
      setTimeout(() => { rec.stop(); player.pause(); }, 8000);

    } catch (err) {
      alert('خطأ في التسجيل: ' + err.message);
      setBtn('📥 حفظ الفيديو في الهاتف 📱');
      saveBtn.disabled = false;
    }
  });
                         }
    
