const PuzzleManager = (() => {
  const STORAGE_KEY = 'zoe-dots-progress';

  let allPuzzles = [];
  let progress = null;

  function init() {
    allPuzzles = [
      ...PUZZLES_ANIMALS,
      ...PUZZLES_NATURE,
      ...PUZZLES_OBJECTS,
      ...PUZZLES_CARTOONS,
    ];
    loadProgress();
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        progress = JSON.parse(raw);
      }
    } catch (e) { /* ignore */ }
    if (!progress) {
      progress = {
        completedPuzzles: [],
        totalCompleted: 0,
        soundEnabled: true,
      };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) { /* ignore */ }
  }

  function markCompleted(puzzleId) {
    if (!progress.completedPuzzles.includes(puzzleId)) {
      progress.completedPuzzles.push(puzzleId);
      progress.totalCompleted++;
      saveProgress();
    }
  }

  function isCompleted(puzzleId) {
    return progress.completedPuzzles.includes(puzzleId);
  }

  function getPuzzlesByCategory(category) {
    return allPuzzles.filter(p => p.category === category);
  }

  function getCategoryStats(category) {
    const puzzles = getPuzzlesByCategory(category);
    const completed = puzzles.filter(p => isCompleted(p.id)).length;
    return { total: puzzles.length, completed };
  }

  function getRandomPuzzle() {
    // Prefer uncompleted puzzles
    const uncompleted = allPuzzles.filter(p => !isCompleted(p.id));
    const pool = uncompleted.length > 0 ? uncompleted : allPuzzles;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getNextPuzzle(currentPuzzle) {
    const category = currentPuzzle.category;
    const puzzles = getPuzzlesByCategory(category);
    const idx = puzzles.findIndex(p => p.id === currentPuzzle.id);

    // Try next in same category
    if (idx < puzzles.length - 1) {
      return puzzles[idx + 1];
    }
    // Wrap around or pick random uncompleted
    const uncompleted = puzzles.filter(p => !isCompleted(p.id));
    if (uncompleted.length > 0) {
      return uncompleted[Math.floor(Math.random() * uncompleted.length)];
    }
    // All done in category — try a transformed variant
    return transformPuzzle(puzzles[Math.floor(Math.random() * puzzles.length)]);
  }

  // Create a variant of a puzzle by mirroring horizontally
  function transformPuzzle(puzzle) {
    const variant = JSON.parse(JSON.stringify(puzzle));
    variant.id = puzzle.id + '-mirror-' + Date.now();
    variant.dots = variant.dots.map(d => ({
      n: d.n,
      x: 100 - d.x,
      y: d.y,
    }));
    // Shift colors slightly
    const hueShift = Math.floor(Math.random() * 40) - 20;
    variant.lineColor = shiftHue(variant.lineColor, hueShift);
    variant.dotColor = shiftHue(variant.dotColor, hueShift);
    return variant;
  }

  function shiftHue(hex, amount) {
    // Simple hue shift for variety — just return a palette color if parsing fails
    const palette = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96E6A1', '#F7DC6F',
                     '#FF8C94', '#DDA0DD', '#6C5CE7', '#E17055', '#00CEC9'];
    return palette[Math.abs(amount) % palette.length];
  }

  function getAllPuzzles() {
    return allPuzzles;
  }

  return {
    init, markCompleted, isCompleted,
    getPuzzlesByCategory, getCategoryStats,
    getRandomPuzzle, getNextPuzzle, getAllPuzzles,
  };
})();
