const CACHE_KEY = 'chess_coach_cached_session';
const API_URL = import.meta.env.VITE_API_URL || '';

/** GET /profile/:username — pre-validate account and fetch avatar/metadata */
export async function fetchProfile(username, source = 'chesscom', signal = undefined) {
  const res = await fetch(
    `${API_URL}/profile/${encodeURIComponent(username)}?source=${encodeURIComponent(source)}`,
    signal ? { signal } : undefined
  );
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || `Could not find ${username} on ${source === 'lichess' ? 'Lichess' : 'Chess.com'}.`);
  }
  return res.json();
}

/** POST /analyze — non-streaming fallback */
export async function analyzeGames(usernameOrOpts, gameCount, signal = undefined) {
  const optsSignal = typeof usernameOrOpts === 'object' ? usernameOrOpts.signal : signal;
  const payload = typeof usernameOrOpts === 'object'
    ? {
        username: usernameOrOpts.username || '',
        game_count: parseInt(usernameOrOpts.gameCount ?? 10, 10),
        source: usernameOrOpts.source || 'chesscom',
        pgn: usernameOrOpts.pgn || '',
      }
    : {
        username: usernameOrOpts,
        game_count: parseInt(gameCount, 10),
        source: 'chesscom',
        pgn: '',
      };

  const res = await fetch(`${API_URL}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: optsSignal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || `Server error ${res.status}`);
  }
  return res.json();
}

/** POST /analyze/stream — SSE streaming analysis with live per-game progress */
export async function analyzeGamesStream({ username = '', gameCount = 10, source = 'chesscom', pgn = '', onProgress, signal }) {
  const res = await fetch(`${API_URL}/analyze/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username,
      game_count: parseInt(gameCount, 10),
      source,
      pgn,
    }),
    signal,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || `Server error ${res.status}`);
  }

  if (!res.body || !res.body.getReader) {
    return analyzeGames({ username, gameCount, source, pgn, signal });
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalData = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const rawEvent of events) {
      const dataLine = rawEvent
        .split('\n')
        .find(line => line.startsWith('data:'));
      if (!dataLine) continue;

      let parsed;
      try {
        parsed = JSON.parse(dataLine.slice(5).trim());
      } catch {
        continue;
      }

      if (parsed.type === 'progress' && onProgress) {
        onProgress(parsed);
      } else if (parsed.type === 'error') {
        throw new Error(parsed.detail || 'Analysis failed.');
      } else if (parsed.type === 'complete') {
        finalData = parsed.data;
      }
    }
  }

  if (!finalData) {
    throw new Error('Analysis stream ended unexpectedly. Please try again.');
  }
  return finalData;
}

/** Save API response + username to localStorage */
export function saveSession(username, apiData, profile = null) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ username, apiData, profile, ts: Date.now() }));
  } catch (_) { /* storage full, ignore */ }
}

/** Load cached session from localStorage. Returns null if none. */
export function loadSession() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (_) {
    localStorage.removeItem(CACHE_KEY);
    return null;
  }
}

/** Clear cached session */
export function clearSessionStorage() {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch (_) { /* ignore */ }
}

/** Backwards-compatible alias */
export const clearSession = clearSessionStorage;

