import { create } from 'zustand';

let sharedAudioCtx = null;

function progressKey(username) {
  return `chess_coach_progress_${(username || 'default').toLowerCase()}`;
}

function loadUserProgress(username) {
  try {
    const raw = localStorage.getItem(progressKey(username));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      trainerIdx: typeof parsed.trainerIdx === 'number' ? parsed.trainerIdx : 0,
      trainerScore: parsed.trainerScore && typeof parsed.trainerScore.c === 'number'
        ? parsed.trainerScore
        : { c: 0, t: 0 },
      trainerDone: new Set(Array.isArray(parsed.trainerDone) ? parsed.trainerDone : []),
      trainerRevealedSet: new Set(Array.isArray(parsed.trainerRevealedSet) ? parsed.trainerRevealedSet : []),
      coachMessages: Array.isArray(parsed.coachMessages) ? parsed.coachMessages : [],
    };
  } catch {
    return null;
  }
}

function saveUserProgress(username, patch) {
  if (!username) return;
  try {
    const existing = loadUserProgress(username) || {
      trainerIdx: 0,
      trainerScore: { c: 0, t: 0 },
      trainerDone: new Set(),
      trainerRevealedSet: new Set(),
      coachMessages: [],
    };
    const merged = {
      trainerIdx: patch.trainerIdx ?? existing.trainerIdx,
      trainerScore: patch.trainerScore ?? existing.trainerScore,
      trainerDone: Array.from(patch.trainerDone ?? existing.trainerDone),
      trainerRevealedSet: Array.from(patch.trainerRevealedSet ?? existing.trainerRevealedSet),
      coachMessages: (patch.coachMessages ?? existing.coachMessages).slice(-40),
    };
    localStorage.setItem(progressKey(username), JSON.stringify(merged));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Web Audio Synth Sound Generator for Immersive Audio
 */
export function playSynthSound(type) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioContextClass();
    }
    const ctx = sharedAudioCtx;

    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'blunder') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === 'brilliancy') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch (e) {
    // Ignore audio context blockages
  }
}

/**
 * Central Zustand store for Chess Coach application state.
 */
