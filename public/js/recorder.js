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
}function patchDuration(ab, ms) {
  const dv = new DataView(ab), u8 = new Uint8Array(ab);
  let scale = 1000;
  for (let i = 0; i < u8.length - 12; i++) {
    if (u8[i]===109 && u8[i+1]===118 && u8[i+2]===104 && u8[i+3]===100) {
      const v = u8[i+4];
      scale = dv.getUint32(i + (v === 1 ? 24 : 16)) || 1000;
      break;
    }
  }
  for (let i = 0; i < u8.length - 12; i++) {
    const a=u8[i], b=u8[i+1], c=u8[i+2], d=u8[i+3], v=u8[i+4];
    const isM = a===109&&b===118&&c===104&&d===100;
    const isD = a===109&&b===100&&c===104&&d===100;
    const isT = a===116&&b===107&&c===104&&d===100;
    const isE = a===109&&b===101&&c===104&&d===100;
    if (!isM && !isD && !isT && !isE) continue;
    const sc = isD ? (dv.getUint32(i + (v === 1 ? 24 : 16)) || scale) : scale;
    const dur = Math.round((ms / 1000) * sc);
    if (isE) {
      if (v === 1) { dv.setUint32(i+8,0); dv.setUint32(i+12,dur); }
      else dv.setUint32(i+8, dur);
    } else {
      const off = v === 1 ? (isT ? 32 : 28) : (isT ? 24 : 20);
      if (v === 1) { dv.setUint32(i+off,0); dv.setUint32(i+off+4,dur); }
      else dv.setUint32(i+off, dur);
    }
  }
  return ab;
    }if (saveBtn) {
  saveBtn.addEventListener('click', async () => {
    if (saveBtn.disabled) return;
    saveBtn.disabled = true;
    setBtn('⏺️ جاري التسجيل...');
    try {
      await setupAudio();

      // تشغيل الرسم قبل بدء التسجيل
      if (typeof tl !== 'undefined' && tl) tl.restart();
      if (typeof render === 'function') render();

      const stream = canvasEl.captureStream(30);
      if (audioDest) audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));

      const hasAudio = stream.getAudioTracks().length > 0;
      let mime = 'video/mp4';
      if (hasAudio && MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')) {
        mime = 'video/mp4;codecs=avc1.42E01E,mp4a.40.2';
      } else if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E')) {
        mime = 'video/mp4;codecs=avc1.42E01E';
      } else if (!MediaRecorder.isTypeSupported('video/mp4')) {
        mime = 'video/webm';
      }

      const isMp4 = mime.includes('mp4');
      const rec = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };      const dur = Math.min((player.duration || FREE_MAX_SEC), FREE_MAX_SEC);

      rec.onstop = async () => {
        const rawBuf = await new Blob(chunks, { type: mime }).arrayBuffer();
        const fixedBuf = isMp4 ? patchDuration(rawBuf, dur * 1000) : rawBuf;
        const blob = new Blob([fixedBuf], { type: mime });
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
      rec.start();
      setTimeout(() => { rec.stop(); player.pause(); }, dur * 1000);

    } catch (err) {
      alert('خطأ: ' + err.message);
      setBtn('📥 حفظ الفيديو في الهاتف 📱');
      saveBtn.disabled = false;
    }
  });
}
