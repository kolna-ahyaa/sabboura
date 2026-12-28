(function (g) {
  'use strict';
  function build() {
    return {
      id: 'demo1', type: 'composite',
      elements: [
        { type: 'text', data: { text: 'سبحان الله وبحمده' }, startPct: 0.02, endPct: 0.36,
          box: { x: 150, y: 65, w: 980, h: 190 } },
        { type: 'svg', data: { shape: 'circle', color: '#1d4ed8' }, startPct: 0.45, endPct: 0.68,
          box: { x: 710, y: 260, w: 430, h: 430 } },
        { type: 'svg', data: { shape: 'arrow', color: '#dc2626' }, startPct: 0.75, endPct: 0.96,
          box: { x: 470, y: 360, w: 360, h: 260 } }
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