const useChessStore = create((set, get) => ({
  // ── View routing ──────────────────────────────────────────
  currentView: 'landing', // 'landing' | 'loading' | 'analysis' | 'patterns' | 'coach' | 'trainer' | 'film'
  setCurrentView: (view) => {
    playSynthSound('click');
    set({ currentView: view });
  },

  // ── Persistent error, profile & live progress state ───────
  analysisError: '',
  lastUsername: '',
  playerProfile: null,
  loadingProgress: null,
  setAnalysisError: (msg) => set({ analysisError: msg }),
  setLastUsername: (name) => set({ lastUsername: name }),
  setPlayerProfile: (profile) => set({ playerProfile: profile }),
  setLoadingProgress: (progress) => set({ loadingProgress: progress }),

  // ── AI Coach Persona & Persistent Chat ────────────────────
  coachPersona: 'grandmaster', // 'grandmaster' | 'demon' | 'teacher' | 'brutal'
  coachMessages: [],
  setCoachPersona: (persona) => {
    playSynthSound('click');
    set({ coachPersona: persona });
  },
  setCoachMessages: (messagesOrUpdater) => {
    const { coachMessages, username } = get();
    const next = typeof messagesOrUpdater === 'function'
      ? messagesOrUpdater(coachMessages)
      : messagesOrUpdater;
    set({ coachMessages: next });
    saveUserProgress(username, { coachMessages: next });
  },
  clearCoachMessages: () => {
    const { username } = get();
    set({ coachMessages: [] });
    saveUserProgress(username, { coachMessages: [] });
  },

  // ── Game data (loaded from /analyze or /analyze/stream) ───
  username: '',
  games: [],
  positions: [],
  apiData: null,
  psychProfile: null,
  totalMissedBrilliancies: 0,
  insights: [],
  pieceBlunders: {},
  mistakesByPhase: {},
  castlingDelayPercent: null,

  setAnalysisData: ({
    games,
    positions,
    apiData,
    username,
    psychProfile,
    totalMissedBrilliancies,
    insights = [],
    pieceBlunders = {},
    mistakesByPhase = {},
    castlingDelayPercent = null,
    playerProfile = null,
  }) => {
    const saved = loadUserProgress(username);
    const maxIdx = Math.max(0, (positions?.length || 1) - 1);
    const restoredIdx = saved ? Math.min(saved.trainerIdx, maxIdx) : 0;

    set({
      games,
      positions,
      apiData,
      username,
      psychProfile,
      totalMissedBrilliancies,
      insights,
      pieceBlunders,
      mistakesByPhase,
      castlingDelayPercent,
      playerProfile: playerProfile ?? get().playerProfile,
      loadingProgress: null,
      analysisError: '',
      activeGameIdx: 0,
      activeMoveIdx: -1,
      trainerIdx: restoredIdx,
      trainerSel: null,
      trainerHints: [],
      trainerRevealed: false,
      trainerChosen: null,
      trainerScore: saved?.trainerScore || { c: 0, t: 0 },
      trainerDone: saved?.trainerDone || new Set(),
      trainerRevealedSet: saved?.trainerRevealedSet || new Set(),
      coachMessages: saved?.coachMessages || [],
    });
  },

  // ── Analysis board state ──────────────────────────────────
  activeGameIdx: 0,
  activeMoveIdx: -1,
  setActiveGameIdx: (i) => {
    playSynthSound('click');
    set({ activeGameIdx: i, activeMoveIdx: -1 });
  },
  setActiveMoveIdx: (i) => {
    const { games, activeGameIdx } = get();
    const g = games[activeGameIdx];
    if (!g) return;
    const clamped = Math.max(-1, Math.min(g.moves.length - 1, i));

    if (clamped >= 0 && g.moves[clamped]) {
      const cls = g.moves[clamped].cls;
      if (cls === 'blunder' || cls === 'mistake') {
        playSynthSound('blunder');
      } else if (cls === 'brilliant' || g.moves[clamped].imb) {
        playSynthSound('brilliancy');
      } else {
        playSynthSound('click');
      }
    } else {
      playSynthSound('click');
    }

    set({ activeMoveIdx: clamped });
  },
  navMove: (delta) => {
    const { games, activeGameIdx, activeMoveIdx } = get();
    const g = games[activeGameIdx];
    if (!g) return;
    const next = Math.max(-1, Math.min(g.moves.length - 1, activeMoveIdx + delta));

    if (next !== activeMoveIdx) {
      if (next >= 0 && g.moves[next]) {
        const cls = g.moves[next].cls;
        if (cls === 'blunder' || cls === 'mistake') {
          playSynthSound('blunder');
        } else if (cls === 'brilliant' || g.moves[next].imb) {
          playSynthSound('brilliancy');
        } else {
          playSynthSound('click');
        }
      } else {
        playSynthSound('click');
      }
    }

    set({ activeMoveIdx: next });
  },

  // ── Blunder trainer state (persisted to localStorage) ─────
  trainerIdx: 0,
  trainerSel: null,
  trainerHints: [],
  trainerRevealed: false,
  trainerChosen: null,
  trainerScore: { c: 0, t: 0 },
  trainerDone: new Set(),        // Only truly solved stages (correct move found)
  trainerRevealedSet: new Set(), // Stages where user peeked at best move

  setTrainerIdx: (i) => {
    playSynthSound('click');
    const { username } = get();
    set({
      trainerIdx: i,
      trainerSel: null,
      trainerHints: [],
      trainerRevealed: false,
      trainerChosen: null,
    });
    saveUserProgress(username, { trainerIdx: i });
  },
  setTrainerSel: (sq, hints) => set({ trainerSel: sq, trainerHints: hints }),
  submitTrainerMove: (uci) => {
    const { positions, trainerIdx, trainerScore, trainerDone, username } = get();
    const pos = positions[trainerIdx];
    if (!pos) return;
    const ok = uci === pos.best;

    if (ok) {
      playSynthSound('brilliancy');
    } else {
      playSynthSound('blunder');
    }

    const newDone = new Set(trainerDone);
    if (ok) newDone.add(trainerIdx);
    const nextScore = { c: trainerScore.c + (ok ? 1 : 0), t: trainerScore.t + 1 };

    set({
      trainerChosen: uci,
      trainerRevealed: true,
      trainerSel: null,
      trainerHints: [],
      trainerScore: nextScore,
      trainerDone: newDone,
    });
    saveUserProgress(username, { trainerScore: nextScore, trainerDone: newDone });
  },
  revealTrainer: () => {
    playSynthSound('blunder');
    const { trainerScore, trainerIdx, trainerRevealedSet, username } = get();
    const newRevealed = new Set(trainerRevealedSet);
    newRevealed.add(trainerIdx);
    const nextScore = { ...trainerScore, t: trainerScore.t + 1 };
    set({
      trainerRevealed: true,
      trainerScore: nextScore,
      trainerRevealedSet: newRevealed,
    });
    saveUserProgress(username, { trainerScore: nextScore, trainerRevealedSet: newRevealed });
  },
  resetTrainer: () => set({ trainerSel: null, trainerHints: [], trainerRevealed: false, trainerChosen: null }),
  navTrainer: (delta, maxLen = null) => {
    playSynthSound('click');
    const { positions, trainerIdx, username } = get();
    const limit = maxLen != null ? Math.max(1, maxLen) : Math.max(1, positions.length);
    const next = Math.max(0, Math.min(limit - 1, trainerIdx + delta));
    set({
      trainerIdx: next,
      trainerSel: null,
      trainerHints: [],
      trainerRevealed: false,
      trainerChosen: null,
    });
    saveUserProgress(username, { trainerIdx: next });
  },

  // ── Session helpers ───────────────────────────────────────
  clearSession: () => set({
    currentView: 'landing',
    analysisError: '',
    playerProfile: null,
    loadingProgress: null,
    games: [],
    positions: [],
    apiData: null,
    username: '',
    psychProfile: null,
    totalMissedBrilliancies: 0,
    insights: [],
    pieceBlunders: {},
    mistakesByPhase: {},
    castlingDelayPercent: null,
    coachPersona: 'grandmaster',
    coachMessages: [],
    activeGameIdx: 0,
    activeMoveIdx: -1,
    trainerIdx: 0,
    trainerSel: null,
    trainerHints: [],
    trainerRevealed: false,
    trainerChosen: null,
    trainerScore: { c: 0, t: 0 },
    trainerDone: new Set(),
    trainerRevealedSet: new Set(),
  }),
}));

export default useChessStore;
