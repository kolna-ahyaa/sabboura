const saveBtn = document.querySelector('.btn-save');
const canvasEl = document.getElementById('whiteboard');
const player = document.getElementById('audioPlayer');
const FREE_MAX_SEC = 8;
let audioCtx, audioDest, audioSrc;

function setBtn(t) { if (saveBtn) saveBtn.textContent = t; }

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
}

if (saveBtn) {
  saveBtn.addEventListener('click', async () => {
    if (saveBtn.disabled) return;
    saveBtn.disabled = true;
    setBtn('⏺️ جاري التسجيل...');
    try {
      await setupAudio();
      const stream = canvasEl.captureStream(30);
      if (audioDest) audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

      const mime = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')
        ? 'video/mp4;codecs=avc1.42E01E,mp4a.40.2'
        : (MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm');

      const isMp4 = mime.includes('mp4');
      const rec = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };

      rec.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const ext = isMp4 ? 'mp4' : 'webm';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sabboura.' + ext;
        a.click();

        setBtn('✅ تم الحفظ في المعرض');
        setTimeout(() => setBtn('📥 حفظ الفيديو في الهاتف 📱'), 2500);
        saveBtn.disabled = false;
      };

      if (player.src) {
        player.currentTime = 0;
        await player.play().catch(()=>{});
      }
      if (typeof tl !== 'undefined') tl.restart();
      rec.start();

      const dur = Math.min((player.duration || FREE_MAX_SEC), FREE_MAX_SEC);
      setTimeout(() => { rec.stop(); player.pause(); }, dur * 1000);

    } catch (err) {
      alert('خطأ: ' + err.message);
      setBtn('📥 حفظ الفيديو في الهاتف 📱');
      saveBtn.disabled = false;
    }
  });
        }
