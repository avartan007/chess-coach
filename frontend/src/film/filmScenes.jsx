import React from 'react';
import {
  T,
  clamp,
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

// ─── Scene 1: 0.0 – 11.5s · Friction ──────────────────────────────────────────
export function ProblemScene({ t }) {
  if (t < 0 || t > 11.8) return null;

  const enterP = expoOut(seg(t, 0.0, 0.7));
  const exitP = t > 11.1 ? accelExit(seg(t, 11.1, 0.55)) : 0;

  // Ticking blitz clock (4.8s -> 0.4s)
  const clockVal = Math.max(0.4, 4.8 - t * 0.42).toFixed(1);

  const blunders = [
    { at: 1.6, move: '4. Ne2??', loss: '−8.5', note: 'Missed forced Qxf7#' },
    { at: 3.4, move: '12. h6??', loss: '−3.1', note: 'Weakened kingside pin' },
    { at: 5.2, move: '28. Kf1??', loss: '−9.2', note: 'Walked into back-rank' },
  ];

  // Camera gentle parallax push-in
  const camScale = lerp(0.98, 1.04, easeIO(seg(t, 0, 11.5)));
  const boardRotY = lerp(-10, -4, easeIO(seg(t, 0, 11.5)));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '108px 72px 56px',
        display: 'grid',
        gridTemplateColumns: '1.15fr 0.85fr',
        gap: 56,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${(-40 * exitP).toFixed(1)}px, ${((1 - enterP) * 18).toFixed(1)}px, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Left: Editorial Kinetic Caption + Stacking Blunder Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            alignSelf: 'flex-start',
            padding: '6px 14px',
            borderRadius: 999,
            background: T.dangerSoft,
            border: '1px solid rgba(232,106,80,0.4)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            color: T.danger,
            fontWeight: 500,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span
            aria-hidden="true"
            style={{ width: 7, height: 7, borderRadius: '999px', background: T.danger }}
          />
          <span>BLITZ CLOCK</span>
          <strong style={{ color: '#F7EFE4' }}>0:0{clockVal}</strong>
        </div>

        <KineticWords
          text="Same mistake. *Different* opponent."
          t={t}
          start={0.5}
          outStart={10.8}
          size={50}
        />

        <p
          style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 17,
            lineHeight: 1.6,
            color: T.ink2,
            margin: 0,
            maxWidth: 460,
            opacity: expoOut(seg(t, 1.0, 0.55)),
          }}
        >
          Generic puzzles train someone else&rsquo;s blindspots. Your own games keep repeating the exact same tactical drops.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 470 }}>
          {blunders.map((b) => {
            const p = expoOut(seg(t, b.at, 0.45));
            if (p <= 0.01) return null;
            return (
              <div
                key={b.move}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 12,
                  background: T.surface,
                  border: '1px solid rgba(232,106,80,0.28)',
                  opacity: p,
                  transform: `translate3d(${((1 - p) * 28).toFixed(1)}px, 0, 0)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, fontSize: 14, color: T.danger }}>
                    {b.move}
                  </span>
                  <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: T.ink2 }}>
                    {b.note}
                  </span>
                </div>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, fontSize: 13, color: T.danger, fontVariantNumeric: 'tabular-nums' }}>
                  {b.loss}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: 3D Tilted Walnut Chessboard */}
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
              { sq: 'e2', bg: 'rgba(232,106,80,0.68)' },
            ]}
            pulseSquare="f7"
            pulseP={t > 2.2 ? 0.5 + 0.5 * Math.sin(t * 5) : 0}
          />
          <ClickRing x={261} y={71} t={t} at={3.2} size={88} color={T.danger} />
          <ClickRing x={214} y={309} t={t} at={6.4} size={88} color={T.danger} />
        </div>
      </div>
    </div>
  );
}

// ─── Scene 2: 11.5 – 23.0s · Import & Stockfish Scan ──────────────────────────
export function ImportScene({ t }) {
  if (t < 11.2 || t > 23.4) return null;

  const enterP = expoOut(seg(t, 11.5, 0.55));
  const exitP = t > 22.5 ? accelExit(seg(t, 22.5, 0.55)) : 0;

  // Typed username animation
  const fullName = 'Magnus_Carlsen';
  const charCount = Math.floor(lerp(0, fullName.length, seg(t, 13.0, 1.8)));
  const typed = fullName.slice(0, charCount);

  // Cursor arc: input -> submit button
  const curP = easeIO(seg(t, 14.9, 0.85));
  const curX = lerp(330, 380, curP);
  const curY = lerp(298, 412, curP);
  const clicking = t >= 15.75 && t <= 15.92 ? 1 : 0;

  // Bezier stream progress after click
  const streamP = expoOut(seg(t, 16.0, 2.2));
  const scanCount = Math.min(14, Math.floor(lerp(1, 14.9, seg(t, 16.1, 2.4))));

  const moves = ['1. e4 e5', '2. Bc4 Nc6', '3. Qf3 Bc5', '4. Ne2??', '5. Qxf7#'];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '108px 72px 56px',
        display: 'grid',
        gridTemplateColumns: '0.92fr 0.24fr 0.94fr',
        gap: 16,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 44 - exitP * 40).toFixed(1)}px, 0, 0)`,
      }}
    >
      {/* Left: SetupCard Mock */}
      <div
        style={{
          position: 'relative',
          padding: 32,
          borderRadius: 20,
          background: T.surface,
          border: `1px solid ${T.accentBorder}`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
          transform: 'rotateY(5deg) rotateX(2deg)',
        }}
      >
        <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 22, color: T.ink, marginBottom: 6 }}>
          Analyze Account
        </div>
        <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: T.ink3, marginBottom: 22 }}>
          No login. Public Chess.com games only.
        </div>

        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink2, marginBottom: 8 }}>
          CHESS.COM USERNAME
        </div>
        <div
          style={{
            position: 'relative',
            padding: '12px 14px',
            borderRadius: 10,
            background: '#0C0806',
            border: '1px solid rgba(226,125,56,0.35)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 15,
            color: T.ink,
            marginBottom: 18,
            minHeight: 46,
          }}
        >
          {typed}
          {t < 15.6 && (
            <span style={{ opacity: Math.sin(t * 8) > 0 ? 1 : 0, color: T.accent }}>|</span>
          )}
          <FocusBox show={seg(t, 12.8, 0.35) * (1 - seg(t, 15.0, 0.25))} />
        </div>

        <div
          style={{
            position: 'relative',
            padding: '13px 20px',
            borderRadius: 11,
            background: t >= 15.8 ? '#F0AB6C' : T.accent,
            color: '#0A0805',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 600,
            fontSize: 15,
            textAlign: 'center',
          }}
        >
          {t >= 15.9 ? 'Scanning Engine…' : 'Start Engine Sync →'}
          <FocusBox show={seg(t, 15.3, 0.25) * (1 - seg(t, 16.5, 0.35))} />
        </div>

        <Cursor x={curX - 110} y={curY - 125} clicking={clicking} opacity={seg(t, 14.4, 0.25) * (1 - seg(t, 16.8, 0.35))} />
        <ClickRing x={270} y={286} t={t} at={15.8} size={96} color={T.accent} />
      </div>

      {/* Center: Animated SVG Bezier Data Trail */}
      <svg aria-hidden="true" width="120" height="120" viewBox="0 0 120 120" style={{ justifySelf: 'center', overflow: 'visible' }}>
        <path
          d="M 4 60 C 40 20, 80 100, 116 60"
          fill="none"
          stroke="rgba(226,125,56,0.18)"
          strokeWidth="2"
        />
        <path
          d="M 4 60 C 40 20, 80 100, 116 60"
          fill="none"
          stroke={T.accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="160"
          strokeDashoffset={(1 - streamP) * 160}
        />
      </svg>

      {/* Right: Caption + Stockfish Scan Window */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <KineticWords
          text="Depth-14 scans. *Every* ply."
          t={t}
          start={12.0}
          outStart={22.2}
          size={44}
        />

        <div
          style={{
            display: 'flex',
            gap: 18,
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
              <span style={{ color: T.accent, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {`depth ${scanCount}/14`}
              </span>
            </div>
            <div style={{ height: 5, borderRadius: 99, background: 'rgba(247,239,228,0.08)', overflow: 'hidden' }}>
              <div style={{ width: `${(streamP * 100).toFixed(1)}%`, height: '100%', background: T.accent }} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {moves.map((mv, idx) => {
                const mp = expoOut(seg(t, 16.4 + idx * 0.45, 0.35));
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
                      background: isBl ? T.dangerSoft : isMate ? T.successSoft : 'rgba(247,239,228,0.05)',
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

// ─── Scene 3: 23.0 – 36.5s · Split-Stage Forensics + 3D Loupe ─────────────────
export function ForensicsScene({ t }) {
  if (t < 22.8 || t > 36.9) return null;

  const enterP = expoOut(seg(t, 23.1, 0.55));
  const exitP = t > 36.0 ? accelExit(seg(t, 36.0, 0.5)) : 0;

  // Radar polygon growth
  const radP = expoOut(seg(t, 25.0, 1.1));
  const cx = 110;
  const cy = 96;
  const r = 64 * radP;
  const vals = [0.78, 0.74, 0.42, 0.61, 0.38];
  const labels = ['Safety', 'Aggr.', 'Compl.', 'Pati.', 'Depth'];
  const pts = vals.map((v, i) => {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    return `${(cx + Math.cos(a) * r * v).toFixed(1)},${(cy + Math.sin(a) * r * v).toFixed(1)}`;
  }).join(' ');

  // Eval bar drop from 84% white to 18% white on blunder
  const evalWhite = lerp(84, 22, easeIO(seg(t, 24.4, 1.8)));

  // 3D floating loupe reveal focused on f7
  const loupeP = expoOut(seg(t, 28.0, 0.65));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '104px 68px 50px',
        display: 'grid',
        gridTemplateColumns: '0.88fr 1.12fr',
        gap: 44,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
      }}
    >
      {/* Left: Carried Board + Live Eval Bar + 3D Floating Loupe */}
      <div style={{ display: 'flex', gap: 18, alignItems: 'center', position: 'relative' }}>
        {/* Live Eval Bar */}
        <div
          style={{
            width: 22,
            height: 360,
            borderRadius: 8,
            overflow: 'hidden',
            border: '1px solid rgba(226,125,56,0.28)',
            background: '#1E1612',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
        >
          <div style={{ width: '100%', height: `${evalWhite.toFixed(1)}%`, background: '#F7EFE4' }} />
        </div>

        <div style={{ position: 'relative', transform: 'rotateY(6deg) rotateX(2deg)' }}>
          <MiniBoard
            fen={FEN_TACTIC}
            size={360}
            highlight={[{ sq: 'f7', bg: 'rgba(232,106,80,0.62)' }]}
            bestArrow={{ from: 'f3', to: 'f7', progress: expoOut(seg(t, 26.2, 0.8)), color: T.success }}
          />

          {/* 3D Floating Loupe Magnifier over f7 */}
          {loupeP > 0.01 && (
            <div
              style={{
                position: 'absolute',
                right: -28,
                top: -22,
                width: 126,
                height: 126,
                borderRadius: '999px',
                border: `2.5px solid ${T.accent}`,
                background: 'rgba(20,14,11,0.94)',
                boxShadow: '0 22px 48px rgba(0,0,0,0.75)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${(0.84 + 0.16 * loupeP).toFixed(3)}) translate3d(0, ${((1 - loupeP) * 16).toFixed(1)}px, 40px)`,
                opacity: loupeP,
              }}
            >
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: T.ink3, letterSpacing: 1 }}>
                HOTSPOT · 2.3×
              </span>
              <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 34, color: T.danger, lineHeight: 1.05 }}>
                f7
              </span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.success }}>
                Qxf7#
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Caption + Forensics Bento Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <KineticWords
          text="See *where* games actually turn."
          t={t}
          start={23.6}
          outStart={35.8}
          size={44}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Blunders by Phase */}
          <div
            style={{
              padding: 20,
              borderRadius: 16,
              background: T.surface,
              border: `1px solid ${T.hairline}`,
              opacity: expoOut(seg(t, 24.4, 0.5)),
            }}
          >
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, marginBottom: 14 }}>
              Blunders by Phase
            </div>
            {[
              { name: 'Opening', pct: 50, color: T.accent },
              { name: 'Middlegame', pct: 50, color: T.danger },
              { name: 'Endgame', pct: 0, color: T.success },
            ].map((row, idx) => (
              <div key={row.name} style={{ marginBottom: idx < 2 ? 12 : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 12, color: T.ink2, marginBottom: 5 }}>
                  <span>{row.name}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontVariantNumeric: 'tabular-nums' }}>{`${Math.round(row.pct * expoOut(seg(t, 24.8 + idx * 0.15, 0.8)))}%`}</span>
                </div>
                <div style={{ height: 5, borderRadius: 99, background: 'rgba(247,239,228,0.08)', overflow: 'hidden' }}>
                  <div style={{ width: `${(row.pct * expoOut(seg(t, 24.8 + idx * 0.15, 0.8))).toFixed(1)}%`, height: '100%', background: row.color }} />
                </div>
              </div>
            ))}
          </div>

          {/* Unclipped Playstyle Radar */}
          <div
            style={{
              padding: 16,
              borderRadius: 16,
              background: T.surface,
              border: `1px solid ${T.hairline}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: expoOut(seg(t, 25.0, 0.5)),
            }}
          >
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, alignSelf: 'flex-start', marginBottom: 4 }}>
              Playstyle Radar
            </div>
            <svg width="220" height="190" viewBox="0 0 220 190" aria-hidden="true">
              {[0.33, 0.66, 1].map((s) => {
                const ring = [0, 1, 2, 3, 4].map((i) => {
                  const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                  return `${(cx + Math.cos(a) * 64 * s).toFixed(1)},${(cy + Math.sin(a) * 64 * s).toFixed(1)}`;
                }).join(' ');
                return <polygon key={s} points={ring} fill="none" stroke="rgba(226,125,56,0.16)" strokeWidth="1" />;
              })}
              <polygon points={pts} fill="rgba(226,125,56,0.28)" stroke={T.accent} strokeWidth="2" />
              {labels.map((lbl, i) => {
                const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                const lx = cx + Math.cos(a) * 84;
                const ly = cy + Math.sin(a) * 80;
                return (
                  <text key={lbl} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill={T.ink2} fontSize="10" fontFamily="JetBrains Mono, monospace">
                    {lbl}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Scene 4: 36.5 – 48.0s · Night Plate Payoff + Interactive Drill ────────────
export function NightPlateScene({ t }) {
  if (t < 36.2 || t > 48.4) return null;

  const wipeIn = easeIO(seg(t, 36.4, 0.6));
  const wipeOut = t > 47.6 ? easeIO(seg(t, 47.6, 0.6)) : 0;
  const clipTop = (1 - wipeIn) * 100;
  const clipBottom = wipeOut * 100;

  const playedMate = t >= 41.3;
  const cpRoll = Math.round(lerp(-850, 0, expoOut(seg(t, 37.8, 1.4))));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: T.nightBg,
        clipPath: `inset(${clipTop.toFixed(2)}% 0% ${clipBottom.toFixed(2)}% 0%)`,
        padding: '104px 76px 50px',
        display: 'grid',
        gridTemplateColumns: '1fr 0.9fr',
        gap: 54,
        alignItems: 'center',
      }}
    >
      {/* Ambient radial rim glow (dark plate hero only) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '8%',
          top: '18%',
          width: 440,
          height: 440,
          borderRadius: '999px',
          background: 'radial-gradient(circle, rgba(226,125,56,0.16) 0%, transparent 68%)',
          pointerEvents: 'none',
        }}
      />

      {/* Left: Rolling Metric + Honest Trainer Rules */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'relative', zIndex: 2 }}>
        <KineticWords
          text="Drill your own *blunders*."
          t={t}
          start={37.0}
          outStart={47.2}
          size={50}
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
            {playedMate ? 'Checkmate found · Stage solved' : 'Recovered with f3 → f7'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              background: T.successSoft,
              border: '1px solid rgba(79,174,120,0.45)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              color: T.success,
              fontWeight: 600,
            }}
          >
            {playedMate ? 'SOLVED 1 / 3' : 'SOLVED 0 / 3'}
          </div>
          <div
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              background: 'rgba(226,125,56,0.12)',
              border: `1px solid ${T.accentBorder}`,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              color: T.accent,
            }}
          >
            Hints never inflate Solved score
          </div>
        </div>
      </div>

      {/* Right: Interactive Board Execution */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', zIndex: 2 }}>
        <MiniBoard
          fen={playedMate ? FEN_SOLVED : FEN_TACTIC}
          size={370}
          highlight={playedMate ? [{ sq: 'f7', bg: 'rgba(79,174,120,0.62)' }] : [{ sq: 'f3', bg: 'rgba(226,125,56,0.45)' }]}
          bestArrow={!playedMate ? { from: 'f3', to: 'f7', progress: expoOut(seg(t, 39.2, 0.7)), color: T.accent } : null}
        />
        <ClickRing x={260} y={72} t={t} at={41.2} size={140} color={T.success} />
        <ClickRing x={260} y={72} t={t} at={43.0} size={160} color={T.accent} />
      </div>
    </div>
  );
}

// ─── Scene 5: 48.0 – 60.0s · Closing Lockup ───────────────────────────────────
export function OutroScene({ t }) {
  if (t < 47.8) return null;

  const enterP = expoOut(seg(t, 48.2, 0.7));
  const pills = ['Depth-14 Stockfish', 'Local browser cache', 'One-click clear'];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '108px 80px 64px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 26,
        opacity: enterP,
        transform: `translate3d(0, ${((1 - enterP) * 20).toFixed(1)}px, 0)`,
      }}
    >
      {/* King Mark */}
      <svg width="52" height="52" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <rect x="18" y="4" width="8" height="4" rx="1" fill="#E27D38" />
        <rect x="20" y="2" width="4" height="8" rx="1" fill="#E27D38" />
        <rect x="14" y="12" width="16" height="4" rx="1" fill="#F0AB6C" />
        <path d="M12 16 L10 34 L34 34 L32 16 Z" fill="#E27D38" />
        <rect x="9" y="34" width="26" height="5" rx="2" fill="#F0AB6C" />
      </svg>

      <KineticWords
        text="Understand the move before you *drop* it."
        t={t}
        start={49.0}
        outStart={61.0}
        size={52}
        align="center"
      />

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
        {pills.map((label, i) => {
          const p = expoOut(seg(t, 50.8 + i * 0.25, 0.45));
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
                transform: `translate3d(0, ${((1 - p) * 10).toFixed(1)}px, 0)`,
              }}
            >
              {label}
            </span>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 14,
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 600,
          fontSize: 18,
          color: T.accent,
          opacity: expoOut(seg(t, 52.0, 0.6)),
        }}
      >
        Chess Coach OS
      </div>
    </div>
  );
}
