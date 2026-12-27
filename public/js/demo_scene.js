(function (g) {
  'use strict';
  function build() {
    return {
      id: 'demo1', type: 'composite',
      elements: [
        { type: 'text', data: { text: 'سبحان الله وبحمده' }, startPct: 0.02, endPct: 0.40,
          box: { x: 150, y: 70, w: 980, h: 190 } },
        { type: 'svg', data: { shape: 'circle', color: '#1d4ed8' }, startPct: 0.46, endPct: 0.72,
          box: { x: 730, y: 270, w: 410, h: 410 } },
        { type: 'svg', data: { shape: 'arrow', color: '#dc2626' }, startPct: 0.78, endPct: 0.96,
          box: { x: 510, y: 350, w: 320, h: 260 } }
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
