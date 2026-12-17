// Zero-dependency Web Audio API procedural SFX + ambient bed
// + synced Kokoro-82M /film-vo.mp3 playback with automatic music ducking.

export function createFilmAudio(voUrl = '/film-vo.mp3') {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let voEl = null;
  let unlocked = false;
  let muted = true;
  let lastCueSec = -1;

  // Scheduled cue timestamps (in seconds) synced to filmScenes.jsx
  const CUES = [
    { t: 0.4, type: 'pluck', freq: 220 },
    { t: 3.2, type: 'click' },
    { t: 6.4, type: 'click' },
    { t: 11.4, type: 'sweep' },
    { t: 15.8, type: 'click' },
    { t: 17.6, type: 'pluck', freq: 330 },
    { t: 22.9, type: 'sweep' },
    { t: 28.4, type: 'pluck', freq: 293.66 },
    { t: 36.4, type: 'subdrop' },
    { t: 41.2, type: 'click' },
    { t: 43.0, type: 'chime' },
    { t: 47.9, type: 'sweep' },
    { t: 54.0, type: 'chime' },
  ];

  // Speech windows for automatic music ducking (~55% attenuation)
  const VO_WINDOWS = [
    [0.5, 10.6],
    [12.1, 22.1],
    [23.7, 35.6],
    [37.2, 47.2],
    [48.7, 57.5],
  ];

  function ensureContext() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.22;
    musicGain.connect(master);

    voEl = new Audio(voUrl);
    voEl.preload = 'auto';
    voEl.crossOrigin = 'anonymous';
    voEl.muted = true;
  }

  function unlock() {
    ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (voEl) {
      voEl.muted = false;
      voEl.play().catch(() => {});
    }
    unlocked = true;
    muted = false;
    if (master && ctx) {
      master.gain.setTargetAtTime(0.85, ctx.currentTime, 0.06);
    }
  }

  function setMuted(nextMuted) {
    muted = nextMuted;
    if (!nextMuted) {
      unlock();
      return;
    }
    if (voEl) voEl.muted = true;
    if (master && ctx) {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    }
  }

  function playCue(cue) {
    if (!ctx || !musicGain || muted) return;
    const now = ctx.currentTime;

    if (cue.type === 'click') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (cue.type === 'pluck') {
      const root = cue.freq || 220;
      [root, root * 1.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.08, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.1);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(now);
        osc.stop(now + 1.15);
      });
    } else if (cue.type === 'sweep') {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.35);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(filter);
      filter.connect(g);
      g.connect(musicGain);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (cue.type === 'subdrop') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.55);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.75);
    } else if (cue.type === 'chime') {
      [523.25, 659.25, 783.99].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);
        g.gain.setValueAtTime(0.09, now + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.08 + 0.85);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.9);
      });
    }
  }

  function sync(t, isPlaying) {
    if (!unlocked) return;

    // Auto-duck music bed during spoken VO windows
    if (ctx && musicGain) {
      const speaking = VO_WINDOWS.some(([a, b]) => t >= a && t <= b);
      musicGain.gain.setTargetAtTime(speaking ? 0.10 : 0.28, ctx.currentTime, 0.12);
    }

    // Fire procedural cues once as playback crosses them
    if (isPlaying && !muted) {
      for (const cue of CUES) {
        if (lastCueSec < cue.t && t >= cue.t && t - cue.t < 0.35) {
          playCue(cue);
        }
      }
    }
    lastCueSec = t;

    // Keep VO HTMLAudioElement in tight sync
    if (voEl) {
      if (isPlaying && !muted) {
        if (Math.abs(voEl.currentTime - t) > 0.28) {
          voEl.currentTime = Math.min(t, Math.max(0, (voEl.duration || 60) - 0.05));
        }
        if (voEl.paused && t < 59.8) {
          voEl.play().catch(() => {});
        }
      } else if (!voEl.paused) {
        voEl.pause();
      }
    }
  }

  function seek(t) {
    lastCueSec = t;
    if (voEl && Number.isFinite(t)) {
      try {
        voEl.currentTime = Math.max(0, Math.min(t, (voEl.duration || 60) - 0.05));
      } catch {
        // ignore before metadata
      }
    }
  }

  function dispose() {
    if (voEl) {
      voEl.pause();
      voEl.src = '';
      voEl = null;
    }
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
  }

  return { unlock, setMuted, sync, seek, dispose };
}
