import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useChessStore from '../store/useChessStore';
import Board2D from '../components/UI/Board2D';
import { formatUciMove, exportBlundersToPgn } from '../api/api';

// ── Simple FEN parser ─────────────────────────────────────

function parseFen(fen) {
  const rows = fen.split(' ')[0].split('/');
  const board = Array(8).fill(null).map(() => Array(8).fill(null));
  rows.forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (isNaN(ch)) { board[r][f++] = ch; }
      else { f += parseInt(ch, 10); }
    }
  });
  return board;
}

function getLegalMoves(fen, sq, bestMove = null) {
  const board = parseFen(fen);
  const turn  = fen.split(' ')[1] === 'w' ? 'white' : 'black';
  const file  = sq.charCodeAt(0) - 97;
  const rank  = 8 - parseInt(sq[1], 10);
  const piece = board[rank]?.[file];
  if (!piece) return [];

  const isOwn = (p) => p && ((turn === 'white') === (p === p.toUpperCase()));
  const isOpp = (p) => p && !isOwn(p);
  const inBounds = (r, f) => r >= 0 && r < 8 && f >= 0 && f < 8;
  const toSq = (r, f) => String.fromCharCode(97 + f) + (8 - r);
  const moves = [];

  const ray = (dr, df) => {
    let r = rank + dr, f2 = file + df;
    while (inBounds(r, f2)) {
      const t = board[r][f2];
      if (isOwn(t)) break;
      moves.push(toSq(r, f2));
      if (isOpp(t)) break;
      r += dr; f2 += df;
    }
  };
  const jump = (dr, df) => {
    const r = rank + dr, f2 = file + df;
    if (inBounds(r, f2) && !isOwn(board[r][f2])) moves.push(toSq(r, f2));
  };

  const type = piece.toLowerCase();
  if (type === 'p') {
    const dir = turn === 'white' ? -1 : 1;
    const startR = turn === 'white' ? 6 : 1;
    if (inBounds(rank + dir, file) && !board[rank + dir][file]) {
      moves.push(toSq(rank + dir, file));
      if (rank === startR && !board[rank + dir * 2]?.[file]) moves.push(toSq(rank + dir * 2, file));
    }
    [-1, 1].forEach(df => {
      if (inBounds(rank + dir, file + df) && isOpp(board[rank + dir][file + df]))
        moves.push(toSq(rank + dir, file + df));
    });
  } else if (type === 'r') {
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, df]) => ray(dr, df));
  } else if (type === 'b') {
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([dr, df]) => ray(dr, df));
  } else if (type === 'q') {
    [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([dr, df]) => ray(dr, df));
  } else if (type === 'n') {
    [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach(([dr, df]) => jump(dr, df));
  } else if (type === 'k') {
    [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]].forEach(([dr, df]) => jump(dr, df));
    if (turn === 'white' && sq === 'e1') { moves.push('g1', 'c1'); }
    else if (turn === 'black' && sq === 'e8') { moves.push('g8', 'c8'); }
  }

  if (bestMove && bestMove.startsWith(sq)) {
    const dest = bestMove.slice(2, 4);
    if (!moves.includes(dest)) moves.push(dest);
  }

  return moves;
}

function pieceAt(fen, sq) {
  const b = parseFen(fen);
  const file = sq.charCodeAt(0) - 97;
  const rank = 8 - parseInt(sq[1], 10);
  return b[rank]?.[file] ?? null;
}

// ── Result badge ───────────────────────────────────────────

