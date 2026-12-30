(function (g) {
  'use strict';
  var SCHEMA_VERSION = 1;
  var ELEMENT_TYPES = ['text', 'svg', 'image', 'diagram', 'highlight'];
  var ENTRANCES = ['draw', 'reveal', 'fade', 'slide'];
  var DIRECTIONS = ['rtl', 'ltr'];
  var INTENTS = ['explain', 'compare', 'sequence', 'emphasize', 'list', 'quote', 'general'];

  function genId(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }
  function defaultBox() { return { x: 105, y: 75, w: 1070, h: 500 }; }
  function defaultConcept() { return { title: '', intent: 'general', concepts: [], confidence: 0 }; }
  function defaultSourceRefs() { return { textSpan: null, imageIds: [], audioRange: null }; }
  function defaultLayout() { return { box: defaultBox(), direction: 'rtl' }; }

  function makeEl(type, opts) {
    opts = opts || {};
    return {
      id: opts.id || genId('el'),
      type: type,
      data: opts.data || {},
      startPct: opts.startPct != null ? opts.startPct : 0,
      endPct: opts.endPct != null ? opts.endPct : 1,
      box: opts.box || defaultBox(),
      entrance: opts.entrance || (type === 'image' ? 'fade' : 'draw'),
      semantic: opts.semantic || null,
      zIndex: opts.zIndex || 0
    };
  }
  function createTextElement(o) {
    o = o || {};
    return makeEl('text', Object.assign({}, o, { data: { text: String(o.text || '') } }));
  }
  function createSvgElement(o) {
    o = o || {};
    return makeEl('svg', Object.assign({}, o, { data: { shape: o.shape || 'circle', color: o.color || '#1f2937', text: o.text || '' } }));
  }
  function createImageElement(o) {
    o = o || {};
    return makeEl('image', Object.assign({}, o, { data: { imageId: o.imageId || null, fit: o.fit || 'contain', missing: false } }));
  }

  function createScene(o) {
    o = o || {};
    return {
      id: o.id || genId('sc'),
      schemaVersion: SCHEMA_VERSION,
      type: 'composite',
      order: o.order != null ? o.order : 0,
      concept: o.concept || defaultConcept(),
      narrationText: o.narrationText || '',
      sourceRefs: o.sourceRefs || defaultSourceRefs(),
      elements: Array.isArray(o.elements) ? o.elements : [],
      layout: o.layout || defaultLayout(),
      locked: !!o.locked,
      userEdits: o.userEdits || null,
      legacySource: o.legacySource || null
    };
  }

  function validateScene(s) {
    var e = [];
    if (!s || typeof s !== 'object') return { ok: false, errors: ['scene must be object'] };
    if (!s.id || typeof s.id !== 'string') e.push('scene.id required');
    if (s.schemaVersion !== SCHEMA_VERSION) e.push('schemaVersion must be ' + SCHEMA_VERSION);
    if (s.type !== 'composite') e.push("type must be 'composite'");
    if (typeof s.order !== 'number' || s.order < 0) e.push('order must be >= 0');
    if (!s.concept || typeof s.concept !== 'object') e.push('concept required');
    else {
      if (INTENTS.indexOf(s.concept.intent) === -1) e.push('concept.intent invalid');
      if (!Array.isArray(s.concept.concepts)) e.push('concept.concepts must be array');
    }
    if (typeof s.narrationText !== 'string') e.push('narrationText must be string');
    if (!s.sourceRefs || typeof s.sourceRefs !== 'object') e.push('sourceRefs required');
    else {
      if (!Array.isArray(s.sourceRefs.imageIds)) e.push('sourceRefs.imageIds must be array');
      var ts = s.sourceRefs.textSpan;
      if (ts != null && (!Array.isArray(ts) || ts.length !== 2 || ts[0] > ts[1])) e.push('sourceRefs.textSpan invalid');
      var ar = s.sourceRefs.audioRange;
      if (ar != null && (typeof ar.fromMs !== 'number' || typeof ar.toMs !== 'number' || ar.fromMs > ar.toMs)) e.push('sourceRefs.audioRange invalid');
    }
    if (!s.layout || typeof s.layout !== 'object') e.push('layout required');
    else {
      if (DIRECTIONS.indexOf(s.layout.direction) === -1) e.push('layout.direction invalid');
      var b = s.layout.box;
      if (!b || typeof b.x !== 'number' || typeof b.y !== 'number' || typeof b.w !== 'number' || typeof b.h !== 'number' || b.w <= 0 || b.h <= 0) e.push('layout.box invalid');
    }
    if (!Array.isArray(s.elements)) { e.push('elements must be array'); return { ok: false, errors: e }; }
    var seen = {};
    for (var i = 0; i < s.elements.length; i++) {
      var el = s.elements[i], p = 'elements[' + i + ']';
      if (!el || typeof el !== 'object') { e.push(p + ' must be object'); continue; }
      if (!el.id || typeof el.id !== 'string') e.push(p + '.id required');
      else if (seen[el.id]) e.push(p + '.id duplicate: ' + el.id);
      else seen[el.id] = true;
      if (ELEMENT_TYPES.indexOf(el.type) === -1) e.push(p + '.type invalid');
      if (typeof el.startPct !== 'number' || el.startPct < 0 || el.startPct > 1) e.push(p + '.startPct 0..1');
      if (typeof el.endPct !== 'number' || el.endPct < 0 || el.endPct > 1) e.push(p + '.endPct 0..1');
      if (typeof el.startPct === 'number' && typeof el.endPct === 'number' && el.endPct <= el.startPct) e.push(p + ' endPct > startPct');
      if (!el.data || typeof el.data !== 'object') e.push(p + '.data required');
      else {
        if (el.type === 'text' && typeof el.data.text !== 'string') e.push(p + '.data.text must be string');
        if (el.type === 'svg' && typeof el.data.shape !== 'string') e.push(p + '.data.shape must be string');
        if (el.type === 'image' && el.data.imageId !== null && typeof el.data.imageId !== 'string') e.push(p + '.data.imageId string|null');
      }
      if (el.entrance && ENTRANCES.indexOf(el.entrance) === -1) e.push(p + '.entrance invalid');
    }
    return { ok: e.length === 0, errors: e };
  }

  function validateScenes(list) {
    if (!Array.isArray(list)) return { ok: false, errors: ['scenes must be array'] };
    var e = [], seen = {};
    for (var i = 0; i < list.length; i++) {
      var r = validateScene(list[i]);
      if (!r.ok) e.push('scenes[' + i + ']: ' + r.errors.join('; '));
      if (list[i] && list[i].id) {
        if (seen[list[i].id]) e.push('duplicate scene id: ' + list[i].id);
        seen[list[i].id] = true;
      }
    }
    return { ok: e.length === 0, errors: e };
  }

  g.SabbouraPipeline = g.SabbouraPipeline || {};
  g.SabbouraPipeline.SCENE_MODEL = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    ELEMENT_TYPES: ELEMENT_TYPES,
    ENTRANCES: ENTRANCES,
    DIRECTIONS: DIRECTIONS,
    INTENTS: INTENTS,
    createScene: createScene,
    createTextElement: createTextElement,
    createSvgElement: createSvgElement,
    createImageElement: createImageElement,
    validateScene: validateScene,
    validateScenes: validateScenes,
    defaults: { box: defaultBox, concept: defaultConcept, sourceRefs: defaultSourceRefs, layout: defaultLayout },
    genId: genId
  };
})(window);
