(function (g) {
  'use strict';
  var SM = g.SabbouraPipeline.SCENE_MODEL;

  function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(deepClone);
    var out = {};
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) out[k] = deepClone(obj[k]);
    }
    return out;
  }

  function compositeToSceneV2(composite, opts) {
    opts = opts || {};
    if (!composite || typeof composite !== 'object') return null;
    var legacy = composite.legacySource;

    // Restoration path: composite came from scenesV2ToComposite
    if (legacy && legacy.sceneLegacy !== undefined) {
      var restored = (composite.elements || []).map(function (el, i) {
        var meta = (legacy.elementMeta && legacy.elementMeta[i]) ? legacy.elementMeta[i] : {};
        return {
          id: meta.id || SM.genId('el'),
          type: el.type,
          data: deepClone(el.data),
          startPct: el.startPct,
          endPct: el.endPct,
          box: deepClone(el.box),
          entrance: meta.entrance || 'draw',
          semantic: meta.semantic ? deepClone(meta.semantic) : null,
          zIndex: meta.zIndex != null ? meta.zIndex : i
        };
      });
      return SM.createScene({
        id: composite.id,
        order: legacy.order != null ? legacy.order : 0,
        concept: legacy.concept || SM.defaults.concept(),
        narrationText: legacy.narrationText || '',
        sourceRefs: legacy.sourceRefs || SM.defaults.sourceRefs(),
        layout: legacy.layout || SM.defaults.layout(),
        locked: !!legacy.locked,
        userEdits: legacy.userEdits || null,
        elements: restored,
        legacySource: legacy.sceneLegacy || null
      });
    }

    // Fresh conversion from activeDemoScene / boardLine composite
    var elements = (composite.elements || []).map(function (el, i) {
      return {
        id: SM.genId('el'),
        type: el.type || 'text',
        data: deepClone(el.data || {}),
        startPct: typeof el.startPct === 'number' ? el.startPct : 0,
        endPct: typeof el.endPct === 'number' ? el.endPct : 1,
        box: el.box ? deepClone(el.box) : SM.defaults.box(),
        entrance: 'draw',
        semantic: null,
        zIndex: i
      };
    });
    return SM.createScene({
      id: composite.id || SM.genId('sc'),
      order: opts.order != null ? opts.order : 0,
      elements: elements,
      legacySource: { originalComposite: deepClone(composite) }
    });
  }

  function scenesV2ToComposite(sceneV2) {
    if (!sceneV2 || typeof sceneV2 !== 'object') return null;
    var composite = {
      id: sceneV2.id,
      type: 'composite',
      elements: (sceneV2.elements || []).map(function (el) {
        return {
          type: el.type,
          data: deepClone(el.data),
          startPct: el.startPct,
          endPct: el.endPct,
          box: deepClone(el.box)
        };
      })
    };

    // If came from a composite, restore unknown fields
    if (sceneV2.legacySource && sceneV2.legacySource.originalComposite) {
      var orig = sceneV2.legacySource.originalComposite;
      for (var k in orig) {
        if (Object.prototype.hasOwnProperty.call(orig, k) &&
            k !== 'id' && k !== 'type' && k !== 'elements') {
          composite[k] = deepClone(orig[k]);
        }
      }
      return composite;
    }

    // Otherwise attach legacy metadata for reverse conversion
    composite.legacySource = {
      schemaVersion: sceneV2.schemaVersion,
      concept: deepClone(sceneV2.concept),
      narrationText: sceneV2.narrationText,
      sourceRefs: deepClone(sceneV2.sourceRefs),
      layout: deepClone(sceneV2.layout),
      locked: !!sceneV2.locked,
      userEdits: sceneV2.userEdits ? deepClone(sceneV2.userEdits) : null,
      order: sceneV2.order,
      sceneLegacy: sceneV2.legacySource ? deepClone(sceneV2.legacySource) : null,
      elementMeta: (sceneV2.elements || []).map(function (el) {
        return {
          id: el.id,
          entrance: el.entrance,
          semantic: el.semantic ? deepClone(el.semantic) : null,
          zIndex: el.zIndex
        };
      })
    };
    return composite;
  }

  function boardLinesToScenes(boardLines) {
    if (!Array.isArray(boardLines)) return [];
    return boardLines.map(function (item, i) {
      var composite;
      if (typeof item === 'string') {
        composite = {
          id: 'bl_' + i, type: 'composite',
          elements: [{ type: 'text', data: { text: item }, startPct: 0, endPct: 1 }]
        };
      } else if (item && typeof item === 'object') {
        if (item.type === 'composite' && Array.isArray(item.elements)) composite = item;
        else composite = { id: 'bl_' + i, type: 'composite', elements: [item] };
      } else {
        composite = {
          id: 'bl_' + i, type: 'composite',
          elements: [{ type: 'text', data: { text: String(item) }, startPct: 0, endPct: 1 }]
        };
      }
      var scene = compositeToSceneV2(composite, { order: i });
      if (!scene.legacySource) scene.legacySource = {};
      scene.legacySource.originalBoardLine =
        (typeof item === 'string') ? item : deepClone(item);
      return scene;
    });
  }

  function scenesToBoardLines(scenes) {
    if (!Array.isArray(scenes)) return [];
    return scenes.map(function (scene) {
      if (scene.legacySource && scene.legacySource.originalBoardLine !== undefined) {
        return deepClone(scene.legacySource.originalBoardLine);
      }
      var composite = scenesV2ToComposite(scene);
      if (composite.elements.length === 1) {
        var el = composite.elements[0];
        if (el.type === 'text' && el.startPct === 0 && el.endPct === 1 && !el.box)
          return el.data.text;
        if (el.type === 'svg' && el.data && el.data.shape)
          return { type: 'svg', shape: el.data.shape, text: el.data.text || '' };
      }
      return composite;
    });
  }

  function roundTripBoardLines(boardLines) {
    return scenesToBoardLines(boardLinesToScenes(boardLines));
  }
  function roundTripComposite(composite) {
    return scenesV2ToComposite(compositeToSceneV2(composite));
  }

  g.SabbouraPipeline = g.SabbouraPipeline || {};
  g.SabbouraPipeline.LEGACY_ADAPTER = {
    compositeToSceneV2: compositeToSceneV2,
    scenesV2ToComposite: scenesV2ToComposite,
    boardLinesToScenes: boardLinesToScenes,
    scenesToBoardLines: scenesToBoardLines,
    roundTripBoardLines: roundTripBoardLines,
    roundTripComposite: roundTripComposite,
    deepClone: deepClone
  };
})(window);
