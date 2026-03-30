const CanvasRenderer = (() => {
  let canvas, ctx, confettiCanvas, confettiCtx;
  let width = 0, height = 0;
  let dpr = 1;
  let lines = [];          // Permanent lines: [{x1,y1,x2,y2}]
  let rubberBand = null;   // {x1,y1,x2,y2} or null
  let particles = [];      // Sparkle particles
  let confetti = [];       // Celebration confetti
  let lineColor = '#FF6B35';
  let animFrame = null;
  let running = false;

  function init(canvasEl, confettiCanvasEl) {
    canvas = canvasEl;
    confettiCanvas = confettiCanvasEl;
    resize();
  }

  function resize() {
    if (!canvas) return;
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();
    // Make it square
    const size = Math.min(rect.width, rect.height);
    dpr = window.devicePixelRatio || 1;

    width = size;
    height = size;

    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';

    ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Position canvas centered
    canvas.style.left = ((rect.width - size) / 2) + 'px';
    canvas.style.top = ((rect.height - size) / 2) + 'px';

    if (confettiCanvas) {
      confettiCanvas.width = window.innerWidth * dpr;
      confettiCanvas.height = window.innerHeight * dpr;
      confettiCanvas.style.width = window.innerWidth + 'px';
      confettiCanvas.style.height = window.innerHeight + 'px';
      confettiCtx = confettiCanvas.getContext('2d');
      confettiCtx.scale(dpr, dpr);
    }
  }

  function setLineColor(color) {
    lineColor = color;
  }

  function clear() {
    lines = [];
    rubberBand = null;
    particles = [];
    confetti = [];
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  function addLine(x1, y1, x2, y2) {
    lines.push({ x1, y1, x2, y2 });
  }

  function setRubberBand(x1, y1, x2, y2) {
    rubberBand = { x1, y1, x2, y2 };
  }

  function clearRubberBand() {
    rubberBand = null;
  }

  function emitSparkles(x, y) {
    const colors = ['#FFD700', '#FFF', '#FFEC8B', '#FF69B4', '#87CEEB'];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.5;
      const speed = 2 + Math.random() * 3;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.025 + Math.random() * 0.015,
        size: 3 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  function launchConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96E6A1', '#DDA0DD',
                    '#F7DC6F', '#FF8C94', '#A8E6CF', '#FFD93D', '#6C5CE7'];
    confetti = [];
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < 100; i++) {
      confetti.push({
        x: Math.random() * w,
        y: h + Math.random() * 50,
        vx: (Math.random() - 0.5) * 4,
        vy: -(8 + Math.random() * 8),
        size: 6 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        life: 1,
        decay: 0.003 + Math.random() * 0.004,
        shape: Math.random() > 0.5 ? 'rect' : 'circle',
      });
    }
  }

  function start() {
    if (running) return;
    running = true;
    render();
  }

  function stop() {
    running = false;
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
  }

  function render() {
    if (!running) return;
    drawGame();
    drawConfetti();
    animFrame = requestAnimationFrame(render);
  }

  function drawGame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Draw permanent lines
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const l of lines) {
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();
    }

    // Draw rubber band
    if (rubberBand) {
      ctx.save();
      ctx.strokeStyle = lineColor;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(rubberBand.x1, rubberBand.y1);
      ctx.lineTo(rubberBand.x2, rubberBand.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw & update sparkle particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15; // gravity
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawConfetti() {
    if (!confettiCtx || confetti.length === 0) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCtx.clearRect(0, 0, w, h);

    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.2; // gravity
      c.rotation += c.rotSpeed;
      c.life -= c.decay;

      if (c.life <= 0) {
        confetti.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.min(c.life * 2, 1);
      confettiCtx.translate(c.x, c.y);
      confettiCtx.rotate((c.rotation * Math.PI) / 180);
      confettiCtx.fillStyle = c.color;

      if (c.shape === 'rect') {
        confettiCtx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      } else {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, c.size / 2, 0, Math.PI * 2);
        confettiCtx.fill();
      }
      confettiCtx.restore();
    }

    if (confetti.length === 0) {
      confettiCtx.clearRect(0, 0, w, h);
    }
  }

  // Draw a fill of the completed shape
  function fillShape(dotPositions, fillColor) {
    if (!ctx || dotPositions.length < 3) return;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(dotPositions[0].px, dotPositions[0].py);
    for (let i = 1; i < dotPositions.length; i++) {
      ctx.lineTo(dotPositions[i].px, dotPositions[i].py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function getSize() {
    return { width, height };
  }

  return {
    init, resize, clear, start, stop,
    setLineColor, addLine, setRubberBand, clearRubberBand,
    emitSparkles, launchConfetti, fillShape, getSize,
  };
})();
