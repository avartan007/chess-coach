import React from 'react';
import {
  T,
  seg,
  lerp,
  expoOut,
  accelExit,
  easeIO,
  KineticWords,
  FocusBox,
  ClickRing,
  Cursor,
  MiniBoard,
} from './filmPrimitives';

const FEN_FRICTION = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPPNPPP/RNB1K2R b KQkq - 5 4';
const FEN_IMPORT = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const FEN_TACTIC = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
const FEN_SOLVED = 'r1bqkbnr/pppp1Qpp/2n5/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4';

// ─── Beat 1: 0.00 – 7.25s · Friction ──────────────────────────────────────────
export function ProblemScene({ t }) {
  if (t < 0 || t > 7.45) return null;

  const enterP = expoOut(seg(t, 0.0, 0.28));
  const exitP = t > 7.03 ? accelExit(seg(t, 7.03, 0.22)) : 0;

  // Aggressive blitz countdown (2.0s -> 0.1s)
  const clockVal = Math.max(0.1, 2.0 - t * 0.28).toFixed(1);

  const blunders = [
    { at: 0.90, move: '4. Ne2??', loss: '−8.5', note: 'Dropped knight · missed Qxf7#' },
    { at: 1.85, move: '12. h6??', loss: '−3.1', note: 'Opened kingside fork' },
    { at: 2.80, move: '28. Kf1??', loss: '−9.2', note: 'Walked into back-rank' },
    { at: 3.75, move: '34. Rxe4??', loss: '−6.4', note: 'Hung rook in scramble' },
  ];

  const camScale = lerp(0.97, 1.07, easeIO(seg(t, 0, 7.25)));
  const boardRotY = lerp(-12, -3, easeIO(seg(t, 0, 7.25)));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '100px 68px 46px',
        display: 'grid',
        gridTemplateColumns: '1.16fr 0.84fr',
        gap: 48,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${(-46 * exitP).toFixed(1)}px, ${((1 - enterP) * 14).toFixed(1)}px, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px',
              borderRadius: 999,
              background: T.dangerSoft,
              border: '1px solid rgba(232,106,80,0.45)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: T.danger,
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '999px', background: T.danger }} />
            <span>BLITZ</span>
            <strong style={{ color: '#F7EFE4' }}>{`0:0${clockVal}`}</strong>
          </div>
          <span
            style={{
              padding: '5px 11px',
              borderRadius: 999,
              background: T.surface,
              border: `1px solid ${T.hairline}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 11,
              color: T.ink3,
            }}
          >
            RE-QUEUE · REPEAT
          </span>
        </div>

        <KineticWords
          text="Two seconds left. You *drop* the knight."
          t={t}
          start={0.14}
          outStart={6.95}
          size={48}
        />

        <p
          style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 16,
            lineHeight: 1.48,
            color: T.ink2,
            margin: 0,
            maxWidth: 490,
            opacity: expoOut(seg(t, 0.55, 0.28)),
          }}
        >
          Random puzzles train someone else&rsquo;s mistakes. Never the habits draining your own rating.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 500 }}>
          {blunders.map((b) => {
            const p = expoOut(seg(t, b.at, 0.26));
            if (p <= 0.01) return null;
            return (
              <div
                key={b.move}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: T.surface,
                  border: '1px solid rgba(232,106,80,0.32)',
                  opacity: p,
                  transform: `translate3d(${((1 - p) * 26).toFixed(1)}px, 0, 0)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 13, color: T.danger }}>
                    {b.move}
                  </span>
                  <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: T.ink2 }}>
                    {b.note}
                  </span>
                </div>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 13, color: T.danger, fontVariantNumeric: 'tabular-nums' }}>
                  {b.loss}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${camScale.toFixed(3)}) rotateY(${boardRotY.toFixed(2)}deg) rotateX(3deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div style={{ position: 'relative' }}>
          <MiniBoard
            fen={FEN_FRICTION}
            size={380}
            highlight={[
              { sq: 'g1', bg: 'rgba(232,106,80,0.52)' },
              { sq: 'e2', bg: 'rgba(232,106,80,0.72)' },
            ]}
            pulseSquare="f7"
            pulseP={t > 0.9 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 7)) : 0}
          />
          <ClickRing x={261} y={71} t={t} at={1.05} size={94} color={T.danger} />
          <ClickRing x={214} y={309} t={t} at={2.00} size={94} color={T.danger} />
          <ClickRing x={261} y={71} t={t} at={2.95} size={94} color={T.danger} />
          <ClickRing x={214} y={309} t={t} at={3.90} size={94} color={T.danger} />
        </div>
      </div>
    </div>
  );
}

