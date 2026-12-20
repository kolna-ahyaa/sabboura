(function (global) {
  'use strict';

  const WHATSAPP = 'https://wa.me/211981084919';

  const PLANS = {
    FREE: {
      name: 'FREE', price: 0, days: null, dailyVideos: 3,
      maxSec: 8, maxMinutes: null, watermark: true, maxQuality: 720
    },
    TRIAL: {
      name: 'TRIAL', price: 3000, days: 3, dailyVideos: Infinity,
      maxSec: 1800, maxMinutes: 30, watermark: false, maxQuality: 720
    },
    MONTHLY: {
      name: 'MONTHLY', price: 29000, days: 30, dailyVideos: Infinity,
      maxSec: 24600, maxMinutes: 410, watermark: false, maxQuality: 720
    },
    YEARLY: {
      name: 'YEARLY', price: 250000, days: 365, dailyVideos: Infinity,
      maxSec: 295200, maxMinutes: 4920, watermark: false, maxQuality: 1080
    }
  };

  let currentKey = 'FREE';

  function getPlan(key) {
    return PLANS[key || currentKey] || PLANS.FREE;
  }

  function setPlan(key) {
    if (PLANS[key]) currentKey = key;
    return getPlan();
  }

  function effectiveMaxSec(planKey, audioDuration, deviceSafeSec) {
    const p = getPlan(planKey);
    const pSec = p.maxSec || Infinity;
    const dSec = (typeof deviceSafeSec === 'number' && deviceSafeSec > 0) ? deviceSafeSec : Infinity;
    const aSec = (typeof audioDuration === 'number' && audioDuration > 0) ? audioDuration : pSec;
    return Math.min(pSec, dSec, aSec);
  }

  global.SabbouraPlan = {
    PLANS, WHATSAPP, getPlan, setPlan, effectiveMaxSec,
    getCurrentKey: function () { return currentKey; }
  };
})(window);
