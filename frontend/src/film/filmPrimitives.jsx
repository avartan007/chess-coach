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
  accentSoft: 'rgba(226,125,56,0.14)',
  accentBorder: 'rgba(226,125,56,0.42)',
  danger: '#E86A50',
  dangerSoft: 'rgba(232,106,80,0.14)',
  warn: '#E5B84B',
  warnSoft: 'rgba(229,184,75,0.14)',
  info: '#5CA9E6',
  infoSoft: 'rgba(92,169,230,0.14)',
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

// ─── GPU-Cached Static Film Grain (Zero feTurbulence) ─────────────────────────
export const FilmGrain = React.memo(function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 opacity-[0.035]"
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
  const p = seg(t, at, 0.42);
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
        transform: `scale(${(0.35 + 1.25 * ep).toFixed(3)})`,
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
  const progressPct = clamp(t / FILM_DURATION) * 100;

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
            background: T.accent,
          }}
        />
      </div>

      <div
        className="flex items-center justify-between px-10 py-3.5"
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
            }}
          />
          <span style={{ fontWeight: 600 }}>CHESS COACH OS</span>
          <span style={{ color: muted }}>/ DEPTH-14 ENGINE</span>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular-nums" style={{ color: muted }}>
          <span>{`0${activeStage + 1}/07`}</span>
          <span>{`${mm}:${ss} / 01:00`}</span>
        </div>
      </div>

      {/* 7-Stage Stepper Pill */}
      <div className="flex justify-center pt-2.5">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] tracking-wide"
          style={{
            background: isNight ? 'rgba(20,14,11,0.92)' : 'rgba(20,14,11,0.82)',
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
                  background: active ? 'rgba(226,125,56,0.20)' : 'transparent',
                  border: active ? `1px solid ${T.accentBorder}` : '1px solid transparent',
                  transition: 'background 0.16s ease',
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

// ─── Crisp Mini Chessboard Component (Pure f(t) Friendly) ──────────────────────
const PIECE_GLYPHS = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

export function MiniBoard({
  fen,
  size = 320,
  highlight = [],
  bestArrow = null,
  pulseSquare = null,
  pulseP = 0,
}) {
  const rows = fen.split(' ')[0].split('/');
  const sq = size / 8;

  const sqToXY = (alg) => {
    const file = alg.charCodeAt(0) - 97;
    const rank = 8 - parseInt(alg[1], 10);
    return { x: file * sq + sq / 2, y: rank * sq + sq / 2 };
  };

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: 10,
        overflow: 'hidden',
        border: '1px solid rgba(226,125,56,0.32)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.68)',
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
                  {PIECE_GLYPHS[ch] || ''}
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

      {bestArrow && bestArrow.progress > 0.01 && (() => {
        const a = sqToXY(bestArrow.from);
        const b = sqToXY(bestArrow.to);
        const cx = lerp(a.x, b.x, clamp(bestArrow.progress));
        const cy = lerp(a.y, b.y, clamp(bestArrow.progress));
        return (
          <svg
            aria-hidden="true"
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <defs>
              <marker id="film-arrow" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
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
              markerEnd="url(#film-arrow)"
              opacity={0.94}
            />
          </svg>
        );
      })()}
    </div>
  );
}
