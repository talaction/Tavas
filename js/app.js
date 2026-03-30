const App = (() => {
  let currentScreen = 'title';
  let currentCategory = null;
  let currentPuzzle = null;

  function init() {
    PuzzleManager.init();
    AudioManager.init();
    CanvasRenderer.init(
      document.getElementById('game-canvas'),
      document.getElementById('confetti-canvas')
    );
    Animations.createFloatingDots();
    updateCategoryCounts();

    // Handle resize
    window.addEventListener('resize', () => {
      if (currentScreen === 'game' && currentPuzzle) {
        CanvasRenderer.resize();
        // Restart current puzzle to re-layout
        GameEngine.start(currentPuzzle);
      }
    });

    showScreen('title');
  }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById('screen-' + name);
    if (screen) screen.classList.add('active');
    currentScreen = name;

    // Reset body background for non-game screens
    if (name !== 'game') {
      document.body.style.background = '';
    }
  }

  function showTitle() {
    GameEngine.cleanup();
    Animations.hideCelebration();
    showScreen('title');
  }

  function showCategories() {
    AudioManager.ensureContext();
    GameEngine.cleanup();
    Animations.hideCelebration();
    updateCategoryCounts();
    showScreen('categories');
  }

  function showPuzzles(category) {
    currentCategory = category;
    const titleMap = {
      animals: 'חַיּוֹת',
      nature: 'טֶבַע',
      objects: 'דְּבָרִים כֵּיפִיִּים',
      cartoons: 'דְּמוּיוֹת מְצוּיָּרוֹת',
    };
    document.getElementById('puzzle-list-title').textContent = titleMap[category] || category;

    const grid = document.getElementById('puzzle-grid');
    grid.innerHTML = '';

    const puzzles = PuzzleManager.getPuzzlesByCategory(category);
    puzzles.forEach(p => {
      const card = document.createElement('button');
      card.className = 'puzzle-card';
      if (PuzzleManager.isCompleted(p.id)) {
        card.classList.add('completed');
      }

      const diffStars = p.difficulty === 'easy' ? '\u{2B50}' :
                         p.difficulty === 'medium' ? '\u{2B50}\u{2B50}' : '\u{2B50}\u{2B50}\u{2B50}';

      card.innerHTML = `
        <span class="puzzle-card-emoji">${p.emoji}</span>
        <span class="puzzle-card-name">${p.name}</span>
        <span class="puzzle-card-difficulty">${diffStars}</span>
        ${PuzzleManager.isCompleted(p.id) ? '<span class="puzzle-card-check">\u{2714}\u{FE0F}</span>' : ''}
      `;

      card.addEventListener('click', () => startPuzzle(p));
      grid.appendChild(card);
    });

    showScreen('puzzles');
  }

  function startPuzzle(puzzle) {
    currentPuzzle = puzzle;
    showScreen('game');

    // Need a small delay so the screen is visible before measuring
    requestAnimationFrame(() => {
      CanvasRenderer.resize();
      requestAnimationFrame(() => {
        GameEngine.start(puzzle);
      });
    });
  }

  function exitGame() {
    GameEngine.cleanup();
    Animations.hideCelebration();
    if (currentCategory) {
      showPuzzles(currentCategory);
    } else {
      showCategories();
    }
  }

  function nextPuzzle() {
    Animations.hideCelebration();
    const next = PuzzleManager.getNextPuzzle(currentPuzzle);
    startPuzzle(next);
  }

  function surpriseMe() {
    AudioManager.ensureContext();
    const puzzle = PuzzleManager.getRandomPuzzle();
    currentCategory = puzzle.category;
    startPuzzle(puzzle);
  }

  function updateCategoryCounts() {
    ['animals', 'nature', 'objects', 'cartoons'].forEach(cat => {
      const el = document.getElementById('count-' + cat);
      if (el) {
        const stats = PuzzleManager.getCategoryStats(cat);
        el.textContent = stats.completed + ' / ' + stats.total + ' הוּשְׁלְמוּ';
      }
    });
  }

  // Auto-init when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    showTitle,
    showCategories,
    showPuzzles,
    exitGame,
    nextPuzzle,
    surpriseMe,
  };
})();
