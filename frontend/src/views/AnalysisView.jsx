import React from 'react';
import useChessStore from '../store/useChessStore';
import Board2D from '../components/UI/Board2D';
import EvalBar from '../components/UI/EvalBar';
import { formatClock, formatUciMove } from '../api/api';

// ── Classification helpers (WCAG 2.2 AA contrast compliant) ─

const CLS_ICON  = { brilliant: '★', best: '!', excellent: '✓', good: '▸', book: '⊞', inaccuracy: '≈', mistake: '?', blunder: '??' };
const CLS_COLOR = {
  brilliant: '#4DC7D3',
  best: '#4FAE78',
  excellent: '#6BA3DC',
  good: '#C9B39E',
  book: '#9E826E',
  inaccuracy: '#6BA3DC',
  mistake: '#E09A42',
  blunder: '#E86A50',
};

const PERSONA_NAMES = {
  grandmaster: '👑 Grandmaster',
  demon: '👹 Tactical Demon',
  teacher: '🧘 Calm Teacher',
  brutal: '💀 Brutal Analyzer',
};

const PERSONA_COLORS = {
  grandmaster: '#F7DAC4',
  demon: '#E86A50',
  teacher: '#4FAE78',
  brutal: '#C9B39E',
};

function getCoachMoveInsight(m, persona) {
  if (!m) return 'Select a move to begin our tactical evaluation.';
  const cls = m.cls;
  const san = m.san;
  const cp = m.cp || 0;

  if (cls === 'blunder') {
    switch (persona) {
      case 'demon': return `Absolute tactical collapse! You hung ${san} and completely threw away the position! You must hunt down active threats, not gift yours away!`;
      case 'teacher': return `Oh dear, that was an unfortunate slip with move ${san}. It seems we left a defensive coordinate exposed. Let's remember to double-check piece safety before pushing.`;
      case 'brutal': return `Catastrophic blunder. Move ${san} is absolute garbage, throwing away -${cp}cp. Wake up and calculate your squares.`;
      case 'grandmaster':
      default: return `A major positional error with ${san}, losing ${cp} centipawns. You compromised coordinate structures and instantly yielded board initiative.`;
    }
  } else if (cls === 'mistake') {
    switch (persona) {
      case 'demon': return `Missed dynamic opportunity! You played ${san} instead of pressing a sharp active counter-attack. Stay aggressive!`;
      case 'teacher': return `A slight oversight with ${san}. It is a decent move, but there was a much more harmonious piece placement available on the board.`;
      case 'brutal': return `A weak mistake. You played ${san} and gave your opponent free breathing room. Highly disappointing execution.`;
      case 'grandmaster':
      default: return `A tactical inaccuracy with ${san}. You failed to press your spatial advantage, allowing structural counterplay.`;
    }
  } else if (cls === 'brilliant' || m.imb) {
    switch (persona) {
      case 'demon': return `DEVASTATING! An absolutely lethal checkmate shot with ${san}! You shattered their coordinate defenses! Outstanding!`;
      case 'teacher': return `Wonderful! Move ${san} is exceptionally harmonious, showing beautiful coordinate geometry. Well calculated.`;
      case 'brutal': return `Surprisingly competent. You actually found the brilliant tactical line with ${san}. Credit where due.`;
      case 'grandmaster':
      default: return `Superb structural execution with ${san}. You calculated the absolute best forcing PV continuation.`;
    }
  }

  switch (persona) {
    case 'demon': return `Solid pacing. Move ${san} maintains pressure on their camp. Keep hunting!`;
    case 'teacher': return `Very nice. Move ${san} develops our pieces and maintains healthy structural coordination.`;
    case 'brutal': return `Adequate. Move ${san} doesn't lose immediately. Let's see if you can keep it up.`;
    case 'grandmaster':
    default: return `Theoretical continuation with ${san}. Coordinates are balanced and space is controlled.`;
  }
}

// ── Move list panel ────────────────────────────────────────

