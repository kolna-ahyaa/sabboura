(function (g) {
  'use strict';
  function build() {
    return {
      id: 'demo1', type: 'composite',
      elements: [
        { type: 'text', data: { text: 'سبحان الله وبحمده' }, startPct: 0.02, endPct: 0.36,
          box: { x: 140, y: 70, w: 1000, h: 190 } },
        { type: 'svg', data: { shape: 'circle', color: '#1d4ed8' }, startPct: 0.42, endPct: 0.68,
          box: { x: 730, y: 270, w: 400, h: 400 } },
        { type: 'svg', data: { shape: 'arrow', color: '#dc2626' }, startPct: 0.74, endPct: 0.97,
          box: { x: 540, y: 350, w: 300, h: 240 } }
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
