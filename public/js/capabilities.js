(function (g) {
  'use strict';
  const nav = g.navigator || {};
  const isSafari = /^((?!chrome|android).)*safari/i.test(nav.userAgent || '');
  const isAndroid = /android/i.test(nav.userAgent || '');

  function pickMime() {
    const list = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm'
    ];
    for (let i = 0; i < list.length; i++) {
      if (g.MediaRecorder && MediaRecorder.isTypeSupported(list[i])) return list[i];
    }
    return '';
  }

  function measureFrameSpeed() {
    try {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 180;
      const x = c.getContext('2d');
      const t0 = performance.now();
      for (let i = 0; i < 12; i++) {
        x.fillStyle = '#fff'; x.fillRect(0, 0, 320, 180);
        x.fillStyle = '#111'; x.font = '20px sans-serif';
        x.fillText('قياس ' + i, 20, 60);
      }
      const dt = performance.now() - t0;
      return dt / 12;
    } catch (e) { return 30; }
  }

  function computeCapabilities() {
    const frameMs = measureFrameSpeed();
    const hasCapture = !!(document.createElement('canvas').captureStream);
    const mime = pickMime();
    let safeMaxSec = 60, safe1080Sec = 15, tier = 'medium';
    if (frameMs < 12 && (nav.hardwareConcurrency || 4) >= 4) {
      tier = 'high'; safeMaxSec = 300; safe1080Sec = 90;
    } else if (frameMs > 35) {
      tier = 'low'; safeMaxSec = 20; safe1080Sec = 0;
    }
    return {
      isSafari, isAndroid, hasCapture, mime, frameMs: +frameMs.toFixed(1),
      safeMaxSec, safe1080Sec, can1080: safe1080Sec > 0, tier
    };
  }

  const caps = computeCapabilities();
  g.SabbouraCap = { get: function () { return caps; }, refresh: function () { return computeCapabilities(); } };
})(window);
