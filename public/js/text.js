(function (global) {
  'use strict';
  if (!Array.isArray(global.boardLines)) global.boardLines = [];

  function triggerRender() {
    if (typeof global.render === 'function') {
      try { global.render(); } catch (e) {}
    }
  }

  function resetBoardText() {
    global.boardLines.length = 0;
    triggerRender();
  }

  function addLine(text) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    global.boardLines.push(clean);
    triggerRender();
    return true;
  }

  function bindUI() {
    const btn = document.getElementById('addTextBtn');
    const input = document.getElementById('lineInput');
    const resetBtn = document.getElementById('resetBtn');
    if (btn && input) {
      btn.addEventListener('click', function () {
        if (addLine(input.value)) { input.value = ''; input.focus(); }
      });
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); btn.click(); }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () { resetBoardText(); });
    }
  }

  global.resetBoardText = resetBoardText;
  global.SabbouraText = {
    addLine: addLine,
    reset: resetBoardText,
    getLines: function () { return global.boardLines; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindUI);
  } else {
    bindUI();
  }
})(window);
