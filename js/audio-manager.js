const AudioManager = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume) {
    if (!enabled) return;
    try {
      const c = ensureContext();
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, c.currentTime);
      gain.gain.setValueAtTime(volume || 0.3, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(c.currentTime);
      osc.stop(c.currentTime + duration);
    } catch (e) { /* silent fail */ }
  }

  // A cheerful ascending "pop" — pitch rises with dotIndex
  function pop(dotIndex, totalDots) {
    const baseFreq = 440;
    const maxFreq = 880;
    const ratio = dotIndex / Math.max(totalDots, 1);
    const freq = baseFreq + (maxFreq - baseFreq) * ratio;
    playTone(freq, 0.15, 'sine', 0.25);
    // Add a harmonic for sparkle
    setTimeout(() => playTone(freq * 1.5, 0.1, 'sine', 0.1), 30);
  }

  function wrong() {
    if (!enabled) return;
    playTone(220, 0.2, 'triangle', 0.15);
    setTimeout(() => playTone(180, 0.2, 'triangle', 0.12), 100);
  }

  function celebrate() {
    if (!enabled) return;
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => {
        playTone(freq, 0.3, 'sine', 0.2);
        playTone(freq * 0.5, 0.3, 'triangle', 0.1);
      }, i * 150);
    });
    // Final shimmer
    setTimeout(() => {
      playTone(1047, 0.6, 'sine', 0.25);
      playTone(1319, 0.6, 'sine', 0.15);
      playTone(1568, 0.6, 'sine', 0.1);
    }, 650);
  }

  function toggle() {
    enabled = !enabled;
    const btn = document.getElementById('btn-sound');
    if (btn) {
      btn.textContent = enabled ? '\u{1F50A}' : '\u{1F507}';
      btn.classList.toggle('muted', !enabled);
    }
    // Initialize context on first enable
    if (enabled) ensureContext();
  }

  function init() {
    // Will be created on first user interaction
    const btn = document.getElementById('btn-sound');
    if (btn) {
      btn.textContent = enabled ? '\u{1F50A}' : '\u{1F507}';
    }
  }

  return { init, pop, wrong, celebrate, toggle, ensureContext };
})();
