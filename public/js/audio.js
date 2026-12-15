const audioInput = document.getElementById('audioInput');
const audioBtn = document.getElementById('audioBtn');
const audioPlayer = document.getElementById('audioPlayer');

audioBtn?.addEventListener('click', () => audioInput.click());

audioInput?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (audioPlayer.src) URL.revokeObjectURL(audioPlayer.src);
  audioPlayer.src = URL.createObjectURL(file);
  audioPlayer.load();
  audioBtn.querySelector('.text').innerHTML =
    '🎵 ' + file.name.slice(0, 12) + '<small>جاهز</small>';
  audioBtn.style.background = '#0f9d58';
});
