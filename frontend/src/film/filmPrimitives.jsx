import React from 'react';

// ─── Chess Coach OS Film Tokens (100% website-adapted) ────────────────────────
export const FILM_W = 1280;
export const FILM_H = 720;
export const FILM_DURATION = 60.0;

export const T = {
  bg: '#0A0805',
  surface: '#140E0B',
  surfaceElev: '#1D140F',
  ink: '#F7EFE4',
  ink2: '#C9B39E',
  ink3: '#A68B76',
  accent: '#E27D38',
  accentLt: '#F0AB6C',
  accentSoft: 'rgba(226,125,56,0.14)',
  accentBorder: 'rgba(226,125,56,0.42)',
  danger: '#E86A50',
  dangerSoft: 'rgba(232,106,80,0.15)',
  warn: '#E5B84B',
  warnSoft: 'rgba(229,184,75,0.14)',
  info: '#4DC7D3',
  infoSoft: 'rgba(77,199,211,0.14)',
  blue: '#6BA3DC',
  blueSoft: 'rgba(107,163,220,0.14)',
  success: '#4FAE78',
  successSoft: 'rgba(79,174,120,0.16)',
  sqLt: '#DEDBC8',
  sqDk: '#8B6250',
  hairline: 'rgba(247,239,228,0.10)',
  grid: 'rgba(226,125,56,0.055)',
  nightBg: '#060403',
};

// ─── Exact Audio-Locked Beat Boundaries (Kokoro atempo=1.1647) ────────────────
export const BEATS = [
  { start: 0.00, end: 7.25, label: 'Friction' },
  { start: 7.25, end: 16.36, label: 'Import' },
  { start: 16.36, end: 25.28, label: 'Grades' },
  { start: 25.28, end: 33.69, label: 'Patterns' },
  { start: 33.69, end: 43.27, label: 'Coach' },
  { start: 43.27, end: 51.46, label: 'Drill' },
  { start: 51.46, end: 60.00, label: 'Local' },
];

// ─── Pure f(t) Deterministic Easing Helpers ───────────────────────────────────
export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const seg = (t, start, dur) => clamp((t - start) / Math.max(dur, 0.0001));
export const lerp = (a, b, p) => a + (b - a) * p;

export const expoOut = (x) => {
  const c = clamp(x);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
};

export const accelExit = (x) => {
  const c = clamp(x);
  return c * c;
};

export const easeIO = (x) => {
  const c = clamp(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

export const env = (t, inStart, inDur, outStart, outDur) => {
  if (t < inStart) return 0;
  if (t > outStart + outDur) return 0;
  if (t < inStart + inDur) return expoOut(seg(t, inStart, inDur));
  if (t > outStart) return 1 - accelExit(seg(t, outStart, outDur));
  return 1;
};

/** Deterministic damped impact shake (zero Math.random, pure f(t)) */
export const impactShake = (t, at, dur = 0.34, amp = 7) => {
  const p = seg(t, at, dur);
  if (p <= 0 || p >= 1) return { x: 0, y: 0 };
  const decay = (1 - p) * (1 - p);
  return {
    x: Math.sin(p * Math.PI * 7) * amp * decay,
    y: Math.cos(p * Math.PI * 5) * (amp * 0.45) * decay,
  };
};

// ─── GPU-Cached Static Film Grain (Zero feTurbulence) ─────────────────────────
export const FilmGrain = React.memo(function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 opacity-[0.036]"
      style={{
        backgroundImage:
          'radial-gradient(rgba(247,239,228,0.9) 0.5px, transparent 0.5px), radial-gradient(rgba(226,125,56,0.5) 0.5px, transparent 0.5px)',
        backgroundSize: '3px 3px, 5px 5px',
        backgroundPosition: '0 0, 1.5px 1.5px',
      }}
    />
  );
});

// ─── Architectural Registration Marks ─────────────────────────────────────────
export const RegistrationMarks = React.memo(function RegistrationMarks() {
  const markStyle = {
    position: 'absolute',
    width: 12,
    height: 12,
    color: 'rgba(226,125,56,0.34)',
    fontFamily: 'JetBrains Mono, monospace',
    fontSize: 12,
    lineHeight: '12px',
    textAlign: 'center',
    pointerEvents: 'none',
    userSelect: 'none',
  };
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
      <span style={{ ...markStyle, top: 20, left: 20 }}>+</span>
      <span style={{ ...markStyle, top: 20, right: 20 }}>+</span>
      <span style={{ ...markStyle, bottom: 20, left: 20 }}>+</span>
      <span style={{ ...markStyle, bottom: 20, right: 20 }}>+</span>
    </div>
  );
});

