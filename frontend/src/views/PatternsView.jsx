import React, { useRef, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import useChessStore from '../store/useChessStore';

// ── Shareable Archetype PNG Card Generator ──────────────────

function downloadArchetypeCard({ username, profile, winPct, avgAcc, blRate, gamesCount }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, '#140E0A');
  bg.addColorStop(0.55, '#1D140E');
  bg.addColorStop(1, '#0B0806');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle amber glow
  const glow = ctx.createRadialGradient(930, 210, 20, 930, 210, 380);
  glow.addColorStop(0, 'rgba(226, 125, 56, 0.22)');
  glow.addColorStop(1, 'rgba(226, 125, 56, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  // Outer border
  ctx.strokeStyle = 'rgba(226, 125, 56, 0.38)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 1144, 574);

  // Brand tag
  ctx.fillStyle = '#E27D38';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('CHESS COACH OS · PLAYSTYLE DNA', 68, 86);

  ctx.fillStyle = '#A68B76';
  ctx.font = '18px monospace';
  ctx.fillText(`${username || 'Player'} · ${gamesCount} games analyzed`, 68, 120);

  // Archetype headline (clamped to left column maxWidth=650 to avoid trait-bar overlap)
  ctx.fillStyle = '#F7EFE4';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText(profile.archetype || 'The Universal Strategist', 68, 204, 650);

  ctx.fillStyle = '#E27D38';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`Grandmaster Match: ${profile.famous_player || 'Bobby Fischer'}`, 68, 248, 650);

  // Wrapped description
  ctx.fillStyle = '#C9B39E';
  ctx.font = '20px sans-serif';
  const words = (profile.description || '').split(' ');
  let line = '';
  let y = 300;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 640) {
      ctx.fillText(line, 68, y);
      line = w;
      y += 30;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 68, y);

  // KPI Boxes
  const kpis = [
    { label: 'WIN RATE', val: `${winPct}%`, color: winPct >= 50 ? '#4FAE78' : '#E86A50' },
    { label: 'AVG ACCURACY', val: `${avgAcc}`, color: '#F7DAC4' },
    { label: 'BLUNDER RATE', val: `${blRate}%`, color: blRate < 3 ? '#4FAE78' : '#E09A42' },
  ];
  kpis.forEach((k, idx) => {
    const x = 68 + idx * 215;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(x, 425, 195, 110);
    ctx.strokeStyle = 'rgba(226,125,56,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, 425, 195, 110);

    ctx.fillStyle = '#A68B76';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(k.label, x + 18, 456);

    ctx.fillStyle = k.color;
    ctx.font = 'bold 38px monospace';
    ctx.fillText(k.val, x + 18, 508);
  });

  // Right column: 5 trait bars
  const traits = [
    { label: 'AGGRESSION', val: profile.aggression || 50 },
    { label: 'COMPLEXITY', val: profile.complexity || 50 },
    { label: 'PATIENCE', val: profile.patience || 50 },
    { label: 'DEPTH', val: profile.depth || 50 },
    { label: 'KING SAFETY', val: profile.safety || 50 },
  ];
  ctx.fillStyle = '#A68B76';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('TACTICAL PROFILE', 770, 170);

  traits.forEach((t, idx) => {
    const ty = 215 + idx * 66;
    ctx.fillStyle = '#C9B39E';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(t.label, 770, ty);

    ctx.fillStyle = '#F7DAC4';
    ctx.fillText(`${t.val}`, 1095, ty);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(770, ty + 14, 360, 12);

    ctx.fillStyle = '#E27D38';
    ctx.fillRect(770, ty + 14, Math.round((t.val / 100) * 360), 12);
  });

  // Footer
  ctx.fillStyle = '#8A6D5B';
  ctx.font = '15px monospace';
  ctx.fillText('Stockfish 16 Depth-14 Analysis · chesscoach.os', 68, 578);

  const link = document.createElement('a');
  const safeName = (username || 'player').replace(/[^a-zA-Z0-9_-]/g, '_');
  link.download = `${safeName}-chess-archetype.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ── Metric calculations ────────────────────────────────────

function computeMetrics(games, positions) {
  const allMq = { brilliant: 0, best: 0, excellent: 0, good: 0, book: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
  games.forEach(g => { for (const k in allMq) allMq[k] += (g.mq[k] || 0); });
  const totalMoves = Object.values(allMq).reduce((a, b) => a + b, 0) || 1;

  const wins   = games.filter(g => g.won).length;
  const losses = games.filter(g => g.lost).length;
  const draws  = games.length - wins - losses;
  const avgAcc = (games.reduce((s, g) => s + g.yacc, 0) / games.length).toFixed(1);
  const winPct = Math.round((wins / games.length) * 100);
  const blRate = ((allMq.blunder / totalMoves) * 100).toFixed(1);

  const squareTally = {};
  positions.forEach(pos => {
    const sq = pos.best && pos.best.length >= 4
      ? pos.best.slice(2, 4)
      : pos.played && pos.played.length >= 4
        ? pos.played.slice(2, 4)
        : null;
    if (sq) squareTally[sq] = (squareTally[sq] || 0) + 1;
  });
  let worstSq = 'None', worstCount = 0;
  for (const sq in squareTally) {
    if (squareTally[sq] > worstCount) { worstSq = sq; worstCount = squareTally[sq]; }
  }

  let depthSum = 0, devGames = 0;
  games.forEach(g => {
    let firstDev = -1;
    for (let i = 0; i < g.moves.length; i++) {
      if (['inaccuracy', 'mistake', 'blunder'].includes(g.moves[i].cls)) {
        firstDev = Math.ceil((i + 1) / 2);
        break;
      }
    }
    if (firstDev !== -1) { depthSum += firstDev; devGames++; }
  });
  const avgDeviation = devGames > 0 ? (depthSum / devGames).toFixed(1) : 'N/A';

  const phaseBl = { opening: 0, middlegame: 0, endgame: 0 };
  games.forEach(g => {
    g.moves.forEach(m => {
      if (m.cls === 'blunder' && m.phase && phaseBl[m.phase] !== undefined) {
        phaseBl[m.phase] += 1;
      }
    });
  });
  const totalPhBl = Object.values(phaseBl).reduce((a, b) => a + b, 0) || 1;

  return { allMq, totalMoves, wins, losses, draws, avgAcc, winPct, blRate, worstSq, worstCount, avgDeviation, phaseBl, totalPhBl };
}

// ── Simple accuracy trend canvas ───────────────────────────

function AccuracyTrend({ games }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    if (!W || !H) return;
    canvas.width = W * devicePixelRatio;
    canvas.height = H * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    ctx.clearRect(0, 0, W, H);
    const data = games.map(g => g.yacc);
    const oData = games.map(g => g.oacc);
    const n = data.length;
    if (n < 2) return;

    const px = (i) => (i / (n - 1)) * (W - 36) + 18;
    const py = (v) => H - 18 - ((v / 100) * (H - 36));

    ctx.strokeStyle = 'rgba(220,120,47,0.12)';
    ctx.lineWidth = 1;
    [25, 50, 75].forEach(y => {
      ctx.beginPath(); ctx.moveTo(18, py(y)); ctx.lineTo(W - 18, py(y)); ctx.stroke();
    });

    ctx.beginPath(); ctx.strokeStyle = 'rgba(201,179,158,0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
    oData.forEach((v, i) => i === 0 ? ctx.moveTo(px(i), py(v)) : ctx.lineTo(px(i), py(v)));
    ctx.stroke(); ctx.setLineDash([]);

    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#E27D38'); grad.addColorStop(1, '#F0AB6C');
    ctx.beginPath(); ctx.strokeStyle = grad; ctx.lineWidth = 2.5;
    data.forEach((v, i) => i === 0 ? ctx.moveTo(px(i), py(v)) : ctx.lineTo(px(i), py(v)));
    ctx.stroke();

    data.forEach((v, i) => {
      ctx.beginPath(); ctx.arc(px(i), py(v), 4, 0, Math.PI * 2);
      ctx.fillStyle = '#E27D38'; ctx.fill();
    });

    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillStyle = '#A68B76';
    data.forEach((v, i) => {
      ctx.fillText(`G${i + 1}`, px(i) - 6, H - 4);
    });
  }, [games]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Accuracy trend over recent games"
      className="w-full"
      style={{ height: '120px' }}
    />
  );
}

// ── Custom SVG Radar Chart ──

function RadarChart({ profile }) {
  if (!profile) return null;
  const cx = 150, cy = 120, r = 68;

  const axes = [
    { name: 'Safety', key: 'safety' },
    { name: 'Aggressive', key: 'aggression' },
    { name: 'Complexity', key: 'complexity' },
    { name: 'Patience', key: 'patience' },
    { name: 'Depth', key: 'depth' },
  ];

  const getXY = (val, idx) => {
    const angle = (idx * 2 * Math.PI / 5) - Math.PI / 2;
    const factor = Math.max(0.1, val / 100);
    return {
      x: cx + r * factor * Math.cos(angle),
      y: cy + r * factor * Math.sin(angle),
    };
  };

  const ringPoints = (factor) =>
    Array(5).fill(0).map((_, i) => {
      const angle = (i * 2 * Math.PI / 5) - Math.PI / 2;
      return `${cx + r * factor * Math.cos(angle)},${cy + r * factor * Math.sin(angle)}`;
    }).join(' ');

  const polyPoints = axes.map((ax, idx) => {
    const { x, y } = getXY(profile[ax.key] || 50, idx);
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg
      viewBox="0 0 300 240"
      role="img"
      aria-label={`Playstyle radar chart: Safety ${profile.safety || 50}, Aggressive ${profile.aggression || 50}, Complexity ${profile.complexity || 50}, Patience ${profile.patience || 50}, Depth ${profile.depth || 50}`}
      className="w-full max-w-[300px] h-auto mx-auto block"
    >
      <defs>
        <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(226,125,56,0.28)" />
          <stop offset="100%" stopColor="rgba(226,125,56,0)" />
        </radialGradient>
      </defs>

      {[0.25, 0.5, 0.75, 1.0].map((f, i) => (
        <polygon key={i} points={ringPoints(f)} fill="none" stroke="rgba(226,125,56,0.12)" strokeWidth="1" />
      ))}

      {Array(5).fill(0).map((_, i) => {
        const angle = (i * 2 * Math.PI / 5) - Math.PI / 2;
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + r * Math.cos(angle)}
            y2={cy + r * Math.sin(angle)}
            stroke="rgba(226,125,56,0.12)"
            strokeWidth="1"
          />
        );
      })}

      <polygon points={polyPoints} fill="url(#radar-glow)" />
      <polygon points={polyPoints} fill="rgba(226,125,56,0.16)" stroke="#E27D38" strokeWidth="2" />

      {axes.map((ax, idx) => {
        const { x, y } = getXY(profile[ax.key] || 50, idx);
        return (
          <g key={idx}>
            <circle cx={x} cy={y} r="3.5" fill="#E27D38" />
            <circle cx={x} cy={y} r="6.5" fill="none" stroke="#E27D38" strokeWidth="0.9" opacity="0.45" />
          </g>
        );
      })}

      {axes.map((ax, idx) => {
        const angle = (idx * 2 * Math.PI / 5) - Math.PI / 2;
        const labelR = r + 16;
        const x = cx + labelR * Math.cos(angle);
        const y = cy + labelR * Math.sin(angle);

        let textAnchor = 'middle';
        if (Math.cos(angle) > 0.15) textAnchor = 'start';
        else if (Math.cos(angle) < -0.15) textAnchor = 'end';

        return (
          <text
            key={idx}
            x={x}
            y={y + 3.5}
            textAnchor={textAnchor}
            fill="#C9B39E"
            fontSize="11"
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="bold"
            letterSpacing="0.4px"
          >
            {ax.name.toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
}

// ── Bento card ─────────────────────────────────────────────

function BentoCard({ label, hero, sub, sub2, heroColor, spanClass = '', children, style }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`bn rounded-2xl min-w-0 ${spanClass}`}
      style={style}
    >
      {label && <div className="bn-lbl">{label}</div>}
      {hero !== undefined && hero !== null && <div className="bn-hero" style={{ color: heroColor }}>{hero}</div>}
      {sub && <div className="bn-sub">{sub}</div>}
      {sub2 && <div className="text-xs text-[#A68B76] leading-relaxed mt-1">{sub2}</div>}
      {children}
    </motion.div>
  );
}

// ── Move quality row ───────────────────────────────────────

function QualityRow({ icon, name, color, count, total }) {
  const pct = Math.round((count / total) * 100);
  return (
    <div className="grid grid-cols-[18px_1fr_28px] gap-2 items-center mb-2.5">
      <span className="text-center text-sm" style={{ color }}>{icon}</span>
      <div>
        <div className="text-xs font-600 mb-1" style={{ color }}>{name}</div>
        <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
        </div>
      </div>
      <span className="font-mono text-xs text-right" style={{ color }}>{count}</span>
    </div>
  );
}

// ── Phase bar ──────────────────────────────────────────────

function PhaseBar({ label, count, mistakes = 0, total, color }) {
  const pct = Math.round((count / total) * 100);
  return (
    <div className="mb-3">
      <div className="flex items-center gap-3">
        <span className="text-xs text-[#C9B39E] w-24 shrink-0">{label}</span>
        <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
        </div>
        <span className="font-mono text-xs w-9 text-right" style={{ color }}>{pct}%</span>
      </div>
      {mistakes > 0 && (
        <div className="text-[11px] font-mono text-[#A68B76] pl-[108px] mt-0.5">
          {count} blunders · {mistakes} mistakes
        </div>
      )}
    </div>
  );
}

// ── Main view ──────────────────────────────────────────────

export default function PatternsView() {
  const {
    games,
    positions,
    username,
    psychProfile,
    totalMissedBrilliancies,
    insights,
    pieceBlunders,
    mistakesByPhase,
    castlingDelayPercent,
  } = useChessStore();

  const [cardSaved, setCardSaved] = useState(false);

  const metrics = useMemo(
    () => computeMetrics(games, positions),
    [games, positions]
  );

  const sortedPieces = useMemo(() => {
    const entries = Object.entries(pieceBlunders || {}).filter(([, c]) => c > 0);
    entries.sort((a, b) => b[1] - a[1]);
    return entries;
  }, [pieceBlunders]);

  if (!games.length) return (
    <div className="flex items-center justify-center min-h-[60vh] text-[#A68B76] font-mono text-sm px-4 text-center">
      No data yet. Please analyze games first.
    </div>
  );

  const { allMq, totalMoves, wins, losses, draws, avgAcc, winPct, blRate,
          worstSq, worstCount, avgDeviation, phaseBl, totalPhBl } = metrics;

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

  const profile = psychProfile || {
    archetype: 'The Universal Strategist',
    famous_player: 'Bobby Fischer',
    description: 'You play a balanced, classical style of chess. You transition smoothly between solid pawn structures and sharp tactical counters.',
    strengths: ['Clear active piece play', 'Solid development structure', 'Classical space control'],
    weaknesses: ['Reluctance to take extreme risks', 'Occasional dogmatic thinking'],
    aggression: 50, patience: 50, complexity: 50, depth: 50, safety: 50,
    tilt_warnings: ['Maintain focus after material losses.'],
    recommended_opening_white: 'London System / Ruy Lopez',
    recommended_opening_black: 'Caro-Kann Defense',
    opening_reason: 'Matches solid structures and long-term endgame squeezes.',
    queen_loss_drop: 0, rushing_blunders: 0, blunder_chains: 0,
  };

  const maxPieceCount = sortedPieces.length > 0 ? sortedPieces[0][1] : 1;

  const handleShareCard = () => {
    downloadArchetypeCard({
      username,
      profile,
      winPct,
      avgAcc,
      blRate,
      gamesCount: games.length,
    });
    setCardSaved(true);
    setTimeout(() => setCardSaved(false), 2500);
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-3">
          <h2 className="font-outfit text-xl sm:text-2xl font-800 text-[#F7EFE4]">Chess Performance Intelligence</h2>
          <span className="font-mono text-xs text-[#A68B76]">
            {username} · {games.length} {games.length === 1 ? 'game' : 'games'} scanned
          </span>
        </div>
        <button
          type="button"
          onClick={handleShareCard}
          className="btn-secondary !py-2 !px-4 !min-h-[42px] text-xs font-mono self-start sm:self-auto"
        >
          {cardSaved ? '✓ Archetype PNG Saved' : '↓ Share Archetype Card (.png)'}
        </button>
      </div>

      {/* Responsive Bento grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto pb-10">
        {/* Row 1: Core KPIs */}
        <BentoCard
          label="Win Rate"
          hero={`${winPct}%`}
          heroColor={winPct >= 50 ? '#4FAE78' : '#E86A50'}
          sub={`${wins}W · ${losses}L · ${draws}D`}
        />
        <BentoCard
          label="Avg Accuracy"
          hero={avgAcc}
          heroColor={avgAcc >= 70 ? '#4FAE78' : avgAcc >= 45 ? '#E09A42' : '#E86A50'}
          sub={`across ${games.length} ${games.length === 1 ? 'game' : 'games'}`}
        />
        <BentoCard
          label="Blunder Rate"
          hero={`${blRate}%`}
          heroColor={blRate < 2.5 ? '#4FAE78' : blRate < 5.5 ? '#E09A42' : '#E86A50'}
          sub="target: under 2%"
        />
        <BentoCard
          label="Missed Wins"
          hero={totalMissedBrilliancies}
          heroColor="#4DC7D3"
          sub="winning edges dropped ≥150cp"
        />

        {/* Row 2: Chess Personality Profile & SVG Radar Chart */}
        <BentoCard label="Playstyle Analysis" spanClass="sm:col-span-2" style={{ background: 'rgba(26,18,14,0.68)' }}>
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="flex flex-wrap items-baseline gap-2 mb-2">
                <span className="font-outfit font-900 text-xl sm:text-2xl text-amber">{profile.archetype}</span>
                <span className="text-xs font-mono text-[#A68B76]">vs {profile.famous_player}</span>
              </div>
              <p className="text-sm text-[#C9B39E] leading-relaxed mb-4">{profile.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.06]">
              <div>
                <div className="text-[11px] font-mono font-700 uppercase tracking-wider text-[#4FAE78] mb-1.5">Strengths</div>
                <ul className="list-disc pl-4 text-xs text-[#C9B39E] space-y-1">
                  {(profile.strengths || []).slice(0, 3).map((st, i) => <li key={i}>{st}</li>)}
                </ul>
              </div>
              <div>
                <div className="text-[11px] font-mono font-700 uppercase tracking-wider text-[#E86A50] mb-1.5">Weaknesses</div>
                <ul className="list-disc pl-4 text-xs text-[#C9B39E] space-y-1">
                  {(profile.weaknesses || []).slice(0, 3).map((wk, i) => <li key={i}>{wk}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </BentoCard>

        <BentoCard label="Playstyle Mapping" spanClass="sm:col-span-2">
          <div className="flex items-center justify-center py-2 h-full">
            <RadarChart profile={profile} />
          </div>
        </BentoCard>

        {/* Row 2.5: Engine Coaching Insights + Piece Vulnerability & Castling */}
        {(insights || []).length > 0 && (
          <BentoCard label="Key Coaching Insights" spanClass="sm:col-span-2">
            <div className="flex flex-col gap-2.5 mt-1">
              {insights.slice(0, 4).map((ins, idx) => {
                const isHigh = ins.severity === 'high';
                return (
                  <div
                    key={idx}
                    className={`glass rounded-xl p-3 border-l-2 ${
                      isHigh ? 'border-l-[#E86A50] bg-[#E86A50]/[0.05]' : 'border-l-[#E09A42] bg-[#E09A42]/[0.04]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-700 text-[#F7EFE4]">{ins.title}</span>
                      <span
                        className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                          isHigh ? 'bg-[#E86A50]/20 text-[#F39682]' : 'bg-[#E09A42]/20 text-[#E09A42]'
                        }`}
                      >
                        {ins.severity || 'medium'}
                      </span>
                    </div>
                    <p className="text-xs text-[#C9B39E] leading-relaxed m-0">{ins.detail}</p>
                  </div>
                );
              })}
            </div>
          </BentoCard>
        )}

        <BentoCard label="Most Vulnerable Pieces" spanClass={(insights || []).length > 0 ? 'sm:col-span-2' : 'sm:col-span-2 lg:col-span-4'}>
          <div className="flex flex-col justify-between h-full gap-3">
            {sortedPieces.length > 0 ? (
              <div className="space-y-2.5 mt-1">
                {sortedPieces.slice(0, 5).map(([piece, cnt]) => {
                  const widthPct = Math.max(12, Math.round((cnt / maxPieceCount) * 100));
                  return (
                    <div key={piece} className="flex items-center gap-3">
                      <span className="text-xs capitalize text-[#F7DAC4] w-20 font-mono shrink-0">{piece}</span>
                      <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className="h-full bg-[#E86A50] rounded-full" style={{ width: `${widthPct}%` }} />
                      </div>
                      <span className="font-mono text-xs text-[#F39682] w-16 text-right shrink-0">
                        {cnt} {cnt === 1 ? 'blunder' : 'blunders'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#A68B76]">No recurring piece-specific blunders detected.</p>
            )}

            {castlingDelayPercent !== null && (
              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-xs text-[#C9B39E]">Games without castling by move 15</span>
                <span
                  className={`font-mono text-sm font-700 ${
                    castlingDelayPercent > 40 ? 'text-[#E86A50]' : 'text-[#4FAE78]'
                  }`}
                >
                  {castlingDelayPercent}%
                </span>
              </div>
            )}
          </div>
        </BentoCard>

        {/* Row 3: Tilt Detection System */}
        <BentoCard label="Tilt & Composure Analysis" spanClass="sm:col-span-2" style={{ borderLeft: '3px solid #E86A50', background: 'rgba(30,10,10,0.48)' }}>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="glass rounded-xl p-2.5 text-center">
                <div className="font-mono text-lg sm:text-xl font-700 text-[#E86A50]">{profile.queen_loss_drop}%</div>
                <div className="text-[11px] text-[#A68B76] uppercase mt-0.5 leading-tight">Queen Loss Drop</div>
              </div>
              <div className="glass rounded-xl p-2.5 text-center">
                <div className="font-mono text-lg sm:text-xl font-700 text-amber">{profile.rushing_blunders}</div>
                <div className="text-[11px] text-[#A68B76] uppercase mt-0.5 leading-tight">Rushing Errors</div>
              </div>
              <div className="glass rounded-xl p-2.5 text-center">
                <div className="font-mono text-lg sm:text-xl font-700 text-[#F39682]">{profile.blunder_chains}</div>
                <div className="text-[11px] text-[#A68B76] uppercase mt-0.5 leading-tight">Blunder Chains</div>
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-1">
              {(profile.tilt_warnings || []).length > 0 ? (
                profile.tilt_warnings.map((warn, i) => (
                  <div key={i} className="glass rounded-xl p-3 text-xs text-[#F39682] leading-relaxed border border-[#E86A50]/20 bg-[#E86A50]/10">
                    {warn}
                  </div>
                ))
              ) : (
                <div className="glass rounded-xl p-3 text-xs text-[#4FAE78] leading-relaxed border border-[#4FAE78]/20 bg-[#4FAE78]/10">
                  ✓ Tilt metrics nominal. You maintain complete emotional composure and consistent move pacing.
                </div>
              )}
            </div>
          </div>
        </BentoCard>

        {/* Tactical Hotspot */}
        <BentoCard
          label="Tactical Hotspot"
          hero={worstSq.toUpperCase()}
          heroColor="#E86A50"
          sub={`${worstCount} tactical ${worstCount === 1 ? 'error' : 'errors'} on this square`}
          sub2={`Check defensive piece coverage on ${worstSq.toUpperCase()}. Missed tactics on this square cost you material.`}
        />

        {/* Opening Adherence */}
        <BentoCard
          label="Opening Adherence"
          hero={`M${avgDeviation}`}
          heroColor="#F7DAC4"
          sub="avg move before first inaccuracy"
          sub2={`You typically deviate from theory around turn ${Math.floor(parseFloat(avgDeviation) || 0)}. Study structures beyond book prep.`}
        />

        {/* Row 4: Opening DNA Recommender */}
        <BentoCard label="Recommended Openings" spanClass="sm:col-span-2" style={{ background: 'rgba(226,125,56,0.03)' }}>
          <div className="flex flex-col h-full justify-between gap-3">
            <p className="text-sm text-[#C9B39E] leading-relaxed">{profile.opening_reason}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="glass rounded-xl p-3.5 border border-amber/15">
                <span className="text-[10px] font-mono text-[#A68B76] uppercase tracking-wider block mb-1">Recommended White</span>
                <span className="text-sm font-outfit font-700 text-[#F7DAC4]">{profile.recommended_opening_white}</span>
              </div>
              <div className="glass rounded-xl p-3.5 border border-amber/15">
                <span className="text-[10px] font-mono text-[#A68B76] uppercase tracking-wider block mb-1">Recommended Black</span>
                <span className="text-sm font-outfit font-700 text-[#F7DAC4]">{profile.recommended_opening_black}</span>
              </div>
            </div>
          </div>
        </BentoCard>

        {/* Move quality */}
        <BentoCard label="Move Quality Overview">
          <div className="max-h-[170px] overflow-y-auto pr-1">
            {MQ_DATA.map(q => (
              <QualityRow key={q.k} icon={q.i} name={q.n} color={q.c} count={allMq[q.k] || 0} total={totalMoves} />
            ))}
          </div>
        </BentoCard>

        {/* Phase distribution */}
        <BentoCard label="Errors by Phase">
          <PhaseBar label="Opening"    count={phaseBl.opening || 0}    mistakes={mistakesByPhase?.opening || 0}    total={totalPhBl} color="#E09A42" />
          <PhaseBar label="Middlegame" count={phaseBl.middlegame || 0} mistakes={mistakesByPhase?.middlegame || 0} total={totalPhBl} color="#E86A50" />
          <PhaseBar label="Endgame"    count={phaseBl.endgame || 0}    mistakes={mistakesByPhase?.endgame || 0}    total={totalPhBl} color="#E09A42" />
        </BentoCard>

        {/* Accuracy trend */}
        <div className="bn sm:col-span-2 lg:col-span-4 rounded-2xl p-5">
          <div className="bn-lbl mb-3">Accuracy Trend Over Time</div>
          <AccuracyTrend games={games} />
          <div className="flex gap-6 mt-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-amber rounded-full" />
              <span className="text-xs text-[#C9B39E]">You</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-px bg-[#A68B76] rounded-full" style={{ borderTop: '1px dashed' }} />
              <span className="text-xs text-[#C9B39E]">Opponent</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