// ─── Beat 2: 7.25 – 16.36s · Import & Stockfish Depth-14 ──────────────────────
export function ImportScene({ t }) {
  if (t < 7.10 || t > 16.58) return null;

  const enterP = expoOut(seg(t, 7.25, 0.28));
  const exitP = t > 16.12 ? accelExit(seg(t, 16.12, 0.24)) : 0;

  // Swift typed handle
  const fullName = 'Magnus_Carlsen';
  const charCount = Math.floor(lerp(0, fullName.length, seg(t, 8.6, 1.15)));
  const typed = fullName.slice(0, charCount);

  // Cursor arc: input -> submit button
  const curP = easeIO(seg(t, 9.85, 0.65));
  const curX = lerp(330, 380, curP);
  const curY = lerp(298, 412, curP);
  const clicking = t >= 10.58 && t <= 10.74 ? 1 : 0;

  // Fast data stream after click
  const streamP = expoOut(seg(t, 10.7, 1.3));
  const scanCount = Math.min(14, Math.floor(lerp(1, 14.9, seg(t, 10.8, 1.8))));
  const moves = ['1. e4 e5', '2. Bc4 Nc6', '3. Qf3 Bc5', '4. Ne2??', '5. Qxf7#'];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '100px 68px 46px',
        display: 'grid',
        gridTemplateColumns: '0.92fr 0.22fr 0.96fr',
        gap: 16,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 44 - exitP * 44).toFixed(1)}px, 0, 0)`,
      }}
    >
      {/* Left: Analyze Account Card */}
      <div
        style={{
          position: 'relative',
          padding: 30,
          borderRadius: 20,
          background: T.surface,
          border: `1px solid ${T.accentBorder}`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.68)',
          transform: 'rotateY(5deg) rotateX(2deg)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 22, color: T.ink }}>
            Paste Any Handle
          </div>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: 999,
              background: T.successSoft,
              color: T.success,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            30 SEC
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          {['Zero signup', 'Zero passwords'].map((chip) => (
            <span
              key={chip}
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                background: 'rgba(247,239,228,0.06)',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                color: T.ink2,
              }}
            >
              {chip}
            </span>
          ))}
        </div>

        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, marginBottom: 6 }}>
          PUBLIC CHESS.COM USERNAME
        </div>
        <div
          style={{
            position: 'relative',
            padding: '12px 14px',
            borderRadius: 10,
            background: '#0C0806',
            border: '1px solid rgba(226,125,56,0.38)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 15,
            color: T.ink,
            marginBottom: 16,
            minHeight: 46,
          }}
        >
          {typed}
          {t < 10.5 && (
            <span style={{ opacity: Math.sin(t * 14) > 0 ? 1 : 0, color: T.accent }}>|</span>
          )}
          <FocusBox show={seg(t, 8.4, 0.22) * (1 - seg(t, 9.9, 0.20))} />
        </div>

        <div
          style={{
            position: 'relative',
            padding: '13px 20px',
            borderRadius: 11,
            background: t >= 10.65 ? '#F0AB6C' : T.accent,
            color: '#0A0805',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 700,
            fontSize: 15,
            textAlign: 'center',
          }}
        >
          {t >= 10.7 ? 'Loading Depth-14 Stockfish…' : 'Sync Public Games →'}
          <FocusBox show={seg(t, 10.1, 0.20) * (1 - seg(t, 11.2, 0.22))} />
        </div>

        <Cursor x={curX - 110} y={curY - 125} clicking={clicking} opacity={seg(t, 9.4, 0.18) * (1 - seg(t, 11.5, 0.22))} />
        <ClickRing x={270} y={286} t={t} at={10.65} size={102} color={T.accent} />
      </div>

      {/* Center: Fast SVG Bezier Trail */}
      <svg aria-hidden="true" width="110" height="120" viewBox="0 0 110 120" style={{ justifySelf: 'center', overflow: 'visible' }}>
        <path d="M 4 60 C 36 18, 74 102, 106 60" fill="none" stroke="rgba(226,125,56,0.18)" strokeWidth="2" />
        <path
          d="M 4 60 C 36 18, 74 102, 106 60"
          fill="none"
          stroke={T.accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="150"
          strokeDashoffset={(1 - streamP) * 150}
        />
      </svg>

      {/* Right: Headline + Live Scan Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <KineticWords
          text="Your real games. *Straight* into Stockfish."
          t={t}
          start={7.42}
          outStart={16.02}
          size={42}
        />

        <div
          style={{
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            padding: 18,
            borderRadius: 16,
            background: T.surface,
            border: `1px solid ${T.hairline}`,
          }}
        >
          <MiniBoard fen={FEN_IMPORT} size={172} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
              <span style={{ color: T.ink3 }}>STOCKFISH 16</span>
              <span style={{ color: T.accent, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {`depth ${scanCount}/14`}
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 99, background: 'rgba(247,239,228,0.08)', overflow: 'hidden' }}>
              <div style={{ width: `${(streamP * 100).toFixed(1)}%`, height: '100%', background: T.accent }} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {moves.map((mv, idx) => {
                const mp = expoOut(seg(t, 11.1 + idx * 0.22, 0.24));
                const isBl = mv.includes('??');
                const isMate = mv.includes('#');
                return (
                  <span
                    key={mv}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 6,
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 12,
                      fontWeight: 600,
                      background: isBl ? T.dangerSoft : isMate ? T.successSoft : 'rgba(247,239,228,0.06)',
                      color: isBl ? T.danger : isMate ? T.success : T.ink2,
                      opacity: mp,
                      transform: `translate3d(0, ${((1 - mp) * 6).toFixed(1)}px, 0)`,
                    }}
                  >
                    {mv}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Beat 3: 16.36 – 25.28s · Every Ply Graded + Centipawn Math ───────────────
export function GradesScene({ t }) {
  if (t < 16.20 || t > 25.48) return null;

  const enterP = expoOut(seg(t, 16.36, 0.28));
  const exitP = t > 25.04 ? accelExit(seg(t, 25.04, 0.24)) : 0;

  const evalWhite = lerp(82, 18, easeIO(seg(t, 17.6, 1.3)));
  const cpSwing = Math.round(lerp(180, -850, easeIO(seg(t, 17.6, 1.3))));

  const grades = [
    { label: 'Brilliant', sym: '!!', color: T.info, bg: T.infoSoft, at: 18.2 },
    { label: 'Best', sym: '★', color: T.success, bg: T.successSoft, at: 18.45 },
    { label: 'Inaccuracy', sym: '?!', color: T.warn, bg: T.warnSoft, at: 18.70 },
    { label: 'Mistake', sym: '?', color: T.accent, bg: T.accentSoft, at: 18.95 },
    { label: 'Blunder', sym: '??', color: T.danger, bg: T.dangerSoft, at: 19.20 },
  ];

  const phases = [
    { name: 'Opening', pct: 32, color: T.accent, note: '4. Ne2??' },
    { name: 'Middlegame', pct: 54, color: T.danger, note: '12. h6??' },
    { name: 'Endgame', pct: 14, color: T.warn, note: '28. Kf1??' },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '100px 68px 46px',
        display: 'grid',
        gridTemplateColumns: '0.84fr 1.16fr',
        gap: 44,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 40 - exitP * 40).toFixed(1)}px, 0, 0)`,
      }}
    >
      {/* Left: Eval Bar + Board + non-overlapping cp pill below */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div
            style={{
              width: 24,
              height: 356,
              borderRadius: 8,
              overflow: 'hidden',
              border: '1px solid rgba(226,125,56,0.32)',
              background: '#1E1612',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
            }}
          >
            <div style={{ width: '100%', height: `${evalWhite.toFixed(1)}%`, background: '#F7EFE4' }} />
          </div>
          <div style={{ position: 'relative', transform: 'rotateY(5deg) rotateX(2deg)' }}>
            <MiniBoard
              fen={FEN_TACTIC}
              size={356}
              highlight={[
                { sq: 'f7', bg: 'rgba(232,106,80,0.62)' },
                { sq: 'f3', bg: 'rgba(79,174,120,0.36)' },
              ]}
              bestArrow={{ from: 'f3', to: 'f7', progress: expoOut(seg(t, 19.6, 0.55)), color: T.success }}
            />
          </div>
        </div>
        <div
          style={{
            alignSelf: 'flex-end',
            marginRight: 18,
            padding: '6px 14px',
            borderRadius: 8,
            background: 'rgba(10,8,5,0.92)',
            border: `1px solid ${cpSwing < 0 ? 'rgba(232,106,80,0.5)' : 'rgba(79,174,120,0.5)'}`,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            fontWeight: 700,
            color: cpSwing < 0 ? T.danger : T.success,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {cpSwing > 0 ? `+${cpSwing} cp` : `${cpSwing} cp`}
        </div>
      </div>

      {/* Right: Headline + 5 Move Classification Chips + Phase Split */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <KineticWords
          text="Every *single* ply gets graded."
          t={t}
          start={16.52}
          outStart={24.96}
          size={44}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {grades.map((g) => {
            const p = expoOut(seg(t, g.at, 0.24));
            return (
              <div
                key={g.label}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 14px',
                  borderRadius: 10,
                  background: g.bg,
                  border: `1px solid ${g.color}55`,
                  opacity: p,
                  transform: `translate3d(0, ${((1 - p) * 10).toFixed(1)}px, 0)`,
                }}
              >
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 14, color: g.color }}>
                  {g.sym}
                </span>
                <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 14, color: T.ink }}>
                  {g.label}
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: 20,
            borderRadius: 16,
            background: T.surface,
            border: `1px solid ${T.hairline}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3 }}>
            <span>RAW CENTIPAWN SWING BY PHASE</span>
            <span style={{ color: T.accent }}>EXACT FLIP MOVE</span>
          </div>
          {phases.map((row, idx) => {
            const p = expoOut(seg(t, 19.3 + idx * 0.14, 0.55));
            return (
              <div key={row.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: T.ink2, marginBottom: 4 }}>
                  <span>{row.name}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', color: row.color, fontVariantNumeric: 'tabular-nums' }}>
                    {`${row.note} · ${Math.round(row.pct * p)}%`}
                  </span>
                </div>
                <div style={{ height: 6, borderRadius: 99, background: 'rgba(247,239,228,0.08)', overflow: 'hidden' }}>
                  <div style={{ width: `${(row.pct * p).toFixed(1)}%`, height: '100%', background: row.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Beat 4: 25.28 – 33.69s · Patterns DNA + 5-Axis Radar + Tilt ─────────────
export function PatternsScene({ t }) {
  if (t < 25.12 || t > 33.90) return null;

  const enterP = expoOut(seg(t, 25.28, 0.28));
  const exitP = t > 33.46 ? accelExit(seg(t, 33.46, 0.23)) : 0;

  const radP = expoOut(seg(t, 26.2, 0.72));
  const cx = 128;
  const cy = 112;
  const r = 74 * radP;
  const vals = [0.78, 0.84, 0.44, 0.62, 0.41];
  const labels = ['Safety', 'Aggr.', 'Compl.', 'Pati.', 'Depth'];
  const pts = vals.map((v, i) => {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    return `${(cx + Math.cos(a) * r * v).toFixed(1)},${(cy + Math.sin(a) * r * v).toFixed(1)}`;
  }).join(' ');

  const kpiP = expoOut(seg(t, 25.9, 0.85));
  const kpis = [
    { label: 'WIN RATE', val: `${Math.round(54 * kpiP)}%`, color: T.success },
    { label: 'ACCURACY', val: `${(76.4 * kpiP).toFixed(1)}%`, color: T.info },
    { label: 'BLUNDER RATE', val: `${(8.2 * kpiP).toFixed(1)}%`, color: T.danger },
    { label: 'MISSED BRILLIANT', val: `${Math.round(3 * kpiP)}`, color: T.accent },
  ];

  const tiltP = expoOut(seg(t, 28.4, 0.32));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '100px 68px 46px',
        display: 'grid',
        gridTemplateColumns: '1.15fr 0.85fr',
        gap: 42,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 40 - exitP * 40).toFixed(1)}px, 0, 0)`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <KineticWords
          text="Patterns maps your whole *DNA*."
          t={t}
          start={25.44}
          outStart={33.36}
          size={46}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {kpis.map((k, idx) => {
            const p = expoOut(seg(t, 25.8 + idx * 0.10, 0.28));
            return (
              <div
                key={k.label}
                style={{
                  padding: '18px 20px',
                  borderRadius: 14,
                  background: T.surface,
                  border: `1px solid ${T.hairline}`,
                  opacity: p,
                  transform: `translate3d(0, ${((1 - p) * 12).toFixed(1)}px, 0)`,
                }}
              >
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, marginBottom: 6 }}>
                  {k.label}
                </div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 32, color: k.color, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                  {k.val}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tilt Warning Alert */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderRadius: 12,
            background: T.dangerSoft,
            border: '1px solid rgba(232,106,80,0.45)',
            opacity: tiltP,
            transform: `translate3d(${((1 - tiltP) * 20).toFixed(1)}px, 0, 0)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '999px', background: T.danger }} />
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 15, color: T.ink }}>
              Tilt Warning Triggered
            </span>
          </div>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: T.danger }}>
            Rushed moves under 10s
          </span>
        </div>
      </div>

      {/* Right: 5-Axis Playstyle Radar */}
      <div
        style={{
          padding: 24,
          borderRadius: 20,
          background: T.surface,
          border: `1px solid ${T.accentBorder}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, alignSelf: 'flex-start' }}>
          5-AXIS PLAYSTYLE RADAR
        </div>
        <svg width="260" height="232" viewBox="0 0 260 232" aria-hidden="true">
          {[0.33, 0.66, 1].map((s) => {
            const ring = [0, 1, 2, 3, 4].map((i) => {
              const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
              return `${(cx + Math.cos(a) * 74 * s).toFixed(1)},${(cy + Math.sin(a) * 74 * s).toFixed(1)}`;
            }).join(' ');
            return <polygon key={s} points={ring} fill="none" stroke="rgba(226,125,56,0.18)" strokeWidth="1" />;
          })}
          <polygon points={pts} fill="rgba(226,125,56,0.32)" stroke={T.accent} strokeWidth="2.5" />
          {labels.map((lbl, i) => {
            const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const lx = cx + Math.cos(a) * 98;
            const ly = cy + Math.sin(a) * 94;
            return (
              <text key={lbl} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill={T.ink2} fontSize="12" fontFamily="JetBrains Mono, monospace">
                {lbl}
              </text>
            );
          })}
        </svg>
        <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 12, color: T.ink3 }}>
          Illustrative sample profile · computed live from your games
        </div>
      </div>
    </div>
  );
}

