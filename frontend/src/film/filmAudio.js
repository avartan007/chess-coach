// Zero-dependency Web Audio API procedural SFX + ambient bed
// + synced Kokoro-82M /film-vo.mp3 playback (7 fast segments, atempo=1.1647).

export function createFilmAudio(voUrl = '/film-vo.mp3') {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let voEl = null;
  let unlocked = false;
  let muted = true;
  let lastCueSec = -1;

  // Crisp rhythmic SFX cues locked to exact 7-beat cuts, piece glides & sub-beat hits
  const CUES = [
    // Beat 1: Friction (0.00 - 7.25) — 4 blunder drops
    { t: 0.15, type: 'pluck', freq: 220 },
    { t: 1.05, type: 'click' },
    { t: 2.58, type: 'click' },
    { t: 4.02, type: 'click' },
    { t: 5.42, type: 'click' },
    // Beat 2: Import (7.25 - 16.36) — source tabs + sync + 5 replay moves
    { t: 7.25, type: 'sweep' },
    { t: 7.85, type: 'click' },
    { t: 8.30, type: 'click' },
    { t: 10.65, type: 'click' },
    { t: 11.15, type: 'pluck', freq: 329.63 },
    { t: 12.80, type: 'click' },
    { t: 14.50, type: 'click' },
    // Beat 3: Grades (16.36 - 25.28) — 4 live plies + cliff
    { t: 16.36, type: 'sweep' },
    { t: 16.95, type: 'click' },
    { t: 18.25, type: 'click' },
    { t: 19.98, type: 'subdrop' },
    { t: 20.50, type: 'pluck', freq: 293.66 },
    // Beat 4: Patterns (25.28 - 33.69) — radar + KPIs + tilt
    { t: 25.28, type: 'sweep' },
    { t: 26.40, type: 'pluck', freq: 349.23 },
    { t: 28.40, type: 'click' },
    // Beat 5: Coach (33.69 - 43.27) — loupe + 4 coach persona switches
    { t: 33.69, type: 'sweep' },
    { t: 35.80, type: 'pluck', freq: 392.0 },
    { t: 37.60, type: 'click' },
    { t: 39.40, type: 'click' },
    { t: 41.10, type: 'click' },
    // Beat 6: Drill / Night Plate (43.27 - 51.46) — Queen glide + checkmate
    { t: 43.27, type: 'subdrop' },
    { t: 45.00, type: 'click' },
    { t: 46.16, type: 'chime' },
    // Beat 7: Local Close (51.46 - 60.00)
    { t: 51.46, type: 'sweep' },
    { t: 55.20, type: 'chime' },
  ];

  // Exact speech windows from Kokoro-82M synthesis (scaled by 1 / 1.164676)
  const VO_WINDOWS = [
    [0.13, 7.17],
    [7.29, 16.30],
    [16.42, 25.22],
    [25.34, 33.63],
    [33.75, 43.21],
    [43.33, 51.40],
    [51.52, 58.60],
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
    musicGain.gain.value = 0.20;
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
      master.gain.setTargetAtTime(0.88, ctx.currentTime, 0.04);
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
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    }
  }

  function playCue(cue) {
    if (!ctx || !musicGain || muted) return;
    const now = ctx.currentTime;

    if (cue.type === 'click') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1040, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.038);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.052);
    } else if (cue.type === 'pluck') {
      const root = cue.freq || 220;
      [root, root * 1.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(idx === 0 ? 0.13 : 0.07, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(now);
        osc.stop(now + 0.75);
      });
    } else if (cue.type === 'sweep') {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.22);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc.connect(filter);
      filter.connect(g);
      g.connect(musicGain);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (cue.type === 'subdrop') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.42);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.54);
    } else if (cue.type === 'chime') {
      [523.25, 659.25, 783.99].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        g.gain.setValueAtTime(0.09, now + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.06 + 0.65);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.68);
      });
    }
  }

  function sync(t, isPlaying) {
    if (!unlocked) return;

    // Auto-duck music bed during spoken VO windows
    if (ctx && musicGain) {
      const speaking = VO_WINDOWS.some(([a, b]) => t >= a && t <= b);
      musicGain.gain.setTargetAtTime(speaking ? 0.09 : 0.24, ctx.currentTime, 0.08);
    }

    // Fire procedural cues once as playback crosses them
    if (isPlaying && !muted) {
      for (const cue of CUES) {
        if (lastCueSec < cue.t && t >= cue.t && t - cue.t < 0.30) {
          playCue(cue);
        }
      }
    }
    lastCueSec = t;

    // Keep VO HTMLAudioElement in tight sync
    if (voEl) {
      if (isPlaying && !muted) {
        if (Math.abs(voEl.currentTime - t) > 0.24) {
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