// ─── Diagonal Specular Light Sheen (GPU translate3d, Zero Blur) ───────────────
export function SpecularSheen({ t, at, dur = 0.85, opacity = 0.24 }) {
  const p = seg(t, at, dur);
  if (p <= 0 || p >= 1) return null;
  const ep = easeIO(p);
  const xPct = lerp(-120, 220, ep);
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        borderRadius: 'inherit',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-30%',
          left: 0,
          width: '44%',
          height: '160%',
          background: `linear-gradient(105deg, transparent 0%, rgba(247,239,228,${opacity}) 50%, transparent 100%)`,
          transform: `translate3d(${xPct.toFixed(1)}%, 0, 0) skewX(-18deg)`,
          willChange: 'transform',
        }}
      />
    </div>
  );
}

// ─── Swift Word-by-Word Blur+Rise Kinetic Captions ────────────────────────────
export function KineticWords({
  text,
  t,
  start,
  outStart,
  stagger = 0.045,
  size = 44,
  align = 'left',
  className = '',
}) {
  const exitP = t > outStart ? accelExit(seg(t, outStart, 0.18)) : 0;
  if (t < start - 0.03 || exitP >= 1) return null;

  const words = text.split(/\s+/);
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: '0.24em',
        fontFamily: 'Outfit, sans-serif',
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: '-0.03em',
        color: T.ink,
        opacity: 1 - exitP,
        transform: `translate3d(0, ${(-12 * exitP).toFixed(2)}px, 0)`,
        textRendering: 'geometricPrecision',
      }}
    >
      {words.map((raw, i) => {
        const m = raw.match(/^\*([^*]+)\*([.,!?:;]*)$/);
        const word = m ? m[1] : raw;
        const punct = m ? m[2] : '';
        const isKw = Boolean(m);
        const wP = expoOut(seg(t, start + i * stagger, 0.24));
        const boxP = isKw ? expoOut(seg(t, start + i * stagger + 0.06, 0.20)) : 0;

        return (
          <span
            key={`${raw}-${i}`}
            style={{
              display: 'inline-flex',
              alignItems: 'baseline',
              position: 'relative',
              opacity: wP,
              transform: `translate3d(0, ${((1 - wP) * 12).toFixed(2)}px, 0)`,
              filter: wP < 0.99 ? `blur(${((1 - wP) * 4).toFixed(2)}px)` : 'none',
            }}
          >
            {isKw ? (
              <span style={{ position: 'relative', display: 'inline-block', padding: '0 0.14em' }}>
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: '2px -2px',
                    border: `1.5px dashed ${T.accent}`,
                    borderRadius: 6,
                    background: 'rgba(226,125,56,0.14)',
                    opacity: boxP,
                    transform: `scaleX(${(0.72 + 0.28 * boxP).toFixed(3)})`,
                    transformOrigin: 'left center',
                  }}
                />
                <span
                  style={{
                    position: 'relative',
                    color: T.accent,
                    fontStyle: 'italic',
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    fontWeight: 500,
                  }}
                >
                  {word}
                </span>
              </span>
            ) : (
              <span>{word}</span>
            )}
            {punct && <span>{punct}</span>}
          </span>
        );
      })}
    </div>
  );
}

// ─── Focus Highlight Box (Parent-Relative) ────────────────────────────────────
export function FocusBox({ show, color = T.accent, className = '' }) {
  if (show <= 0.01) return null;
  const p = expoOut(show);
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: -5,
        border: `2px solid ${color}`,
        borderRadius: 12,
        boxShadow: `0 0 0 4px ${color}22`,
        opacity: p,
        transform: `scale(${(1.05 - 0.05 * p).toFixed(3)})`,
        pointerEvents: 'none',
      }}
    />
  );
}

