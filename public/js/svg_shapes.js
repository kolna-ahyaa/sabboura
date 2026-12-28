(function (g) {
  'use strict';
  const SHAPES = {
    circle:   { label: 'دائرة',    d: 'M 0 -45 A 45 45 0 1 1 0 45 A 45 45 0 1 1 0 -45' },
    triangle: { label: 'مثلث',     d: 'M 0 -50 L 55 42 L -55 42 Z' },
    arrow:    { label: 'سهم',      d: 'M -65 0 L 65 0 M 22 -26 L 65 0 M 22 26 L 65 0' },
    check:    { label: 'علامة صح', d: 'M -45 5 L -12 36 L 55 -36' },
    box:      { label: 'مستطيل',   d: 'M -55 -35 L 55 -35 L 55 35 L -55 35 Z' },
    wave:     { label: 'موجة',     d: 'M -65 0 Q -32 -38 0 0 T 65 0' }
  };
  function get(name) { return SHAPES[name] || null; }
  function list() { return Object.keys(SHAPES).map(function (k) { return { id: k, label: SHAPES[k].label }; }); }
  g.SabbouraShapes = { SHAPES: SHAPES, get: get, list: list };
})(window);