function MoveList({ moves, activeMoveIdx, onSelect }) {
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({ n: Math.floor(i / 2) + 1, w: moves[i], b: moves[i + 1] });
  }

  return (
    <div className="flex-1 overflow-y-auto px-2.5 py-2">
      {rows.map(({ n, w, b }) => (
        <div key={n} className="flex items-center gap-1 py-0.5 hover:bg-white/[0.02] rounded">
          <span className="w-7 text-xs font-mono text-[#A68B76] shrink-0">{n}.</span>
          {[w, b].map((m, j) => {
            if (!m) return <span key={j} className="flex-1" />;
            const idx = (n - 1) * 2 + j;
            const isActive = idx === activeMoveIdx;
            const cls = m.cls;

            let color = '#0A0805';
            if (!isActive) {
              if (m.imb) color = '#4DC7D3';
              else if (cls) color = CLS_COLOR[cls] || '#F7EFE4';
              else color = '#F7EFE4';
            }

            return (
              <button
                key={j}
                type="button"
                onClick={() => onSelect(idx)}
                className={`flex-1 text-left px-2 py-2.5 min-h-[42px] rounded text-xs font-mono transition-[transform,opacity,background-color,border-color,color,box-shadow] truncate cursor-pointer border-0 ${
                  isActive
                    ? 'bg-amber font-700 shadow-sm'
                    : 'bg-transparent hover:bg-white/[0.05]'
                }`}
                style={{ color }}
              >
                {m.imb ? (
                  <span className="text-[11px] mr-1" title="Missed Brilliancy">★</span>
                ) : CLS_ICON[cls] ? (
                  <span className="text-[11px] mr-1">{CLS_ICON[cls]}</span>
                ) : null}
                {m.san}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ── Right stats panel ──────────────────────────────────────

function StatsPanel({ game, onJumpToMove }) {
  if (!game) return null;
  const mq = game.mq;
  const total = Object.values(mq).reduce((a, b) => a + b, 0) || 1;

  const MQ_DATA = [
    { i: '★', n: 'Brilliant',  k: 'brilliant',  c: '#4DC7D3' },
    { i: '!', n: 'Best',       k: 'best',       c: '#4FAE78' },
    { i: '✓', n: 'Excellent',  k: 'excellent',  c: '#6BA3DC' },
    { i: '▸', n: 'Good',       k: 'good',       c: '#C9B39E' },
    { i: '⊞', n: 'Book',       k: 'book',       c: '#9E826E' },
    { i: '≈', n: 'Inaccuracy', k: 'inaccuracy', c: '#6BA3DC' },
    { i: '?', n: 'Mistake',    k: 'mistake',    c: '#E09A42' },
    { i: '??', n: 'Blunder',   k: 'blunder',    c: '#E86A50' },
  ];

  const fullMoveNum = game.lossMoveNum ? Math.ceil(game.lossMoveNum / 2) : null;

  return (
    <aside className="w-full lg:w-64 xl:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-white/[0.08] lg:overflow-y-auto">
      {/* What Lost You The Game Card */}
      {game.primaryLossCause && game.primaryLossCause !== 'Strategic Equilibrium' && (
        <div className="p-5 border-b border-[#E86A50]/20 bg-[#E86A50]/[0.06] border-l-2 border-l-[#E86A50] flex flex-col gap-2">
          <div className="text-[11px] font-mono uppercase tracking-[1.5px] text-[#E86A50] font-700">
            What Lost You The Game
          </div>
          <div className="text-sm font-700 text-[#F7DAC4] leading-snug">{game.primaryLossCause}</div>
          <p className="text-xs text-[#C9B39E] leading-relaxed mb-1">{game.lossCauseDetail}</p>
          {game.lossMoveNum && (
            <button
              type="button"
              onClick={() => onJumpToMove(game.lossMoveNum - 1)}
              className="text-xs font-mono text-[#F39682] bg-[#E86A50]/15 border border-[#E86A50]/35 px-3 py-2.5 min-h-[44px] rounded-lg cursor-pointer font-700 self-start hover:bg-[#E86A50]/25 transition-colors"
            >
              → Go to Move {fullMoveNum} ({game.lossMoveSan})
            </button>
          )}
        </div>
      )}

      {/* Result */}
      <div className="p-5 border-b border-white/[0.06]">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="font-mono text-2xl font-700 text-amber">{game.result}</span>
          <span className="text-xs text-[#A68B76] uppercase font-700">
            {game.won ? 'Won' : game.lost ? 'Lost' : 'Draw'}
          </span>
        </div>
        <p className="text-xs text-[#C9B39E] leading-relaxed">
          {game.won ? 'You outplayed your opponent.' : game.lost ? 'Your opponent found better tactics.' : 'A balanced game.'}
        </p>
      </div>

      {/* Accuracy */}
      <div className="p-5 border-b border-white/[0.06]">
        <div className="text-[11px] font-mono uppercase tracking-[1.6px] text-[#A68B76] mb-3">Accuracy</div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'You', val: game.yacc, color: game.yacc >= 70 ? '#4FAE78' : game.yacc >= 45 ? '#E09A42' : '#E86A50' },
            { label: game.uc === 'white' ? game.black : game.white, val: game.oacc, color: '#C9B39E' },
          ].map(({ label, val, color }) => (
            <div key={label} className="glass rounded-xl p-3 text-center">
              <div className="font-mono text-2xl sm:text-3xl font-700" style={{ color }}>{val}</div>
              <div className="text-[11px] text-[#A68B76] uppercase tracking-wider mt-1 truncate">{label.slice(0, 12)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Move quality */}
      <div className="p-5">
        <div className="text-[11px] font-mono uppercase tracking-[1.6px] text-[#A68B76] mb-4">Move Quality</div>
        <div className="flex flex-col gap-2.5">
          {MQ_DATA.map(q => {
            const n = mq[q.k] || 0;
            const pct = Math.round((n / total) * 100);
            return (
              <div key={q.k} className="grid grid-cols-[20px_1fr_28px] gap-2 items-center">
                <span className="text-center text-sm" style={{ color: q.c }}>{q.i}</span>
                <div>
                  <div className="text-xs mb-1 font-600" style={{ color: q.c }}>{q.n}</div>
                  <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-[transform,opacity,background-color,border-color,color,box-shadow]" style={{ width: `${pct}%`, background: q.c }} />
                  </div>
                </div>
                <span className="font-mono text-xs text-right" style={{ color: q.c }}>{n}</span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

// ── Game list ──────────────────────────────────────────────

function GameList({ games, activeIdx, onSelect }) {
  return (
    <aside className="w-full lg:w-52 xl:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col">
      <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
        <span className="text-xs font-mono uppercase tracking-[1.5px] text-[#A68B76]">Scanned Games</span>
        <span className="text-xs font-mono text-[#A68B76]">{games.length} games</span>
      </div>
      <div className="flex lg:flex-col overflow-x-auto lg:overflow-y-auto lg:flex-1">
        {games.map((g, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            className={`min-w-[175px] lg:min-w-0 lg:w-full text-left px-4 sm:px-5 py-3.5 min-h-[56px] border-r lg:border-r-0 border-b border-white/[0.05] transition-[transform,opacity,background-color,border-color,color,box-shadow] cursor-pointer ${
              i === activeIdx
                ? 'bg-amber/[0.09] border-l-2 border-l-amber'
                : 'border-l-2 border-l-transparent hover:bg-white/[0.03]'
            }`}
          >
            <div className="flex items-center justify-between mb-1 gap-2">
              <span className="text-sm font-600 text-[#F7EFE4] truncate">
                {g.uc === 'white' ? g.black : g.white}
              </span>
              <span className={`text-xs font-700 shrink-0 ${g.won ? 'text-[#4FAE78]' : g.lost ? 'text-[#E86A50]' : 'text-[#C9B39E]'}`}>
                {g.won ? 'Won' : g.lost ? 'Lost' : 'Draw'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#A68B76]">{g.tc} · {g.date}</span>
              <span className="text-xs font-mono text-[#C9B39E]">{g.yacc} acc</span>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}

// ── Main View ──────────────────────────────────────────────

export default function AnalysisView() {
  const {
    games, activeGameIdx, activeMoveIdx, coachPersona,
    setActiveGameIdx, setActiveMoveIdx, navMove,
  } = useChessStore();

  const game = games[activeGameIdx];
  if (!game) return (
    <div className="flex items-center justify-center min-h-[60vh] text-[#A68B76] font-mono text-sm px-4 text-center">
      No game data available. Please analyze your games first.
    </div>
  );

  const moves   = game.moves;
  const fen     = activeMoveIdx >= 0 ? moves[activeMoveIdx]?.fen : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const hlFrom  = activeMoveIdx >= 0 ? moves[activeMoveIdx]?.uci?.slice(0, 2) : null;
  const hlTo    = activeMoveIdx >= 0 ? moves[activeMoveIdx]?.uci?.slice(2, 4) : null;
  const curMove = activeMoveIdx >= 0 ? moves[activeMoveIdx] : null;
  const evalScore = curMove?.evalCp != null ? curMove.evalCp : 0;

  // Dynamic Session Theme colors based on game phase (now preserved in api.js!)
  const phase = curMove?.phase || 'opening';
  const glowStyle =
    phase === 'opening' ? 'rgba(79, 174, 120, 0.22)' :
    phase === 'middlegame' ? 'rgba(226, 125, 56, 0.22)' :
    'rgba(247, 239, 228, 0.14)';

  return (
    <div className="flex flex-col lg:flex-row lg:h-full lg:overflow-hidden">
      {/* Left: Game list */}
      <GameList
        games={games}
        activeIdx={activeGameIdx}
        onSelect={(i) => setActiveGameIdx(i)}
      />

      {/* Center: Board + Move list + Commentary + Controls */}
      <div className="flex-1 flex flex-col min-w-0 lg:overflow-y-auto">
        <div className="flex-1 flex flex-col xl:flex-row items-center justify-center gap-4 sm:gap-5 p-4 sm:p-5 min-w-0">
          {/* Board + Eval bar row */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 w-full max-w-[530px] min-w-0">
            <div className="shrink-0">
              <EvalBar evalScore={evalScore} />
            </div>

            <div
              className="flex-1 min-w-0 max-w-[496px]"
              style={{
                padding: 4,
                borderRadius: 10,
                background: 'transparent',
                boxShadow: `0 12px 48px rgba(0,0,0,0.65), 0 0 30px ${glowStyle}`,
                transition: 'box-shadow 0.4s ease-out',
              }}
            >
              <Board2D
                fen={fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
                hlFrom={hlFrom}
                hlTo={hlTo}
              />
            </div>
          </div>

          {/* Move list */}
          <div className="w-full max-w-[530px] xl:w-56 glass rounded-2xl flex flex-col overflow-hidden h-52 xl:h-[496px] shrink-0">
            <div className="px-4 py-3 border-b border-white/[0.08] shrink-0 flex items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-[1.5px] text-[#A68B76]">Moves</span>
              {curMove && (
                <span className="text-xs font-600 truncate" style={{ color: curMove.imb ? '#4DC7D3' : CLS_COLOR[curMove.cls] }}>
                  {curMove.imb ? '★ Missed Win' : `${CLS_ICON[curMove.cls]} ${curMove.cls}`}
                </span>
              )}
            </div>
            <MoveList
              moves={moves}
              activeMoveIdx={activeMoveIdx}
              onSelect={setActiveMoveIdx}
            />
          </div>
        </div>

        {/* AI Persona Commentary Panel + Move Clock & Best-Move Telemetry */}
        <div
          className="mx-4 sm:mx-6 mb-3 p-4 glass rounded-xl flex items-start gap-3 sm:gap-4 border-l-4"
          style={{ borderLeftColor: PERSONA_COLORS[coachPersona] }}
        >
          <div className="text-2xl p-1 shrink-0" aria-hidden="true">
            {coachPersona === 'grandmaster' && '👑'}
            {coachPersona === 'demon' && '👹'}
            {coachPersona === 'teacher' && '🧘'}
            {coachPersona === 'brutal' && '💀'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="text-xs font-mono font-700 tracking-wider uppercase"
                style={{ color: PERSONA_COLORS[coachPersona] }}
              >
                {PERSONA_NAMES[coachPersona]} Analysis
              </div>
              {curMove && (curMove.timeSpent != null || curMove.clk != null) && (
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  {curMove.timeSpent != null && (
                    <span
                      className={`px-2 py-0.5 rounded-md border ${
                        curMove.timeSpent < 1.8 && (curMove.cls === 'blunder' || curMove.cls === 'mistake')
                          ? 'bg-[#E86A50]/15 border-[#E86A50]/40 text-[#F39682]'
                          : 'bg-white/[0.04] border-white/[0.08] text-[#C9B39E]'
                      }`}
                    >
                      {curMove.timeSpent < 1.8 && (curMove.cls === 'blunder' || curMove.cls === 'mistake') ? '⚡ Rushed · ' : '⏱ '}
                      {curMove.timeSpent.toFixed(1)}s
                    </span>
                  )}
                  {curMove.clk != null && (
                    <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[#A68B76]">
                      Clk {formatClock(curMove.clk)}
                    </span>
                  )}
                </div>
              )}
            </div>
            <p className="text-sm text-[#C9B39E] leading-relaxed mt-1">
              {getCoachMoveInsight(curMove, coachPersona)}
            </p>
            {curMove?.bestMoveUci && ['blunder', 'mistake', 'inaccuracy'].includes(curMove.cls) && (
              <div className="mt-2 text-xs font-mono text-[#4FAE78]">
                Engine Best: <strong className="text-[#F7EFE4]">{formatUciMove(curMove.bestMoveUci, curMove.fenBefore)}</strong>
                {curMove.cp ? <span className="text-[#A68B76]"> (saved {(curMove.cp / 100).toFixed(1)} pawns)</span> : null}
              </div>
            )}
          </div>
        </div>

        {/* Navigation controls */}
        <div className="shrink-0 flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 border-t border-white/[0.08] bg-black/25">
          {[
            { label: '⇤', delta: -999, title: 'First move' },
            { label: '←', delta: -1,   title: 'Previous (←)' },
          ].map(({ label, delta, title }) => (
            <button
              key={label}
              type="button"
              onClick={() => navMove(delta)}
              title={title}
              aria-label={title}
              className="px-3.5 sm:px-4 min-h-[44px] min-w-[44px] glass rounded-lg text-sm font-700 text-[#F7EFE4] hover:bg-amber/15 hover:border-amber/40 transition-[transform,opacity,background-color,border-color,color,box-shadow] cursor-pointer"
            >
              {label}
            </button>
          ))}

          <div className="flex-1 text-center text-xs sm:text-sm font-mono text-[#C9B39E] truncate px-1">
            {curMove ? (
              <>
                <span style={{ color: curMove.imb ? '#4DC7D3' : CLS_COLOR[curMove.cls], fontWeight: 700 }}>
                  {curMove.imb ? 'MISSED WIN' : curMove.cls?.toUpperCase()}
                </span>
                {' '}— Move {Math.ceil((activeMoveIdx + 1) / 2)}: <strong className="text-[#F7DAC4]">{curMove.san}</strong>
              </>
            ) : 'Start position'}
          </div>

          {[
            { label: '→', delta: 1,   title: 'Next (→)' },
            { label: '⇥', delta: 999, title: 'Last move' },
          ].map(({ label, delta, title }) => (
            <button
              key={label}
              type="button"
              onClick={() => navMove(delta)}
              title={title}
              aria-label={title}
              className="px-3.5 sm:px-4 min-h-[44px] min-w-[44px] glass rounded-lg text-sm font-700 text-[#F7EFE4] hover:bg-amber/15 hover:border-amber/40 transition-[transform,opacity,background-color,border-color,color,box-shadow] cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Stats panel */}
      <StatsPanel game={game} onJumpToMove={setActiveMoveIdx} />
    </div>
  );
}