// ─── Expanding Click Ring / Shockwave ─────────────────────────────────────────
export function ClickRing({ x, y, t, at, size = 64, color = T.accent }) {
  const p = seg(t, at, 0.46);
  if (p <= 0 || p >= 1) return null;
  const ep = expoOut(p);
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: '999px',
        border: `2px solid ${color}`,
        opacity: 1 - ep,
        transform: `scale(${(0.32 + 1.32 * ep).toFixed(3)})`,
        pointerEvents: 'none',
        zIndex: 35,
      }}
    />
  );
}

// ─── Crisp Vector Cursor ──────────────────────────────────────────────────────
export function Cursor({ x, y, clicking = 0, opacity = 1 }) {
  if (opacity <= 0.01) return null;
  const sc = 1 - 0.16 * clicking;
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`,
        transformOrigin: '4px 4px',
        opacity,
        pointerEvents: 'none',
        zIndex: 38,
        filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.55))',
      }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 3L20 11L12.5 13L10 20.5L4 3Z"
          fill="#F7EFE4"
          stroke="#0A0805"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// ─── Persistent Mono HUD + 7-Stage Animated Stepper Pill ──────────────────────
const STAGE_LABELS = BEATS.map((b) => b.label);

export function StageHUD({ t, activeStage, isNight = false }) {
  const fg = isNight ? '#F7EFE4' : T.ink;
  const muted = isNight ? '#C9B39E' : T.ink3;
  const line = isNight ? 'rgba(247,239,228,0.14)' : T.hairline;

  const mm = String(Math.floor(t / 60)).padStart(2, '0');
  const ss = String(Math.floor(t % 60)).padStart(2, '0');
  const frameNum = String(Math.min(3600, Math.floor(t * 60))).padStart(4, '0');
  const progressPct = clamp(t / FILM_DURATION) * 100;
  const dotPulse = 0.55 + 0.45 * Math.sin(t * 5.2);

  return (
    <div
      className="pointer-events-none absolute left-0 right-0 top-0 z-30 flex flex-col"
      style={{ color: fg }}
    >
      {/* Top 2px Film Progress Rail */}
      <div style={{ height: 2, width: '100%', background: 'rgba(247,239,228,0.06)' }}>
        <div
          style={{
            height: '100%',
            width: `${progressPct.toFixed(2)}%`,
            background: `linear-gradient(90deg, ${T.accent} 0%, ${T.accentLt} 100%)`,
          }}
        />
      </div>

      <div
        className="flex items-center justify-between px-10 py-3"
        style={{ borderBottom: `1px solid ${line}` }}
      >
        <div className="flex items-center gap-2.5 font-mono text-xs tracking-wide">
          <span
            aria-hidden="true"
            style={{
              width: 7,
              height: 7,
              borderRadius: '999px',
              background: T.accent,
              opacity: dotPulse,
              boxShadow: `0 0 8px ${T.accent}`,
            }}
          />
          <span style={{ fontWeight: 600 }}>CHESS COACH OS</span>
          <span style={{ color: muted }}>/ STOCKFISH 16 · DEPTH-14</span>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular-nums" style={{ color: muted }}>
          <span style={{ color: 'rgba(226,125,56,0.72)' }}>{`F${frameNum}`}</span>
          <span>{`0${activeStage + 1}/07`}</span>
          <span>{`${mm}:${ss} / 01:00`}</span>
        </div>
      </div>

      {/* 7-Stage Stepper Pill */}
      <div className="flex justify-center pt-2">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] tracking-wide"
          style={{
            background: isNight ? 'rgba(20,14,11,0.92)' : 'rgba(20,14,11,0.84)',
            border: `1px solid ${line}`,
          }}
        >
          {STAGE_LABELS.map((label, i) => {
            const active = i === activeStage;
            return (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: active ? '2px 8px' : '2px 3px',
                  borderRadius: 999,
                  background: active ? 'rgba(226,125,56,0.22)' : 'transparent',
                  border: active ? `1px solid ${T.accentBorder}` : '1px solid transparent',
                }}
              >
                <span
                  style={{
                    width: active ? 6 : 5,
                    height: active ? 6 : 5,
                    borderRadius: '999px',
                    background: active ? T.accent : i < activeStage ? T.success : 'rgba(247,239,228,0.22)',
                  }}
                />
                {active && (
                  <span style={{ color: T.ink, fontWeight: 600 }}>{label}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Animated Stockfish Centipawn Evaluation Sparkline ────────────────────────
export function EvalSparkline({ progress = 1, width = 340, height = 74 }) {
  // Normalized y points (0 = top White winning, height = bottom Black winning)
  const pts = [
    [0, 34], [38, 32], [76, 36], [114, 30], [152, 42],
    [190, 12], [228, 62], [266, 65], [304, 58], [340, 68],
  ];
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
  const totalLen = 430;
  const p = clamp(progress);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="eval-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={T.success} />
          <stop offset="55%" stopColor={T.accent} />
          <stop offset="100%" stopColor={T.danger} />
        </linearGradient>
      </defs>
      {/* Zero evaluation baseline */}
      <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="rgba(247,239,228,0.14)" strokeDasharray="3 4" strokeWidth="1" />
      <path d={d} fill="none" stroke="rgba(247,239,228,0.08)" strokeWidth="2" />
      <path
        d={d}
        fill="none"
        stroke="url(#eval-line-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={totalLen}
        strokeDashoffset={totalLen * (1 - p)}
      />
      {/* Peak missed win dot */}
      {p > 0.56 && (
        <circle cx={190} cy={12} r="4.5" fill={T.info} stroke="#0A0805" strokeWidth="1.5" />
      )}
      {/* Blunder cliff dot */}
      {p > 0.68 && (
        <g>
          <circle cx={228} cy={62} r="5.5" fill={T.danger} stroke="#0A0805" strokeWidth="1.5" />
          <circle cx={228} cy={62} r="10" fill="none" stroke={T.danger} strokeWidth="1.2" opacity="0.55" />
        </g>
      )}
    </svg>
  );
}

// ─── Crisp Mini Chessboard with Live Piece Glides & Coordinates ───────────────
export const PIECE_GLYPHS = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

export function sqToCenter(alg, size) {
  const sq = size / 8;
  const file = alg.charCodeAt(0) - 97;
  const rank = 8 - parseInt(alg[1], 10);
  return { x: file * sq + sq / 2, y: rank * sq + sq / 2 };
}

export function MiniBoard({
  fen,
  size = 320,
  highlight = [],
  bestArrow = null,
  pulseSquare = null,
  pulseP = 0,
  movingPiece = null, // { piece: 'Q', from: 'f3', to: 'f7', progress: 0..1, trailColor?: string }
  coordinates = true,
  shake = { x: 0, y: 0 },
}) {
  const rows = fen.split(' ')[0].split('/');
  const sq = size / 8;
  const hideFrom = movingPiece && movingPiece.progress > 0.01 && movingPiece.progress < 0.999 ? movingPiece.from : null;

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: 10,
        overflow: 'hidden',
        border: '1px solid rgba(226,125,56,0.34)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.72)',
        transform: (shake.x || shake.y) ? `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0)` : undefined,
        backfaceVisibility: 'hidden',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 1fr)',
          gridTemplateRows: 'repeat(8, 1fr)',
          width: '100%',
          height: '100%',
        }}
      >
        {rows.flatMap((rowStr, rIdx) => {
          const cells = [];
          let cIdx = 0;
          for (const ch of rowStr) {
            if (ch >= '1' && ch <= '8') {
              const empty = parseInt(ch, 10);
              for (let e = 0; e < empty; e++) {
                const file = String.fromCharCode(97 + cIdx);
                const rank = 8 - rIdx;
                const alg = `${file}${rank}`;
                const isLight = (rIdx + cIdx) % 2 === 0;
                const hl = highlight.find(h => h.sq === alg);
                cells.push(
                  <div
                    key={`${rIdx}-${cIdx}`}
                    style={{
                      position: 'relative',
                      background: hl ? hl.bg : isLight ? T.sqLt : T.sqDk,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {coordinates && cIdx === 0 && (
                      <span style={{ position: 'absolute', top: 2, left: 3, fontSize: Math.max(8, sq * 0.21), fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: isLight ? '#6B483A' : '#DEDBC8', opacity: 0.72 }}>
                        {rank}
                      </span>
                    )}
                    {coordinates && rIdx === 7 && (
                      <span style={{ position: 'absolute', bottom: 1, right: 3, fontSize: Math.max(8, sq * 0.21), fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: isLight ? '#6B483A' : '#DEDBC8', opacity: 0.72 }}>
                        {file}
                      </span>
                    )}
                    {pulseSquare === alg && pulseP > 0 && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 2,
                          border: `2.5px solid ${T.accent}`,
                          borderRadius: 4,
                          opacity: pulseP,
                        }}
                      />
                    )}
                  </div>
                );
                cIdx++;
              }
            } else {
              const file = String.fromCharCode(97 + cIdx);
              const rank = 8 - rIdx;
              const alg = `${file}${rank}`;
              const isLight = (rIdx + cIdx) % 2 === 0;
              const isWhite = ch === ch.toUpperCase();
              const hl = highlight.find(h => h.sq === alg);
              const hidden = hideFrom === alg;
              cells.push(
                <div
                  key={`${rIdx}-${cIdx}`}
                  style={{
                    position: 'relative',
                    background: hl ? hl.bg : isLight ? T.sqLt : T.sqDk,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: sq * 0.72,
                    lineHeight: 1,
                    color: isWhite ? '#FFFFFF' : '#16110E',
                    textShadow: isWhite
                      ? '0 1px 3px rgba(0,0,0,0.85), 0 0 1px rgba(0,0,0,0.9)'
                      : '0 1px 1px rgba(255,255,255,0.22)',
                    userSelect: 'none',
                  }}
                >
                  {coordinates && cIdx === 0 && (
                    <span style={{ position: 'absolute', top: 2, left: 3, fontSize: Math.max(8, sq * 0.21), fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: isLight ? '#6B483A' : '#DEDBC8', opacity: 0.72, textShadow: 'none' }}>
                      {rank}
                    </span>
                  )}
                  {coordinates && rIdx === 7 && (
                    <span style={{ position: 'absolute', bottom: 1, right: 3, fontSize: Math.max(8, sq * 0.21), fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: isLight ? '#6B483A' : '#DEDBC8', opacity: 0.72, textShadow: 'none' }}>
                      {file}
                    </span>
                  )}
                  {!hidden && (PIECE_GLYPHS[ch] || '')}
                  {pulseSquare === alg && pulseP > 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 2,
                        border: `2.5px solid ${T.accent}`,
                        borderRadius: 4,
                        opacity: pulseP,
                      }}
                    />
                  )}
                </div>
              );
              cIdx++;
            }
          }
          return cells;
        })}
      </div>

      {/* Best-Move Vector Arrow */}
      {bestArrow && bestArrow.progress > 0.01 && (() => {
        const a = sqToCenter(bestArrow.from, size);
        const b = sqToCenter(bestArrow.to, size);
        const cx = lerp(a.x, b.x, clamp(bestArrow.progress));
        const cy = lerp(a.y, b.y, clamp(bestArrow.progress));
        const markerId = `film-arrow-${bestArrow.from}-${bestArrow.to}`;
        return (
          <svg
            aria-hidden="true"
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <defs>
              <marker id={markerId} markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill={bestArrow.color || T.success} />
              </marker>
            </defs>
            <line
              x1={a.x}
              y1={a.y}
              x2={cx}
              y2={cy}
              stroke={bestArrow.color || T.success}
              strokeWidth={5.5}
              strokeLinecap="round"
              markerEnd={`url(#${markerId})`}
              opacity={0.94}
            />
          </svg>
        );
      })()}

      {/* Smooth 120Hz Gliding Piece Layer with Motion Trail */}
      {movingPiece && movingPiece.progress > 0.01 && movingPiece.progress < 0.999 && (() => {
        const a = sqToCenter(movingPiece.from, size);
        const b = sqToCenter(movingPiece.to, size);
        const p = easeIO(movingPiece.progress);
        const curX = lerp(a.x, b.x, p);
        const curY = lerp(a.y, b.y, p);
        const lift = Math.sin(p * Math.PI);
        const scale = 1 + lift * 0.24;
        const isWhite = movingPiece.piece === movingPiece.piece.toUpperCase();
        return (
          <>
            <svg
              aria-hidden="true"
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
            >
              <line
                x1={a.x}
                y1={a.y}
                x2={curX}
                y2={curY}
                stroke={movingPiece.trailColor || T.accent}
                strokeWidth={4}
                strokeLinecap="round"
                opacity={0.55 * (1 - p * 0.4)}
              />
            </svg>
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: sq,
                height: sq,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: sq * 0.76,
                lineHeight: 1,
                color: isWhite ? '#FFFFFF' : '#16110E',
                textShadow: isWhite
                  ? `0 ${(4 + lift * 10).toFixed(1)}px ${(8 + lift * 12).toFixed(1)}px rgba(0,0,0,0.85)`
                  : `0 ${(4 + lift * 10).toFixed(1)}px ${(8 + lift * 12).toFixed(1)}px rgba(0,0,0,0.65)`,
                transform: `translate3d(${(curX - sq / 2).toFixed(1)}px, ${(curY - sq / 2 - lift * 8).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
                pointerEvents: 'none',
                zIndex: 10,
              }}
            >
              {PIECE_GLYPHS[movingPiece.piece] || ''}
            </div>
          </>
        );
      })()}
    </div>
  );
}

// ─── Real 2.4× Optical Glass Magnifying Loupe ─────────────────────────────────
export function OpticalLoupe({ fen, targetSq = 'f7', zoom = 2.4, diameter = 166, progress = 1, driftX = 0, driftY = 0 }) {
  if (progress <= 0.01) return null;
  const baseSize = 352;
  const center = sqToCenter(targetSq, baseSize);
  const offsetX = diameter / 2 - center.x * zoom;
  const offsetY = diameter / 2 - center.y * zoom;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'relative',
        width: diameter,
        height: diameter,
        borderRadius: '999px',
        overflow: 'hidden',
        border: `2.5px solid ${T.accent}`,
        background: '#0E0A08',
        boxShadow: '0 24px 56px rgba(0,0,0,0.86), 0 0 0 5px rgba(226,125,56,0.16)',
        opacity: progress,
        transform: `translate3d(${driftX.toFixed(1)}px, ${(((1 - progress) * 16) + driftY).toFixed(1)}px, 40px) scale(${(0.84 + 0.16 * progress).toFixed(3)})`,
        backfaceVisibility: 'hidden',
      }}
    >
      {/* Magnified real chessboard crop */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transform: `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) scale(${zoom})`,
          transformOrigin: 'top left',
        }}
      >
        <MiniBoard
          fen={fen}
          size={baseSize}
          coordinates={false}
          highlight={[{ sq: targetSq, bg: 'rgba(232,106,80,0.68)' }]}
        />
      </div>

      {/* Optical glass rim + precision reticle */}
      <svg width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <circle cx={diameter / 2} cy={diameter / 2} r={diameter / 2 - 4} fill="none" stroke="rgba(247,239,228,0.22)" strokeWidth="1" />
        <line x1={diameter / 2 - 22} y1={diameter / 2} x2={diameter / 2 - 6} y2={diameter / 2} stroke={T.danger} strokeWidth="1.6" />
        <line x1={diameter / 2 + 6} y1={diameter / 2} x2={diameter / 2 + 22} y2={diameter / 2} stroke={T.danger} strokeWidth="1.6" />
        <line x1={diameter / 2} y1={diameter / 2 - 22} x2={diameter / 2} y2={diameter / 2 - 6} stroke={T.danger} strokeWidth="1.6" />
        <line x1={diameter / 2} y1={diameter / 2 + 6} x2={diameter / 2} y2={diameter / 2 + 22} stroke={T.danger} strokeWidth="1.6" />
        {/* Glass specular highlight arc */}
        <path
          d={`M ${diameter * 0.18} ${diameter * 0.34} A ${diameter * 0.42} ${diameter * 0.42} 0 0 1 ${diameter * 0.66} ${diameter * 0.14}`}
          fill="none"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom telemetry pill inside loupe */}
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '2px 9px',
          borderRadius: 999,
          background: 'rgba(10,8,5,0.88)',
          border: `1px solid ${T.danger}`,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 10,
          fontWeight: 700,
          color: T.danger,
          whiteSpace: 'nowrap',
        }}
      >
        {`${targetSq.toUpperCase()} · ${zoom.toFixed(1)}×`}
      </div>
    </div>
  );
}
