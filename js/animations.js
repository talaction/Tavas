const Animations = (() => {

  // Create floating dots for title screen background
  function createFloatingDots() {
    const container = document.querySelector('.floating-dots-bg');
    if (!container) return;
    container.innerHTML = '';
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96E6A1', '#DDA0DD',
                    '#F7DC6F', '#FF8C94', '#A8E6CF', '#FFD93D', '#6C5CE7'];
    for (let i = 0; i < 20; i++) {
      const dot = document.createElement('div');
      dot.className = 'floating-dot';
      const size = 10 + Math.random() * 30;
      dot.style.width = size + 'px';
      dot.style.height = size + 'px';
      dot.style.left = Math.random() * 100 + '%';
      dot.style.top = Math.random() * 100 + '%';
      dot.style.background = colors[Math.floor(Math.random() * colors.length)];
      dot.style.animationDuration = (5 + Math.random() * 10) + 's';
      dot.style.animationDelay = (Math.random() * 5) + 's';
      container.appendChild(dot);
    }
  }

  // Shake a dot element (wrong tap)
  function shakeDot(dotEl) {
    dotEl.classList.remove('wrong');
    // Force reflow to restart animation
    void dotEl.offsetWidth;
    dotEl.classList.add('wrong');
    setTimeout(() => dotEl.classList.remove('wrong'), 400);
  }

  // Pop-in animation for dots appearing
  function popInDot(dotEl, delay) {
    dotEl.style.transform = 'translate(-50%, -50%) scale(0)';
    dotEl.style.opacity = '0';
    setTimeout(() => {
      dotEl.style.opacity = '1';
      dotEl.classList.add('pop-in');
      setTimeout(() => {
        dotEl.classList.remove('pop-in');
        dotEl.style.transform = ''; // Clear inline transform so CSS rules apply
      }, 300);
    }, delay);
  }

  // Show celebration
  function showCelebration(emoji) {
    const overlay = document.getElementById('celebration-overlay');
    const textEl = document.getElementById('celebration-text');
    const emojiEl = document.getElementById('celebration-emoji');

    const phrases = ['מַדְהִים!', 'נִפְלָא!', 'עֲשִׂיתֶם אֶת זֶה!', 'כָּל הַכָּבוֹד!',
                     'פַנְטַסְטִי!', 'סוּפֶּר!', 'מְעוּלֶּה!', 'גְּאוֹנִי!'];
    textEl.textContent = phrases[Math.floor(Math.random() * phrases.length)];
    emojiEl.textContent = emoji || '';

    overlay.classList.remove('hidden');
    // Re-trigger animation
    const content = overlay.querySelector('.celebration-content');
    content.style.animation = 'none';
    void content.offsetWidth;
    content.style.animation = 'bounceIn 0.6s ease-out';
  }

  function hideCelebration() {
    const overlay = document.getElementById('celebration-overlay');
    overlay.classList.add('hidden');
  }

  // Highlight hint: make the next dot glow more
  function intensifyHint(dotEl) {
    dotEl.style.boxShadow = '0 0 0 0 rgba(255,215,0,0.8), 0 0 20px rgba(255,215,0,0.6)';
    dotEl.style.transform = 'translate(-50%, -50%) scale(1.2)';
  }

  function resetHint(dotEl) {
    dotEl.style.boxShadow = '';
    dotEl.style.transform = '';
  }

  // Exit animation - character walks/flies/swims off screen
  const EXIT_FLY_IDS = ['animal-bird', 'animal-butterfly', 'animal-owl', 'object-rocket', 'object-balloon', 'cartoon-dragon'];
  const EXIT_SWIM_IDS = ['animal-fish', 'animal-dolphin', 'animal-whale', 'object-boat'];
  const EXIT_WALK_IDS = ['animal-cat', 'animal-dog', 'animal-bunny', 'animal-turtle', 'animal-elephant',
    'animal-giraffe', 'animal-dino', 'animal-horse', 'animal-snail', 'cartoon-robot',
    'cartoon-unicorn', 'cartoon-mermaid', 'cartoon-alien', 'cartoon-princess'];

  function getExitType(puzzleId) {
    if (EXIT_FLY_IDS.some(id => puzzleId.startsWith(id))) return 'fly';
    if (EXIT_SWIM_IDS.some(id => puzzleId.startsWith(id))) return 'swim';
    if (EXIT_WALK_IDS.some(id => puzzleId.startsWith(id))) return 'walk';
    return 'bounce';
  }

  function showExitAnimation(emoji, puzzleId) {
    const animType = getExitType(puzzleId);
    const el = document.createElement('div');
    el.className = 'exit-character exit-' + animType;
    el.textContent = emoji;
    document.body.appendChild(el);

    const cleanup = () => { if (el.parentNode) el.remove(); };
    el.addEventListener('animationend', cleanup);
    setTimeout(cleanup, 4000);
  }

  return {
    createFloatingDots,
    shakeDot,
    popInDot,
    showCelebration,
    hideCelebration,
    intensifyHint,
    resetHint,
    showExitAnimation,
  };
})();
