(function (g) {
  'use strict';
  const SHAPES = {
    // عام (موجودة)
    circle:   { label: 'دائرة',    domain: 'general', tags: ['دائرة','شكل'], color: '#1f2937',
                d: 'M 0 -45 A 45 45 0 1 1 0 45 A 45 45 0 1 1 0 -45' },
    triangle: { label: 'مثلث',     domain: 'general', tags: ['مثلث','شكل'], color: '#1f2937',
                d: 'M 0 -50 L 55 42 L -55 42 Z' },
    arrow:    { label: 'سهم',      domain: 'general', tags: ['سهم','اتجاه'], color: '#1f2937',
                d: 'M -65 0 L 65 0 M 22 -26 L 65 0 M 22 26 L 65 0' },
    check:    { label: 'علامة صح', domain: 'general', tags: ['صحيح','علامة'], color: '#1f2937',
                d: 'M -45 5 L -12 36 L 55 -36' },
    box:      { label: 'مستطيل',   domain: 'general', tags: ['مربع','شكل'], color: '#1f2937',
                d: 'M -55 -35 L 55 -35 L 55 35 L -55 35 Z' },
    wave:     { label: 'موجة',     domain: 'general', tags: ['موجة'], color: '#1f2937',
                d: 'M -65 0 Q -32 -38 0 0 T 65 0' },

    // علوم
    seed:     { label: 'بذرة',     domain: 'science', tags: ['بذرة','نبات','زراعة','seed'], color: '#92400e',
                d: 'M 0 -45 Q 38 0 0 45 Q -38 0 0 -45 Z' },
    plant:    { label: 'نبات',     domain: 'science', tags: ['نبات','ورقة','نمو','plant'], color: '#15803d',
                d: 'M 0 65 L 0 -35 M 0 -10 Q -35 -30 -35 -55 Q -10 -40 0 -10 M 0 -10 Q 35 -30 35 -55 Q 10 -40 0 -10' },
    cell:     { label: 'خلية',     domain: 'science', tags: ['خلية','نواة','أحياء','cell'], color: '#0e7490',
                d: 'M 0 -50 A 50 50 0 1 1 0 50 A 50 50 0 1 1 0 -50 Z M 0 -15 A 15 15 0 1 1 0 15 A 15 15 0 1 1 0 -15 Z' },
    dna:      { label: 'DNA',      domain: 'science', tags: ['dna','وراثة','جينات','genetics'], color: '#7c3aed',
                d: 'M -25 -55 Q 25 -35 -25 -15 Q 25 5 -25 25 Q 25 45 -25 65 M 25 -55 Q -25 -35 25 -15 Q -25 5 25 25 Q -25 45 25 65' }
  };
  function get(name) { return SHAPES[name] || null; }
  function list() {
    return Object.keys(SHAPES).map(function (k) {
      return { id: k, label: SHAPES[k].label, domain: SHAPES[k].domain };
    });
  }
  function listByDomain(domain) {
    return Object.keys(SHAPES).filter(function (k) {
      return !domain || SHAPES[k].domain === domain;
    }).map(function (k) {
      return { id: k, label: SHAPES[k].label, domain: SHAPES[k].domain };
    });
  }
  g.SabbouraShapes = { SHAPES: SHAPES, get: get, list: list, listByDomain: listByDomain };
})(window);
