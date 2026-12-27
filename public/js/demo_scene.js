(function (g) {
  'use strict';
  function build() {
    return {
      id: 'demo1', type: 'composite',
      elements: [
        { type: 'text', data: { text: 'سبحان الله وبحمده' }, startPct: 0.02, endPct: 0.40,
          box: { x: 160, y: 90, w: 960, h: 170 } },
        { type: 'svg', data: { shape: 'circle', color: '#1d4ed8' }, startPct: 0.46, endPct: 0.74,
          box: { x: 720, y: 270, w: 420, h: 420 } },
        { type: 'svg', data: { shape: 'arrow', color: '#dc2626' }, startPct: 0.80, endPct: 0.97,
          box: { x: 460, y: 330, w: 360, h: 300 } }
      ]
    };
  }
  function load() {
    g.activeDemoScene = build();
    if (!Array.isArray(g.boardLines)) g.boardLines = [];
    if (g.tl && g.tl.restart) g.tl.restart();
  }
  function clear() { g.activeDemoScene = null; }
  g.SabbouraDemo = { build: build, load: load, clear: clear };
})(window);