function ResultBadge({ chosen, pos, revealed }) {
  if (!revealed || !chosen || !pos) return null;
  const ok = chosen === pos.best;
  const bestLabel = pos.bestLabel || formatUciMove(pos.best, pos.fen);
  const chosenLabel = formatUciMove(chosen, pos.fen);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, scale: 0.92, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className={`flex flex-col gap-1 px-4 py-3 rounded-xl border text-sm max-w-[496px] w-full ${
        ok
          ? 'bg-[rgba(79,174,120,0.12)] border-[rgba(79,174,120,0.35)] text-[#4FAE78]'
          : 'bg-[rgba(232,106,80,0.12)] border-[rgba(232,106,80,0.35)] text-[#F39682]'
      }`}
    >
      <div className="flex items-center gap-2 font-700">
        <span className="text-lg" aria-hidden="true">{ok ? '✓' : '✗'}</span>
        <span>
          {ok ? `Correct! ${bestLabel} is the best move.` : `You played ${chosenLabel}. Best move: ${bestLabel}`}
        </span>
      </div>
      {pos.explain && (
        <p className="text-xs text-[#C9B39E] m-0 pl-6 leading-relaxed">
          {pos.explain}
        </p>
      )}
    </motion.div>
  );
}

// ── Position card ──────────────────────────────────────────

function PositionMeta({ pos }) {
  if (!pos) return null;
  const playedLabel = pos.playedLabel || formatUciMove(pos.played, pos.fen);

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-3">
      <div className="text-xs font-mono uppercase tracking-[1.6px] text-[#A68B76]">Position Details</div>

      <div className="flex flex-col gap-2">
        {[
          { label: 'Phase',   val: pos.phase || 'Unknown', color: '#C9B39E' },
          { label: 'Move',    val: `#${pos.move}`,         color: '#F7DAC4' },
          { label: 'CP Loss', val: `−${pos.cp || '?'} cp`, color: '#E86A50' },
          { label: 'Game',    val: pos.glabel || 'Unknown', color: '#C9B39E' },
        ].map(({ label, val, color }) => (
          <div key={label} className="flex items-center justify-between border-b border-white/[0.05] pb-2">
            <span className="text-xs text-[#A68B76]">{label}</span>
            <span className="text-xs font-600 capitalize" style={{ color }}>{val}</span>
          </div>
        ))}
      </div>

      <div className="glass rounded-xl p-3 border-l-2 border-[#E09A42]">
        <div className="text-xs text-[#A68B76] mb-1">Your blunder in-game</div>
        <div className="font-mono text-sm font-700 text-[#E09A42]">{playedLabel}</div>
      </div>
    </div>
  );
}

// ── Trainer board interaction ──────────────────────────────

function TrainerBoard({ pos }) {
  const {
    trainerSel, trainerHints, trainerRevealed, trainerChosen,
    setTrainerSel, submitTrainerMove,
  } = useChessStore();

  if (!pos?.fen) return null;

  const handleClick = (sq) => {
    if (trainerRevealed) return;
    const board = parseFen(pos.fen);
    const file  = sq.charCodeAt(0) - 97;
    const rank  = 8 - parseInt(sq[1], 10);
    const piece = board[rank]?.[file];
    const turn  = pos.fen.split(' ')[1];

    if (trainerSel) {
      if (trainerHints.includes(sq)) {
        let uci = trainerSel + sq;
        const activePiece = pieceAt(pos.fen, trainerSel);
        if (activePiece && activePiece.toLowerCase() === 'p') {
          if (sq[1] === '8' || sq[1] === '1') {
            uci += (pos.best && pos.best.length === 5) ? pos.best[4] : 'q';
          }
        }
        submitTrainerMove(uci);
        return;
      }
      setTrainerSel(null, []);
    }

    if (piece) {
      const isWhite = piece === piece.toUpperCase();
      const myTurn  = (turn === 'w' && isWhite) || (turn === 'b' && !isWhite);
      if (myTurn) {
        const moves = getLegalMoves(pos.fen, sq, pos.best);
        setTrainerSel(sq, moves);
        return;
      }
    }
    setTrainerSel(null, []);
  };

  const bestFrom = trainerRevealed ? pos.best?.slice(0, 2) : undefined;
  const bestTo   = trainerRevealed ? pos.best?.slice(2, 4) : undefined;
  const hlFrom   = trainerChosen ? trainerChosen.slice(0, 2) : undefined;
  const hlTo     = trainerChosen ? trainerChosen.slice(2, 4) : undefined;
  const isBlackTurn = pos.fen.split(' ')[1] === 'b';

  return (
    <Board2D
      fen={pos.fen}
      sel={trainerSel}
      hints={trainerHints}
      hlFrom={hlFrom}
      hlTo={hlTo}
      bestFrom={bestFrom}
      bestTo={bestTo}
      onClick={handleClick}
      flipped={isBlackTurn}
    />
  );
}

