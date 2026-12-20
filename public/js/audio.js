(function (global) {
  'use strict';
  let audioEl = null, audioUrl = null, audioCtx = null, audioSrc = null, audioDest = null, durationSec = 0;

  function ensureGraph() {
    if (!audioEl) return null;
    if (!audioCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      audioCtx = new Ctx();
      audioSrc = audioCtx.createMediaElementSource(audioEl);
      audioDest = audioCtx.createMediaStreamDestination();
      audioSrc.connect(audioCtx.destination);
      audioSrc.connect(audioDest);
    }
    return { audioCtx, audioSrc, audioDest };
  }

  async function resumeCtx() {
    const g = ensureGraph();
    if (g && g.audioCtx.state === 'suspended') {
      try { await g.audioCtx.resume(); } catch (e) {}
    }
    return g;
  }

  function loadFile(file) {
    if (!file) return Promise.reject(new Error('لا يوجد ملف'));
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = URL.createObjectURL(file);
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = 'auto'; }
    audioEl.src = audioUrl;
    return new Promise(function (resolve, reject) {
      audioEl.onloadedmetadata = function () {
        durationSec = isFinite(audioEl.duration) ? audioEl.duration : 0;
        resolve(durationSec);
      };
      audioEl.onerror = function () { reject(new Error('تعذر قراءة الصوت')); };
    });
  }

  global.SabbouraAudio = {
    loadFile, ensureGraph, resumeCtx,
    getAudioEl: function () { return audioEl; },
    getDuration: function () { return durationSec; },
    getDestStream: function () { const g = ensureGraph(); return g ? g.audioDest.stream : null; }
  };
})(window);