/** Format seconds remaining on chess clock as M:SS */
export function formatClock(seconds) {
  if (seconds == null || Number.isNaN(seconds)) return null;
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/** Export blunder drill positions to a portable multi-game FEN PGN file */
export function exportBlundersToPgn(positions, username = 'Player') {
  if (!positions || !positions.length) return;
  const safeUser = (username || 'Player').replace(/[^a-zA-Z0-9_-]/g, '_');
  const blocks = positions.map((pos, idx) => {
    const best = pos.bestLabel || formatUciMove(pos.best, pos.fen);
    const played = pos.playedLabel || formatUciMove(pos.played, pos.fen);
    const date = pos.date || '????.??.??';
    return [
      `[Event "Chess Coach OS Blunder Drill #${idx + 1}"]`,
      `[Site "Chess Coach OS"]`,
      `[Date "${date}"]`,
      `[Round "${idx + 1}"]`,
      `[White "${username || 'Player'}"]`,
      `[Black "Engine Drill"]`,
      `[Result "*"]`,
      `[SetUp "1"]`,
      `[FEN "${pos.fen}"]`,
      '',
      `{Phase: ${pos.phase || 'unknown'} | Move #${pos.move} | In-game blunder: ${played} (-${pos.cp || 0}cp) | Best move: ${best}} *`,
    ].join('\n');
  });

  const blob = new Blob([blocks.join('\n\n') + '\n'], { type: 'application/x-chess-pgn;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeUser}-blunder-drills.pgn`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Human-readable UCI -> Chess Move formatter ──────────────

const PIECE_NAMES = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

const PIECE_SAN = { p: '', n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };

export function formatUciMove(uci, fen) {
  if (!uci || uci.length < 4) return '—';
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promo = uci[4] ? `=${uci[4].toUpperCase()}` : '';
  if (!fen) return `${from}→${to}${promo}`;

  try {
    const rows = fen.split(' ')[0].split('/');
    const board = Array(8).fill(null).map(() => Array(8).fill(null));
    rows.forEach((row, r) => {
      let f = 0;
      for (const ch of row) {
        if (isNaN(ch)) board[r][f++] = ch;
        else f += parseInt(ch, 10);
      }
    });
    const f1 = from.charCodeAt(0) - 97;
    const r1 = 8 - parseInt(from[1], 10);
    const f2 = to.charCodeAt(0) - 97;
    const r2 = 8 - parseInt(to[1], 10);
    const piece = board[r1]?.[f1];
    const target = board[r2]?.[f2];
    if (!piece) return `${from}→${to}${promo}`;

    const type = piece.toLowerCase();
    if (type === 'k' && from === 'e1' && to === 'g1') return 'O-O (e1→g1)';
    if (type === 'k' && from === 'e1' && to === 'c1') return 'O-O-O (e1→c1)';
    if (type === 'k' && from === 'e8' && to === 'g8') return 'O-O (e8→g8)';
    if (type === 'k' && from === 'e8' && to === 'c8') return 'O-O-O (e8→c8)';

    const capture = target ? 'x' : '';
    const prefix = type === 'p' ? (capture ? from[0] : '') : PIECE_SAN[type];
    return `${prefix}${capture}${to}${promo} (${from}→${to})`;
  } catch {
    return `${from}→${to}${promo}`;
  }
}

export function buildMoveExplanation(playedUci, bestUci, fen, cpLoss) {
  const bestLabel = formatUciMove(bestUci, fen);
  const playedLabel = formatUciMove(playedUci, fen);
  const cpText = cpLoss ? `saving roughly ${(cpLoss / 100).toFixed(1)} pawns of advantage` : 'keeping the initiative';

  if (fen && bestUci && bestUci.length >= 4) {
    try {
      const rows = fen.split(' ')[0].split('/');
      const board = Array(8).fill(null).map(() => Array(8).fill(null));
      rows.forEach((row, r) => {
        let f = 0;
        for (const ch of row) {
          if (isNaN(ch)) board[r][f++] = ch;
          else f += parseInt(ch, 10);
        }
      });
      const f1 = bestUci.charCodeAt(0) - 97;
      const r1 = 8 - parseInt(bestUci[1], 10);
      const f2 = bestUci.charCodeAt(2) - 97;
      const r2 = 8 - parseInt(bestUci[3], 10);
      const piece = board[r1]?.[f1];
      const target = board[r2]?.[f2];
      const pName = piece ? PIECE_NAMES[piece.toLowerCase()] : 'Piece';
      if (target) {
        const tName = PIECE_NAMES[target.toLowerCase()] || 'piece';
        return `${bestLabel} captures the ${tName.toLowerCase()} on ${bestUci.slice(2, 4)} instead of ${playedLabel}, ${cpText}.`;
      }
      return `Moving the ${pName.toLowerCase()} via ${bestLabel} outperforms ${playedLabel}, ${cpText}.`;
    } catch {
      // fallback below
    }
  }
  return `Engine prefers ${bestLabel} over ${playedLabel}, ${cpText}.`;
}

// ── Sample Demo Session (for instant first-contact exploration) ──

export const DEMO_SESSION_DATA = {
  username: 'Sample_Player',
  total_missed_brilliancies: 2,
  castling_delay_percent: 67,
  piece_blunders: { knight: 3, pawn: 2, rook: 1, queen: 1 },
  mistakes_by_phase: { opening: 2, middlegame: 4, endgame: 1 },
  blunders_by_phase: { opening: 1, middlegame: 2, endgame: 1 },
  insights: [
    {
      type: 'blunder_rate',
      severity: 'high',
      title: 'Missed Direct Mate on f7',
      detail: 'In open e4 games, check undefended f7 squares before passive knight development.',
    },
    {
      type: 'phase_weakness',
      severity: 'high',
      title: 'Time-Pressure Rushing in Middlegame',
      detail: 'Most centipawn losses occurred after move 12 with under 2 seconds spent on the clock.',
    },
    {
      type: 'castling',
      severity: 'medium',
      title: 'You delay castling in 67% of games',
      detail: 'Leaving your king uncastled past move 12 exposes you to central tactics and back-rank traps.',
    },
  ],
  psych_profile: {
    archetype: 'The Tactical Tactician',
    famous_player: 'Mikhail Tal',
    description: 'Sharp, intuitive player who thrives in tactical complications but occasionally overextends king safety.',
    strengths: ['Active piece coordination', 'Relentless initiative', 'Fast tactical pattern recognition'],
    weaknesses: ['Rushing recaptures under 2s', 'Neglecting f7/f2 pawn defense', 'Tilt streaks after material loss'],
    aggression: 78,
    patience: 44,
    complexity: 74,
    depth: 62,
    safety: 40,
    blunder_rate_percent: 6.2,
    queen_loss_drop: 24,
    rushing_blunders: 4,
    blunder_chains: 2,
    wins: 1,
    losses: 2,
    tilt_warnings: [
      'You committed 2 back-to-back blunder chains after losing a minor piece.',
      '4 errors happened with less than 1.8s spent on the move.',
    ],
    recommended_opening_white: 'Italian Game (Giuoco Piano)',
    recommended_opening_black: 'Caro-Kann Defense',
    opening_reason: 'Balances solid king safety with clear central breaks so you avoid early tactical collapses.',
  },
  blunder_positions: [
    {
      phase: 'endgame',
      move_number: 28,
      fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 28',
      move_played: 'g1f1',
      best_move: 'e1e8',
      cp_loss: 920,
      game_date: '2026-12-15',
    },
    {
      phase: 'opening',
      move_number: 4,
      fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
      move_played: 'g1e2',
      best_move: 'f3f7',
      cp_loss: 850,
      game_date: '2026-12-10',
    },
    {
      phase: 'middlegame',
      move_number: 7,
      fen: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 b - - 0 7',
      move_played: 'h7h6',
      best_move: 'c8g4',
      cp_loss: 310,
      game_date: '2026-12-12',
    },
  ],
  games: [
    {
      user_color: 'white',
      result: '0-1',
      date: '2026-12-10',
      time_control: '300+0',
      primary_loss_cause: 'Missed Forced Mate on f7',
      loss_cause_detail: 'On move 4 you developed passively with Ne2 instead of delivering Qxf7#.',
      loss_move_san: 'Ne2',
      loss_move_num: 7,
      loss_piece: 'Knight',
      moves: [
        { move_san: 'e4', move_uci: 'e2e4', classification: 'book', fen_before: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', fen_after: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', cp_loss: 0, eval_cp: 30, is_users_move: true, is_missed_brilliancy: false, phase: 'opening', time_spent: 2.1, clk: 297.9, piece_moved: 'pawn', best_move_uci: 'e2e4' },
        { move_san: 'e5', move_uci: 'e7e5', classification: 'book', fen_after: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', cp_loss: 0, eval_cp: 25, is_users_move: false, is_missed_brilliancy: false, phase: 'opening', time_spent: 1.9, clk: 298.1, piece_moved: 'pawn', best_move_uci: 'e7e5' },
        { move_san: 'Bc4', move_uci: 'f1c4', classification: 'good', fen_after: 'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2', cp_loss: 15, eval_cp: 15, is_users_move: true, is_missed_brilliancy: false, phase: 'opening', time_spent: 3.4, clk: 294.5, piece_moved: 'bishop', best_move_uci: 'g1f3' },
        { move_san: 'Nc6', move_uci: 'b8c6', classification: 'best', fen_after: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3', cp_loss: 0, eval_cp: 20, is_users_move: false, is_missed_brilliancy: false, phase: 'opening', time_spent: 2.5, clk: 295.6, piece_moved: 'knight', best_move_uci: 'b8c6' },
        { move_san: 'Qf3', move_uci: 'd1f3', classification: 'inaccuracy', fen_before: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3', fen_after: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3', cp_loss: 65, eval_cp: -45, is_users_move: true, is_missed_brilliancy: false, phase: 'opening', time_spent: 4.8, clk: 289.7, piece_moved: 'queen', best_move_uci: 'g1f3' },
        { move_san: 'Bc5', move_uci: 'f8c5', classification: 'blunder', fen_after: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4', cp_loss: 900, eval_cp: 9999, is_users_move: false, is_missed_brilliancy: false, phase: 'opening', time_spent: 1.5, clk: 294.1, piece_moved: 'bishop', best_move_uci: 'g8f6' },
        { move_san: 'Ne2', move_uci: 'g1e2', classification: 'blunder', fen_before: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4', fen_after: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPPNPPP/RNB1K2R b KQkq - 5 4', cp_loss: 850, eval_cp: -110, is_users_move: true, is_missed_brilliancy: true, phase: 'middlegame', time_spent: 1.2, clk: 288.5, piece_moved: 'knight', best_move_uci: 'f3f7' },
        { move_san: 'Nf6', move_uci: 'g8f6', classification: 'best', fen_after: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5Q2/PPPPNPPP/RNB1K2R w KQkq - 6 5', cp_loss: 0, eval_cp: -115, is_users_move: false, is_missed_brilliancy: false, phase: 'middlegame', time_spent: 3.1, clk: 291.0, piece_moved: 'knight', best_move_uci: 'g8f6' },
      ],
    },
    {
      user_color: 'black',
      result: '1-0',
      date: '2026-12-12',
      time_control: '600+0',
      primary_loss_cause: 'Passive Bishop Pin Missed',
      loss_cause_detail: 'Playing h6 allowed White to seize central initiative.',
      loss_move_san: 'h6',
      loss_move_num: 4,
      loss_piece: 'Pawn',
      moves: [
        { move_san: 'd4', move_uci: 'd2d4', classification: 'book', fen_after: 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1', cp_loss: 0, is_users_move: false, is_missed_brilliancy: false, phase: 'opening', time_spent: 2.0, clk: 598.0, piece_moved: 'pawn', best_move_uci: 'd2d4' },
        { move_san: 'd5', move_uci: 'd7d5', classification: 'book', fen_after: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', cp_loss: 0, is_users_move: true, is_missed_brilliancy: false, phase: 'opening', time_spent: 2.3, clk: 597.7, piece_moved: 'pawn', best_move_uci: 'd7d5' },
        { move_san: 'c4', move_uci: 'c2c4', classification: 'best', fen_after: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2', cp_loss: 0, is_users_move: false, is_missed_brilliancy: false, phase: 'opening', time_spent: 3.5, clk: 594.5, piece_moved: 'pawn', best_move_uci: 'c2c4' },
        { move_san: 'e6', move_uci: 'e7e6', classification: 'excellent', fen_after: 'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3', cp_loss: 10, is_users_move: true, is_missed_brilliancy: false, phase: 'opening', time_spent: 5.1, clk: 592.6, piece_moved: 'pawn', best_move_uci: 'e7e6' },
      ],
    },
    {
      user_color: 'white',
      result: '1-0',
      date: '2026-12-15',
      time_control: '180+2',
      primary_loss_cause: 'Strategic Equilibrium',
      loss_cause_detail: 'Solid conversion in the rook endgame.',
      loss_move_san: null,
      loss_move_num: null,
      loss_piece: null,
      moves: [
        { move_san: 'e4', move_uci: 'e2e4', classification: 'book', fen_after: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', cp_loss: 0, is_users_move: true, is_missed_brilliancy: false, phase: 'opening', time_spent: 1.4, clk: 180.6, piece_moved: 'pawn', best_move_uci: 'e2e4' },
        { move_san: 'c5', move_uci: 'c7c5', classification: 'book', fen_after: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', cp_loss: 0, is_users_move: false, is_missed_brilliancy: false, phase: 'opening', time_spent: 1.6, clk: 180.4, piece_moved: 'pawn', best_move_uci: 'c7c5' },
        { move_san: 'Nf3', move_uci: 'g1f3', classification: 'best', fen_after: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2', cp_loss: 0, is_users_move: true, is_missed_brilliancy: false, phase: 'opening', time_spent: 2.2, clk: 180.4, piece_moved: 'knight', best_move_uci: 'g1f3' },
        { move_san: 'd6', move_uci: 'd7d6', classification: 'best', fen_after: 'rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3', cp_loss: 0, is_users_move: false, is_missed_brilliancy: false, phase: 'opening', time_spent: 2.0, clk: 180.4, piece_moved: 'pawn', best_move_uci: 'd7d6' },
      ],
    },
  ],
};

// ── Data transformation ──────────────────────────────────────

const ACC_MAP = {
  brilliant: 100, best: 100, book: 100,
  excellent: 90, good: 80, inaccuracy: 55, mistake: 25, blunder: 0,
};

function getAcc(cls) { return ACC_MAP[cls] ?? 0; }

/** Transform raw API response into UI-ready data structures */
export function transformApiData(apiData, username) {
  const sortedBlunders = [...(apiData.blunder_positions || [])].sort(
    (a, b) => (b.cp_loss || 0) - (a.cp_loss || 0)
  );

  const positions = sortedBlunders.map((bp, i) => ({
    idx: i,
    gid: 0,
    glabel: 'vs Opponent',
    phase: bp.phase,
    move: bp.move_number ?? '?',
    fen: bp.fen,
    played: bp.move_played,
    playedLabel: formatUciMove(bp.move_played, bp.fen),
    best: bp.best_move,
    bestLabel: formatUciMove(bp.best_move, bp.fen),
    cp: bp.cp_loss,
    explain: buildMoveExplanation(bp.move_played, bp.best_move, bp.fen, bp.cp_loss),
    date: bp.game_date,
  }));

  // Calculate worst target square coordinate blunder hotspot
  const squareTally = {};
  positions.forEach(pos => {
    const sq = pos.best && pos.best.length >= 4
      ? pos.best.slice(2, 4)
      : pos.played && pos.played.length >= 4
        ? pos.played.slice(2, 4)
        : null;
    if (sq) {
      squareTally[sq] = (squareTally[sq] || 0) + 1;
    }
  });
  let worstSq = 'f7', worstCount = 0;
  for (const sq in squareTally) {
    if (squareTally[sq] > worstCount) {
      worstSq = sq;
      worstCount = squareTally[sq];
    }
  }

  const games = (apiData.games || []).map((g, i) => {
    let yacc = 0, oacc = 0, yCount = 0, oCount = 0;
    const mq = { brilliant: 0, best: 0, excellent: 0, good: 0, book: 0, inaccuracy: 0, mistake: 0, blunder: 0 };

    g.moves.forEach(m => {
      const a = getAcc(m.classification);
      if (m.is_users_move) { yacc += a; yCount++; if (mq[m.classification] !== undefined) mq[m.classification]++; }
      else { oacc += a; oCount++; }
    });

    // Match blunder position game references accurately by game_idx (fallback to date for cached/demo payloads)
    sortedBlunders.forEach((bp, bi) => {
      const matched = bp.game_idx != null ? bp.game_idx === i : bp.game_date === g.date;
      if (matched && positions[bi]) {
        positions[bi].gid = i;
        const opp = g.user_color === 'white' ? 'Black' : 'White';
        positions[bi].glabel = `vs ${opp}`;
      }
    });

    const won  = (g.result === '1-0' && g.user_color === 'white') || (g.result === '0-1' && g.user_color === 'black');
    const lost = (g.result === '0-1' && g.user_color === 'white') || (g.result === '1-0' && g.user_color === 'black');
    const opp  = g.user_color === 'white' ? 'Black' : 'White';

    return {
      id: i,
      white:  g.user_color === 'white' ? username : opp,
      black:  g.user_color === 'black' ? username : opp,
      result: g.result,
      uc:     g.user_color,
      date:   g.date || 'Unknown',
      tc:     g.time_control || 'Unknown',
      yacc:   yCount > 0 ? parseFloat((yacc / yCount).toFixed(1)) : 0,
      oacc:   oCount > 0 ? parseFloat((oacc / oCount).toFixed(1)) : 0,
      won, lost,
      mq,
      primaryLossCause: g.primary_loss_cause || 'Strategic Equilibrium',
      lossCauseDetail: g.loss_cause_detail || 'No single massive blunder occurred.',
      lossMoveSan: g.loss_move_san,
      lossMoveNum: g.loss_move_num,
      lossPiece: g.loss_piece,
      insights: (apiData.insights || []).slice(0, 3).map(ins => ({ s: ins.severity || 'medium', t: ins.title, b: ins.detail })),
      moves: g.moves.map(m => ({
        san: m.move_san,
        uci: m.move_uci,
        cls: m.classification,
        fen: m.fen_after,
        fenBefore: m.fen_before || null,
        bestMoveUci: m.best_move_uci || null,
        pieceMoved: m.piece_moved || null,
        timeSpent: m.time_spent ?? null,
        clk: m.clk ?? null,
        isUsersMove: Boolean(m.is_users_move),
        cp:  m.cp_loss,
        evalCp: m.eval_cp ?? null,
        imb: m.is_missed_brilliancy,
        phase: m.phase || 'opening',
      })),
    };
  });

  const psychProfile = apiData.psych_profile ? {
    ...apiData.psych_profile,
    worstSq,
    worstCount,
  } : null;

  return {
    games,
    positions,
    psychProfile,
    totalMissedBrilliancies: apiData.total_missed_brilliancies || 0,
    insights: apiData.insights || [],
    pieceBlunders: apiData.piece_blunders || {},
    mistakesByPhase: apiData.mistakes_by_phase || {},
    blundersByPhase: apiData.blunders_by_phase || {},
    castlingDelayPercent: apiData.castling_delay_percent ?? null,
  };
}