// ─── Beat 5: 33.69 – 43.27s · Tactical Hotspots + 4 AI Coaches ────────────────
export function CoachScene({ t }) {
  if (t < 33.52 || t > 43.48) return null;

  const enterP = expoOut(seg(t, 33.69, 0.28));
  const exitP = t > 43.05 ? accelExit(seg(t, 43.05, 0.22)) : 0;

  const loupeP = expoOut(seg(t, 34.4, 0.36));

  const coaches = [
    { name: 'Grandmaster', tag: 'Positional plans & structure', color: T.accent, at: 38.2 },
    { name: 'Tactical Demon', tag: 'Sharp forcing calculations', color: T.danger, at: 38.9 },
    { name: 'Calm Teacher', tag: 'Clear, zero-jargon lessons', color: T.success, at: 39.6 },
    { name: 'Brutal Analyzer', tag: 'Blunt honesty on every drop', color: T.warn, at: 40.3 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '100px 68px 46px',
        display: 'grid',
        gridTemplateColumns: '0.84fr 1.16fr',
        gap: 44,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 40 - exitP * 40).toFixed(1)}px, 0, 0)`,
      }}
    >
      {/* Left: Board + 2.4x Floating Loupe on f7 */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
        <MiniBoard
          fen={FEN_TACTIC}
          size={352}
          highlight={[{ sq: 'f7', bg: 'rgba(232,106,80,0.68)' }]}
          bestArrow={{ from: 'f3', to: 'f7', progress: expoOut(seg(t, 34.5, 0.5)), color: T.danger }}
        />

        {loupeP > 0.01 && (
          <div
            style={{
              position: 'absolute',
              right: -12,
              top: -18,
              width: 146,
              height: 146,
              borderRadius: '999px',
              border: `2.5px solid ${T.accent}`,
              background: 'rgba(14,10,8,0.96)',
              boxShadow: '0 22px 48px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${(0.84 + 0.16 * loupeP).toFixed(3)}) translate3d(0, ${((1 - loupeP) * 14).toFixed(1)}px, 40px)`,
              opacity: loupeP,
            }}
          >
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, letterSpacing: 0.6 }}>
              HOTSPOT · 2.4×
            </span>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 38, color: T.danger, lineHeight: 1.05 }}>
              f7
            </span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.accent }}>
              Bleeding square
            </span>
          </div>
        )}
      </div>

      {/* Right: Headline + 4 AI Coach Persona Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <KineticWords
          text="Hotspots exposed. *Four* AI coaches."
          t={t}
          start={33.86}
          outStart={42.96}
          size={44}
        />

        <p
          style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 15,
            color: T.ink2,
            margin: 0,
            opacity: expoOut(seg(t, 34.4, 0.25)),
          }}
        >
          Break down every missed tactic in the exact voice that clicks for you.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {coaches.map((c) => {
            const p = expoOut(seg(t, c.at, 0.28));
            const pulse = t >= c.at && t <= c.at + 0.55 ? 1 : 0;
            return (
              <div
                key={c.name}
                style={{
                  padding: '16px 18px',
                  borderRadius: 14,
                  background: T.surface,
                  border: `1.5px solid ${pulse ? c.color : `${c.color}44`}`,
                  opacity: Math.max(0.22, p),
                  transform: `translate3d(0, ${((1 - p) * 14).toFixed(1)}px, 0) scale(${pulse ? 1.02 : 1})`,
                  boxShadow: pulse ? `0 0 0 4px ${c.color}1F` : 'none',
                }}
              >
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 18, color: c.color, marginBottom: 4 }}>
                  {c.name}
                </div>
                <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: T.ink2 }}>
                  {c.tag}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Beat 6: 43.27 – 51.46s · Night Plate Payoff + Interactive Drill ──────────
export function NightPlateScene({ t }) {
  if (t < 43.10 || t > 51.68) return null;

  const wipeIn = easeIO(seg(t, 43.27, 0.35));
  const wipeOut = t > 51.10 ? easeIO(seg(t, 51.10, 0.35)) : 0;
  const clipTop = (1 - wipeIn) * 100;
  const clipBottom = wipeOut * 100;

  const playedMate = t >= 46.0;
  const cpRoll = Math.round(lerp(-850, 0, expoOut(seg(t, 43.8, 0.9))));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: T.nightBg,
        clipPath: `inset(${clipTop.toFixed(2)}% 0% ${clipBottom.toFixed(2)}% 0%)`,
        padding: '100px 72px 46px',
        display: 'grid',
        gridTemplateColumns: '1.05fr 0.85fr',
        gap: 48,
        alignItems: 'center',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '8%',
          top: '18%',
          width: 440,
          height: 440,
          borderRadius: '999px',
          background: 'radial-gradient(circle, rgba(226,125,56,0.18) 0%, transparent 68%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, position: 'relative', zIndex: 2 }}>
        <KineticWords
          text="Drill your own *losses*. Live."
          t={t}
          start={43.55}
          outStart={50.95}
          size={48}
        />

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontWeight: 700,
              fontSize: 64,
              lineHeight: 1,
              color: playedMate ? T.success : T.danger,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {playedMate ? 'Qxf7#' : `${cpRoll}cp`}
          </span>
          <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 16, color: T.ink2 }}>
            {playedMate ? 'Real notation · Checkmate verified' : 'Not raw coordinates'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div
            style={{
              padding: '10px 15px',
              borderRadius: 10,
              background: T.successSoft,
              border: '1px solid rgba(79,174,120,0.48)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              color: T.success,
              fontWeight: 700,
            }}
          >
            {playedMate ? 'SOLVED 1 / 3' : 'SOLVED 0 / 3'}
          </div>
          <div
            style={{
              padding: '10px 15px',
              borderRadius: 10,
              background: 'rgba(226,125,56,0.14)',
              border: `1px solid ${T.accentBorder}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              color: T.accent,
            }}
          >
            Explanations on every miss
          </div>
          <div
            style={{
              padding: '10px 15px',
              borderRadius: 10,
              background: T.surface,
              border: `1px solid ${T.hairline}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: T.ink2,
            }}
          >
            Hints never fake a solved score
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', zIndex: 2 }}>
        <MiniBoard
          fen={playedMate ? FEN_SOLVED : FEN_TACTIC}
          size={368}
          highlight={playedMate ? [{ sq: 'f7', bg: 'rgba(79,174,120,0.68)' }] : [{ sq: 'f3', bg: 'rgba(226,125,56,0.48)' }]}
          bestArrow={!playedMate ? { from: 'f3', to: 'f7', progress: expoOut(seg(t, 44.6, 0.55)), color: T.accent } : null}
        />
        <ClickRing x={260} y={72} t={t} at={45.95} size={145} color={T.success} />
        <ClickRing x={260} y={72} t={t} at={46.85} size={165} color={T.accent} />
      </div>
    </div>
  );
}

// ─── Beat 7: 51.46 – 60.00s · Closing Lockup ──────────────────────────────────
export function OutroScene({ t, onClose }) {
  if (t < 51.28) return null;

  const enterP = expoOut(seg(t, 51.46, 0.34));
  const pills = ['100% local in browser', 'One-click cache wipe', 'Depth-14 Stockfish'];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '100px 80px 56px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 22,
        opacity: enterP,
        transform: `translate3d(0, ${((1 - enterP) * 18).toFixed(1)}px, 0)`,
      }}
    >
      <svg width="56" height="56" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <rect x="18" y="4" width="8" height="4" rx="1" fill="#E27D38" />
        <rect x="20" y="2" width="4" height="8" rx="1" fill="#E27D38" />
        <rect x="14" y="12" width="16" height="4" rx="1" fill="#F0AB6C" />
        <path d="M12 16 L10 34 L34 34 L32 16 Z" fill="#E27D38" />
        <rect x="9" y="34" width="26" height="5" rx="2" fill="#F0AB6C" />
      </svg>

      <KineticWords
        text="Stop repeating the *same* blunder."
        t={t}
        start={51.68}
        outStart={61.0}
        size={56}
        align="center"
      />

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {pills.map((label, i) => {
          const p = expoOut(seg(t, 52.3 + i * 0.14, 0.28));
          return (
            <span
              key={label}
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                background: T.surface,
                border: `1px solid ${T.accentBorder}`,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                color: T.ink2,
                opacity: p,
                transform: `translate3d(0, ${((1 - p) * 8).toFixed(1)}px, 0)`,
              }}
            >
              {label}
            </span>
          );
        })}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose?.();
        }}
        style={{
          marginTop: 8,
          padding: '13px 28px',
          borderRadius: 12,
          border: 'none',
          background: T.accent,
          color: '#0A0805',
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 700,
          fontSize: 17,
          cursor: 'pointer',
          opacity: expoOut(seg(t, 55.2, 0.34)),
          transform: `translate3d(0, ${((1 - expoOut(seg(t, 55.2, 0.34))) * 10).toFixed(1)}px, 0)`,
        }}
      >
        Chess Coach OS · Analyze Your Games Now →
      </button>
    </div>
  );
}
