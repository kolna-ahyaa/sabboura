const textBtn = document.getElementById('textBtn');

textBtn?.addEventListener('click', () => {
  const current = window.boardLines ? window.boardLines.join('\n') : 'أفكار كبيرة\nتبدأ من هنا ...';
  const val = prompt('اكتب النص الذي تريده على السبورة (كل سطر يظهر مستقلاً):', current);
  if (!val || !val.trim()) return;

  window.boardLines = val.split('\n').map(s => s.trim()).filter(Boolean);
  textBtn.querySelector('.text').innerHTML = '📝 ' + window.boardLines[0].slice(0, 12) + '<small>جاهز</small>';
  textBtn.style.background = '#0f9d58';

  if (typeof window.resetBoardText === 'function') {
    window.resetBoardText();
  }
});
