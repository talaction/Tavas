const GameEngine = (() => {
  let puzzle = null;
  let dotPositions = [];   // [{n, x, y, px, py}] with pixel coords
  let dotElements = [];
  let connectedCount = 0;
  let nextExpected = 1;
  let isComplete = false;
  let hintTimer = null;
  let hintLevel = 0;       // 0=none, 1=glow, 2=guide line
  let pointerActive = false;
  let lastPointerX = 0, lastPointerY = 0;

  const dotsContainer = () => document.getElementById('dots-container');
  const gameArea = () => document.getElementById('game-area');

  function start(puzzleData) {
    puzzle = puzzleData;
    connectedCount = 0;
    nextExpected = 1;
    isComplete = false;
    hintLevel = 0;
    pointerActive = false;

    // Set theme colors
    document.getElementById('game-title').textContent = puzzle.name;
    document.body.style.background = puzzle.backgroundColor;

    CanvasRenderer.clear();
    CanvasRenderer.setLineColor(puzzle.lineColor);

    // Calculate positions
    const { width, height } = CanvasRenderer.getSize();
    const padding = width * 0.08;
    const usable = width - 2 * padding;

    dotPositions = puzzle.dots.map(d => ({
      n: d.n,
      x: d.x,
      y: d.y,
      px: padding + (d.x / 100) * usable,
      py: padding + (d.y / 100) * usable,
    }));

    createDots();
    setupPointerTracking();
    CanvasRenderer.start();
    resetHintTimer();

    // Update progress
    updateProgress();
  }

  function createDots() {
    const container = dotsContainer();
    container.innerHTML = '';
    dotElements = [];

    // Size the container to match canvas
    const { width, height } = CanvasRenderer.getSize();
    const area = gameArea();
    const areaRect = area.getBoundingClientRect();
    const offsetX = (areaRect.width - width) / 2;
    const offsetY = (areaRect.height - height) / 2;

    container.style.width = width + 'px';
    container.style.height = height + 'px';
    container.style.left = offsetX + 'px';
    container.style.top = offsetY + 'px';

    dotPositions.forEach((d, i) => {
      const el = document.createElement('div');
      el.className = 'dot';
      el.dataset.num = d.n;
      el.style.left = d.px + 'px';
      el.style.top = d.py + 'px';
      el.style.backgroundColor = puzzle.dotColor;
      el.textContent = d.n;

      // Mark first dot as next
      if (d.n === 1) {
        el.classList.add('next');
      }

      // Tap handler
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        AudioManager.ensureContext();
        handleDotTap(d.n);
      });

      container.appendChild(el);
      dotElements.push(el);

      // Staggered pop-in
      Animations.popInDot(el, i * 40);
    });
  }

  function handleDotTap(num) {
    if (isComplete) return;

    if (num === nextExpected) {
      // Correct!
      const dot = dotPositions.find(d => d.n === num);
      const dotEl = dotElements.find(el => parseInt(el.dataset.num) === num);

      // Play sound
      AudioManager.pop(connectedCount, puzzle.dots.length);

      // Draw line from previous dot
      if (connectedCount > 0) {
        const prevDot = dotPositions.find(d => d.n === num - 1);
        CanvasRenderer.addLine(prevDot.px, prevDot.py, dot.px, dot.py);
      }

      // Sparkle!
      CanvasRenderer.emitSparkles(dot.px, dot.py);

      // Mark as connected
      dotEl.classList.remove('next');
      dotEl.classList.add('connected');

      connectedCount++;
      nextExpected++;

      // Highlight next dot
      if (nextExpected <= puzzle.dots.length) {
        const nextEl = dotElements.find(el => parseInt(el.dataset.num) === nextExpected);
        if (nextEl) {
          nextEl.classList.add('next');
          Animations.resetHint(nextEl);
        }
      }

      updateProgress();
      resetHintTimer();

      // Check completion
      if (connectedCount === puzzle.dots.length) {
        complete();
      }
    } else {
      // Wrong dot
      const dotEl = dotElements.find(el => parseInt(el.dataset.num) === num);
      if (dotEl && !dotEl.classList.contains('connected')) {
        AudioManager.wrong();
        Animations.shakeDot(dotEl);

        // Flash the correct next dot
        const nextEl = dotElements.find(el => parseInt(el.dataset.num) === nextExpected);
        if (nextEl) {
          Animations.intensifyHint(nextEl);
          setTimeout(() => Animations.resetHint(nextEl), 800);
        }
      }
    }
  }

  function complete() {
    isComplete = true;
    clearHintTimer();
    CanvasRenderer.clearRubberBand();

    // Close path if needed
    if (puzzle.closePath && puzzle.dots.length > 2) {
      const first = dotPositions.find(d => d.n === 1);
      const last = dotPositions.find(d => d.n === puzzle.dots.length);
      CanvasRenderer.addLine(last.px, last.py, first.px, first.py);
    }

    // Fill shape
    setTimeout(() => {
      if (puzzle.fillColor) {
        CanvasRenderer.fillShape(dotPositions, puzzle.fillColor);
      }
    }, 300);

    // Celebration
    setTimeout(() => {
      CanvasRenderer.launchConfetti();
      AudioManager.celebrate();
      Animations.showCelebration(puzzle.emoji);
      PuzzleManager.markCompleted(puzzle.id);
    }, 600);

    // Exit animation - character walks/flies/swims off screen
    setTimeout(() => {
      Animations.showExitAnimation(puzzle.emoji, puzzle.id);
    }, 1800);
  }

  function setupPointerTracking() {
    const area = gameArea();

    // Remove old listeners (re-add fresh)
    area.onpointermove = null;
    area.onpointerdown = null;
    area.onpointerup = null;

    area.addEventListener('pointermove', (e) => {
      if (isComplete || connectedCount === 0) return;
      const rect = dotsContainer().getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const prevDot = dotPositions.find(d => d.n === nextExpected - 1);
      if (prevDot) {
        CanvasRenderer.setRubberBand(prevDot.px, prevDot.py, x, y);
      }
    });

    area.addEventListener('pointerleave', () => {
      CanvasRenderer.clearRubberBand();
    });
  }

  function updateProgress() {
    const fill = document.getElementById('progress-fill');
    const text = document.getElementById('progress-text');
    const pct = (connectedCount / puzzle.dots.length) * 100;
    fill.style.width = pct + '%';
    text.textContent = connectedCount + ' / ' + puzzle.dots.length;
  }

  function resetHintTimer() {
    clearHintTimer();
    hintLevel = 0;
    hintTimer = setTimeout(() => {
      if (isComplete) return;
      hintLevel = 1;
      const nextEl = dotElements.find(el => parseInt(el.dataset.num) === nextExpected);
      if (nextEl) Animations.intensifyHint(nextEl);

      // Level 2 after 10s more
      hintTimer = setTimeout(() => {
        if (isComplete) return;
        hintLevel = 2;
        showGuideLine();
      }, 5000);
    }, 5000);
  }

  function clearHintTimer() {
    if (hintTimer) {
      clearTimeout(hintTimer);
      hintTimer = null;
    }
  }

  function showGuideLine() {
    if (connectedCount === 0) return;
    // Briefly flash a guide line on canvas
    const prevDot = dotPositions.find(d => d.n === nextExpected - 1);
    const nextDot = dotPositions.find(d => d.n === nextExpected);
    if (prevDot && nextDot) {
      CanvasRenderer.setRubberBand(prevDot.px, prevDot.py, nextDot.px, nextDot.py);
      setTimeout(() => {
        if (!isComplete) CanvasRenderer.clearRubberBand();
      }, 1500);
    }
  }

  function cleanup() {
    clearHintTimer();
    CanvasRenderer.stop();
    CanvasRenderer.clear();
    const container = dotsContainer();
    if (container) container.innerHTML = '';
    dotElements = [];
    dotPositions = [];
    isComplete = false;
  }

  function getCurrentPuzzle() {
    return puzzle;
  }

  return { start, cleanup, getCurrentPuzzle };
})();