// ── Main trainer view ──────────────────────────────────────

export default function TrainerView() {
  const {
    positions, username, trainerIdx, trainerRevealed, trainerChosen, trainerScore, trainerDone, trainerRevealedSet,
    revealTrainer, navTrainer, setTrainerIdx, resetTrainer,
  } = useChessStore();

  const [warmUpOnly, setWarmUpOnly] = useState(false);
  const [pgnExported, setPgnExported] = useState(false);

  const visiblePositions = useMemo(
    () => (warmUpOnly ? positions.slice(0, Math.min(3, positions.length)) : positions),
    [positions, warmUpOnly]
  );

  const safeIdx = Math.min(trainerIdx, Math.max(0, visiblePositions.length - 1));
  const pos = visiblePositions[safeIdx];
  const total = visiblePositions.length;
  const solvedCount = visiblePositions.filter((_, i) => trainerDone.has(i)).length;
  const pct = total > 0 ? Math.round((solvedCount / total) * 100) : 0;

  // All stages unlocked for learner flexibility; ordered by cp_loss severity
  const weeks = useMemo(() => {
    const list = [];
    let wIdx = 1;
    for (let i = 0; i < total; i += 5) {
      const items = visiblePositions.slice(i, i + 5).map((p, subIdx) => {
        const globalIdx = i + subIdx;
        return {
          ...p,
          globalIdx,
          stage: globalIdx + 1,
          isSolved: trainerDone.has(globalIdx),
          isPeeked: !trainerDone.has(globalIdx) && trainerRevealedSet.has(globalIdx),
        };
      });

      let title = warmUpOnly ? '3-Min Warm-Up (Worst 3)' : 'Highest-Impact Blunders';
      if (!warmUpOnly && wIdx === 2) title = 'Tactical Coordination';
      else if (!warmUpOnly && wIdx >= 3) title = 'Precision Calculation';

      list.push({ num: wIdx, title, items });
      wIdx++;
    }
    return list;
  }, [visiblePositions, total, trainerDone, trainerRevealedSet, warmUpOnly]);

  if (!pos) return (
    <div className="flex items-center justify-center min-h-[60vh] text-[#A68B76] font-mono text-sm px-4 text-center">
      No blunder positions available. Please analyze your games first.
    </div>
  );

  const bestLabel = pos.bestLabel || formatUciMove(pos.best, pos.fen);

  const handleExportPgn = () => {
    exportBlundersToPgn(visiblePositions, username);
    setPgnExported(true);
    setTimeout(() => setPgnExported(false), 2500);
  };

  return (
    <div className="flex flex-col lg:flex-row lg:h-full lg:overflow-hidden">
      {/* Left sidebar: Adaptive Roadmap */}
      <aside className="w-full lg:w-60 xl:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col">
        <div className="px-4 sm:px-5 py-4 border-b border-white/[0.08] shrink-0">
          <div className="text-xs font-mono uppercase tracking-[1.6px] text-[#A68B76] mb-2 font-700">Adaptive Roadmap</div>

          {/* 3-Min Warm-Up vs All Drills toggle */}
          {positions.length > 3 && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-black/30 border border-white/[0.08] mb-3">
              <button
                type="button"
                onClick={() => { setWarmUpOnly(false); }}
                className={`py-1.5 rounded text-[11px] font-mono font-700 cursor-pointer border-0 transition-colors ${
                  !warmUpOnly ? 'bg-[#E27D38] text-[#0A0805]' : 'bg-transparent text-[#A68B76] hover:text-[#F7EFE4]'
                }`}
              >
                All ({positions.length})
              </button>
              <button
                type="button"
                onClick={() => { setWarmUpOnly(true); if (trainerIdx >= 3) setTrainerIdx(0); }}
                className={`py-1.5 rounded text-[11px] font-mono font-700 cursor-pointer border-0 transition-colors ${
                  warmUpOnly ? 'bg-[#E27D38] text-[#0A0805]' : 'bg-transparent text-[#A68B76] hover:text-[#F7EFE4]'
                }`}
              >
                ⚡ Warm-Up (3)
              </button>
            </div>
          )}

          <div className="h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
            <div className="h-full bg-amber rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow]" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between text-[11px] text-[#A68B76] mt-1.5 font-mono">
            <span>SOLVED</span>
            <span>{solvedCount} / {total}</span>
          </div>
        </div>

        {/* Roadmap Stages list */}
        <div className="overflow-x-auto lg:overflow-y-auto lg:flex-1 px-3 py-3 flex lg:flex-col gap-3">
          {weeks.map(week => (
            <div key={week.num} className="flex lg:flex-col gap-2 shrink-0">
              <div className="hidden lg:flex px-2 text-[11px] font-mono uppercase tracking-wider text-[#A68B76] justify-between">
                <span>{warmUpOnly ? week.title : `Week ${week.num}: ${week.title}`}</span>
              </div>

              <div className="flex lg:flex-col gap-1.5">
                {week.items.map(item => (
                  <button
                    key={item.globalIdx}
                    type="button"
                    onClick={() => setTrainerIdx(item.globalIdx)}
                    className={`min-w-[140px] lg:min-w-0 lg:w-full text-left px-3 py-2.5 min-h-[48px] rounded-xl border transition-[transform,opacity,background-color,border-color,color,box-shadow] text-xs flex items-center justify-between gap-2 cursor-pointer ${
                      item.globalIdx === safeIdx
                        ? 'bg-amber/[0.12] border-amber/45 text-amber font-700 shadow-sm'
                        : item.isSolved
                          ? 'bg-[rgba(79,174,120,0.06)] border-[rgba(79,174,120,0.22)] text-[#4FAE78] hover:bg-[rgba(79,174,120,0.12)]'
                          : item.isPeeked
                            ? 'bg-[rgba(224,154,66,0.06)] border-[rgba(224,154,66,0.22)] text-[#E09A42]'
                            : 'bg-white/[0.02] border-white/[0.06] text-[#C9B39E] hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-mono text-xs font-700">STAGE {item.stage}</span>
                      <span className="text-[11px] text-[#A68B76] mt-0.5">Move {item.move} · −{item.cp}cp</span>
                    </div>

                    <span className="text-sm" aria-label={item.isSolved ? 'Solved' : item.isPeeked ? 'Revealed' : 'Unplayed'}>
                      {item.isSolved ? '✓' : item.isPeeked ? '👁' : '○'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Score */}
        <div className="hidden lg:block shrink-0 p-4 border-t border-white/[0.08] bg-black/15">
          <div className="text-xs font-mono uppercase tracking-[1.5px] text-[#A68B76] mb-1.5">Session Score</div>
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-2xl font-700 text-[#4FAE78]">{trainerScore.c}</span>
            <span className="font-mono text-sm text-[#A68B76]">/ {trainerScore.t}</span>
          </div>
          {trainerScore.t > 0 && (
            <div className="text-xs text-amber mt-1 font-mono">
              {Math.round((trainerScore.c / trainerScore.t) * 100)}% accuracy
            </div>
          )}
        </div>
      </aside>

      {/* Center: Board */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4 sm:p-6 min-w-0 lg:overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={`instr-${safeIdx}-${trainerRevealed}`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="glass rounded-2xl px-5 py-3.5 text-center max-w-[496px] w-full"
          >
            {trainerRevealed ? (
              <div>
                <div className="text-xs font-mono text-[#A68B76] mb-1 uppercase tracking-wider">Engine Solution</div>
                <div className="font-mono text-amber font-700 text-base sm:text-lg mb-1">
                  {bestLabel}
                </div>
                <p className="text-xs text-[#C9B39E] m-0 leading-relaxed">{pos.explain}</p>
              </div>
            ) : (
              <div>
                <div className="text-xs font-mono text-[#A68B76] mb-1 uppercase tracking-wider">Find the Best Move</div>
                <div className="text-sm text-[#F7EFE4] flex items-center justify-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`inline-block w-3 h-3 rounded-sm border ${pos.fen?.split(' ')[1] === 'w' ? 'bg-[#F7EFE4] border-[#8A6D5B]' : 'bg-[#18110D] border-[#C9B39E]'}`}
                  />
                  <span>{pos.fen?.split(' ')[1] === 'w' ? 'White' : 'Black'} to play — <span className="capitalize">{pos.phase}</span> position</span>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Responsive Fluid Board */}
        <div className="w-full max-w-[496px]">
          <TrainerBoard pos={pos} />
        </div>

        {/* Result badge */}
        <ResultBadge chosen={trainerChosen} pos={pos} revealed={trainerRevealed} />
      </div>

      {/* Right panel: metadata + controls */}
      <aside className="w-full lg:w-64 xl:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-white/[0.08] flex flex-col gap-4 p-4 sm:p-5 lg:overflow-y-auto">
        <PositionMeta pos={pos} />

        {/* Controls */}
        <div className="flex flex-col gap-3">
          {!trainerRevealed ? (
            <button
              type="button"
              onClick={revealTrainer}
              className="btn-secondary w-full text-center"
            >
              💡 Show Best Move
            </button>
          ) : (
            trainerChosen !== pos.best && (
              <button
                type="button"
                onClick={resetTrainer}
                className="btn-secondary w-full text-center border-amber/35 hover:border-amber/65"
              >
                🔄 Try Again
              </button>
            )
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navTrainer(-1, total)}
              disabled={safeIdx === 0}
              className="flex-1 glass rounded-xl py-3 min-h-[44px] text-sm font-700 text-[#C9B39E] hover:text-amber hover:border-amber/35 transition-[transform,opacity,background-color,border-color,color,box-shadow] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={() => navTrainer(1, total)}
              disabled={safeIdx >= total - 1}
              className="flex-1 btn-primary rounded-xl py-3 min-h-[44px] text-sm disabled:opacity-35 disabled:cursor-not-allowed disabled:transform-none"
            >
              Next →
            </button>
          </div>
          <button
            type="button"
            onClick={handleExportPgn}
            className="glass rounded-xl py-2.5 min-h-[42px] text-xs font-mono text-[#C9B39E] hover:text-[#F7EFE4] hover:border-amber/40 transition-colors cursor-pointer"
          >
            {pgnExported ? '✓ Exported .pgn' : '↓ Export Drills (.pgn)'}
          </button>
        </div>

        {/* Progress */}
        <div className="glass rounded-2xl p-4">
          <div className="text-xs font-mono uppercase tracking-[1.5px] text-[#A68B76] mb-3">Progress</div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#C9B39E]">Current Stage</span>
              <span className="font-mono text-[#F7DAC4]">{safeIdx + 1}/{total}</span>
            </div>
            <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-amber rounded-full"
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#C9B39E]">Solve Rate</span>
              <span className={`font-mono font-700 ${trainerScore.t > 0 && trainerScore.c / trainerScore.t >= 0.7 ? 'text-[#4FAE78]' : 'text-[#E09A42]'}`}>
                {trainerScore.t > 0 ? `${Math.round((trainerScore.c / trainerScore.t) * 100)}%` : '—'}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
