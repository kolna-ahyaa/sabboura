(function (g) {
  'use strict';
  let rec = null, chunks = [], mime = '', active = false, pollTimer = 0, safetyTimer = 0, recStart = 0;
  function pickMime(hasAudio) {
    const c = hasAudio
      ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
      : ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    for (let i = 0; i < c.length; i++) if (g.MediaRecorder && MediaRecorder.isTypeSupported(c[i])) return c[i];
    return '';
  }
  function download(blob, ext) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'sabboura.' + ext;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }
  function finishStop() {
    clearTimeout(safetyTimer); clearInterval(pollTimer);
    setTimeout(function () { if (rec && rec.state !== 'inactive') rec.stop(); }, 500);
  }
  async function start() {
    if (active) return;
    const cv = document.getElementById('board');
    if (!cv || !g.MediaRecorder) throw new Error('التسجيل غير مدعوم');
    await (g.SabbouraAudio && g.SabbouraAudio.resumeCtx());
    const stream = cv.captureStream(30), dest = g.SabbouraAudio && g.SabbouraAudio.getDestStream();
    const hasAudio = !!(dest && dest.getAudioTracks().length);
    if (hasAudio) dest.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
    mime = pickMime(hasAudio); chunks = [];
    const opts = { videoBitsPerSecond: 2500000 };
    if (mime) opts.mimeType = mime;
    rec = new MediaRecorder(stream, opts);
    rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
    rec.onstop = async function () {
      active = false; clearTimeout(safetyTimer); clearInterval(pollTimer);
      const actualMs = Math.max(1000, performance.now() - recStart);
      const isMp4 = (rec.mimeType || mime).indexOf('mp4') >= 0;
      let blob = new Blob(chunks, { type: rec.mimeType || mime || 'video/mp4' });
      if (isMp4 && g.SabbouraMp4) {
        try { const buf = await blob.arrayBuffer(); g.SabbouraMp4.patchDuration(buf, actualMs); blob = new Blob([buf], { type: 'video/mp4' }); } catch (e) {}
      }
      download(blob, isMp4 ? 'mp4' : 'webm');
      if (g.tl && g.tl.stop) g.tl.stop();
      const st = document.getElementById('status'); if (st) st.textContent = 'تم حفظ الفيديو (30 FPS)';
    };
    active = true; recStart = performance.now();
    rec.start(200);
    if (g.tl && g.tl.restart) g.tl.restart();
    const ad = (g.SabbouraAudio && g.SabbouraAudio.getDuration()) || 0;
    const eff = g.SabbouraPlan.effectiveMaxSec(null, ad, Infinity);
    let stable = 0;
    pollTimer = setInterval(function () {
      const still = g.tl && g.tl.isPlaying ? g.tl.isPlaying() : false;
      if (!still && performance.now() - recStart > 700) {
        stable++; if (stable >= 3) finishStop();
      } else stable = 0;
    }, 150);
    safetyTimer = setTimeout(finishStop, eff * 1000 + 6000);
  }
  function stop() { finishStop(); active = false; }
  g.SabbouraRecorder = { start: start, stop: stop, isActive: function () { return active; } };
})(window);
