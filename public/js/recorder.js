const saveBtn = document.querySelector('.btn-save');
const canvasEl = document.getElementById('whiteboard');
const player = document.getElementById('audioPlayer');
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

      let mime = '';
      const list = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp8,opus',
        'video/webm'
      ];
      for (const m of list) {
        if (MediaRecorder.isTypeSupported(m)) { mime = m; break; }
      }
      if (!mime) throw new Error('المتصفح لا يدعم التسجيل');

      const isMp4 = mime.includes('mp4');
      setBtn(isMp4 ? '⏺️ تسجيل MP4...' : '⏺️ تسجيل WebM...');

      const rec = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };

      rec.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const ext = isMp4 ? 'mp4' : 'webm';
        const file = new File([blob], 'sabboura.' + ext, { type: mime });

        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            if (confirm('مشاركة الفيديو إلى واتساب/المعرض؟')) {
              navigator.share({ files: [file], title: 'Sabboura' }).catch(()=>{});
            }
          }
        } catch(e) {}

        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sabboura.' + ext;
        a.click();

        setBtn('✅ تم (' + (isMp4 ? 'MP4' : 'WebM') + ')');
        setTimeout(() => setBtn('📥 حفظ الفيديو في الهاتف 📱'), 2500);
        saveBtn.disabled = false;
      };

      if (player.src) {
        player.currentTime = 0;
        await player.play().catch(()=>{});
      }
      if (typeof tl !== 'undefined') tl.restart();
      rec.start();
      setTimeout(() => { rec.stop(); player.pause(); }, 8000);

    } catch (err) {
      alert('خطأ: ' + err.message);
      setBtn('📥 حفظ الفيديو في الهاتف 📱');
      saveBtn.disabled = false;
    }
  });
} else {
  console.error('زر الحفظ .btn-save غير موجود');
                           }
