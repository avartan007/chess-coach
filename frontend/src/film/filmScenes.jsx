import React from 'react';
import {
  T,
  seg,
  lerp,
  expoOut,
  accelExit,
  easeIO,
  impactShake,
  KineticWords,
  FocusBox,
  ClickRing,
  Cursor,
  MiniBoard,
  OpticalLoupe,
  SpecularSheen,
  EvalSparkline,
} from './filmPrimitives';

// ─── Multi-Frame FEN Sequence Library ─────────────────────────────────────────
const FEN_START     = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const FEN_E4        = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const FEN_E5        = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const FEN_BC4       = 'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2';
const FEN_NC6       = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3';
const FEN_QF3       = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3';
const FEN_BC5       = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
const FEN_NE2       = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPPNPPP/RNB1K2R b KQkq - 5 4';

const FEN_H6_PRE    = 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 b - - 0 7';
const FEN_H6_POST   = 'r1bq1rk1/ppp2pp1/2np1n1p/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 8';

const FEN_BACK_PRE  = '6k1/5ppp/8/8/8/8/5PPP/4r1K1 w - - 0 28';
const FEN_BACK_POST = '6k1/5ppp/8/8/8/8/5PPP/4rK2 b - - 1 28';

const FEN_ROOK_PRE  = '3r2k1/5ppp/8/4p3/4R3/8/5PPP/6K1 w - - 0 34';
const FEN_ROOK_POST = '3r2k1/5ppp/8/4R3/8/8/5PPP/6K1 b - - 0 34';

const FEN_TACTIC    = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
const FEN_SOLVED    = 'r1bqkbnr/pppp1Qpp/2n5/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4';

// ─── Beat 1: 0.00 – 7.25s · Friction (4 Live Blunder Frames + Impact Shake) ──
export function ProblemScene({ t }) {
  if (t < 0 || t > 7.45) return null;

  const enterP = expoOut(seg(t, 0.0, 0.26));
  const exitP = t > 7.02 ? accelExit(seg(t, 7.02, 0.23)) : 0;

  const clockVal = Math.max(0.1, 2.0 - t * 0.27).toFixed(1);

  const blunders = [
    { at: 0.90, move: '4. Ne2??',   loss: '−8.5', note: 'Dropped knight · missed Qxf7#' },
    { at: 2.35, move: '12. h6??',   loss: '−3.1', note: 'Weakened kingside pin' },
    { at: 3.80, move: '28. Kf1??',  loss: '−9.2', note: 'Walked into back-rank mate' },
    { at: 5.20, move: '34. Rxe5??', loss: '−6.4', note: 'Hung rook in time scramble' },
  ];

  // 4 distinct animated chess positions across Beat 1!
  let fen = FEN_BC5;
  let movingPiece = null;
  let highlight = [{ sq: 'f7', bg: 'rgba(232,106,80,0.38)' }];
  let activeBlunderIdx = -1;
  let shake = { x: 0, y: 0 };
  let evalWhite = 72;

  if (t >= 0.70 && t < 2.25) {
    activeBlunderIdx = 0;
    const p = seg(t, 0.72, 0.34);
    fen = p >= 0.99 ? FEN_NE2 : FEN_BC5;
    movingPiece = p < 0.99 ? { piece: 'N', from: 'g1', to: 'e2', progress: p, trailColor: T.danger } : null;
    highlight = [{ sq: 'g1', bg: 'rgba(232,106,80,0.45)' }, { sq: 'e2', bg: 'rgba(232,106,80,0.72)' }];
    shake = impactShake(t, 1.05, 0.34, 7);
    evalWhite = lerp(74, 24, expoOut(seg(t, 0.95, 0.5)));
  } else if (t >= 2.25 && t < 3.70) {
    activeBlunderIdx = 1;
    const p = seg(t, 2.28, 0.32);
    fen = p >= 0.99 ? FEN_H6_POST : FEN_H6_PRE;
    movingPiece = p < 0.99 ? { piece: 'p', from: 'h7', to: 'h6', progress: p, trailColor: T.danger } : null;
    highlight = [{ sq: 'h7', bg: 'rgba(232,106,80,0.42)' }, { sq: 'h6', bg: 'rgba(232,106,80,0.68)' }];
    shake = impactShake(t, 2.58, 0.30, 5);
    evalWhite = lerp(52, 78, expoOut(seg(t, 2.40, 0.5)));
  } else if (t >= 3.70 && t < 5.10) {
    activeBlunderIdx = 2;
    const p = seg(t, 3.72, 0.32);
    fen = p >= 0.99 ? FEN_BACK_POST : FEN_BACK_PRE;
    movingPiece = p < 0.99 ? { piece: 'K', from: 'g1', to: 'f1', progress: p, trailColor: T.danger } : null;
    highlight = [{ sq: 'e1', bg: 'rgba(232,106,80,0.68)' }, { sq: 'f1', bg: 'rgba(232,106,80,0.52)' }];
    shake = impactShake(t, 4.02, 0.34, 8);
    evalWhite = lerp(44, 10, expoOut(seg(t, 3.85, 0.5)));
  } else if (t >= 5.10) {
    activeBlunderIdx = 3;
    const p = seg(t, 5.12, 0.32);
    fen = p >= 0.99 ? FEN_ROOK_POST : FEN_ROOK_PRE;
    movingPiece = p < 0.99 ? { piece: 'R', from: 'e4', to: 'e5', progress: p, trailColor: T.danger } : null;
    highlight = [{ sq: 'e5', bg: 'rgba(232,106,80,0.72)' }, { sq: 'd8', bg: 'rgba(226,125,56,0.45)' }];
    shake = impactShake(t, 5.42, 0.34, 7);
    evalWhite = lerp(55, 16, expoOut(seg(t, 5.25, 0.5)));
  }

  const camScale = lerp(0.97, 1.08, easeIO(seg(t, 0, 7.25)));
  const boardRotY = lerp(-12, -2, easeIO(seg(t, 0, 7.25)));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '96px 68px 42px',
        display: 'grid',
        gridTemplateColumns: '1.14fr 0.86fr',
        gap: 44,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${(-48 * exitP).toFixed(1)}px, ${((1 - enterP) * 14).toFixed(1)}px, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px',
              borderRadius: 999,
              background: T.dangerSoft,
              border: '1px solid rgba(232,106,80,0.48)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: T.danger,
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '999px', background: T.danger, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 9)) }} />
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
            {activeBlunderIdx >= 0 ? `FRAME 0${activeBlunderIdx + 1}/04 · BLUNDER REEL` : 'RE-QUEUE · REPEAT'}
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
            opacity: expoOut(seg(t, 0.50, 0.28)),
          }}
        >
          Random puzzles train someone else&rsquo;s mistakes. Never the habits draining your own rating.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 506 }}>
          {blunders.map((b, idx) => {
            const p = expoOut(seg(t, b.at, 0.26));
            if (p <= 0.01) return null;
            const isActive = idx === activeBlunderIdx;
            return (
              <div
                key={b.move}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: isActive ? 'rgba(232,106,80,0.14)' : T.surface,
                  border: `1px solid ${isActive ? 'rgba(232,106,80,0.65)' : 'rgba(232,106,80,0.26)'}`,
                  opacity: p,
                  transform: `translate3d(${((1 - p) * 26).toFixed(1)}px, 0, 0) scale(${isActive ? 1.015 : 1})`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 13, color: T.danger }}>
                    {b.move}
                  </span>
                  <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: isActive ? T.ink : T.ink2 }}>
                    {b.note}
                  </span>
                </div>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 13, color: T.danger, fontVariantNumeric: 'tabular-nums' }}>
                  {b.loss}
                </span>
                <SpecularSheen t={t} at={b.at + 0.08} dur={0.65} opacity={0.18} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: 3D Tilted Live Multi-Frame Board + Mini Eval Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 14,
          transform: `scale(${camScale.toFixed(3)}) rotateY(${boardRotY.toFixed(2)}deg) rotateX(3deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          style={{
            width: 16,
            height: 376,
            borderRadius: 6,
            overflow: 'hidden',
            border: '1px solid rgba(232,106,80,0.38)',
            background: '#1C1410',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
        >
          <div style={{ width: '100%', height: `${evalWhite.toFixed(1)}%`, background: '#F7EFE4' }} />
        </div>

        <div style={{ position: 'relative' }}>
          <MiniBoard
            fen={fen}
            size={376}
            highlight={highlight}
            movingPiece={movingPiece}
            shake={shake}
            pulseSquare={activeBlunderIdx === 0 ? 'f7' : activeBlunderIdx === 2 ? 'e1' : null}
            pulseP={t > 0.9 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 7)) : 0}
          />
          <ClickRing x={212} y={306} t={t} at={1.05} size={110} color={T.danger} />
          <ClickRing x={352} y={118} t={t} at={2.58} size={110} color={T.danger} />
          <ClickRing x={258} y={352} t={t} at={4.02} size={120} color={T.danger} />
          <ClickRing x={212} y={165} t={t} at={5.42} size={110} color={T.danger} />
        </div>
      </div>
    </div>
  );
}

// ─── Beat 2: 7.25 – 16.36s · Multi-Source Import + Live SSE Playback ──────────
export function ImportScene({ t }) {
  if (t < 7.10 || t > 16.58) return null;

  const enterP = expoOut(seg(t, 7.25, 0.28));
  const exitP = t > 16.12 ? accelExit(seg(t, 16.12, 0.24)) : 0;

  // Source tab switcher micro-choreography (Lichess -> Paste PGN -> Chess.com)
  const activeTab = t < 7.85 ? 1 : t < 8.30 ? 2 : 0;
  const tabs = ['Chess.com', 'Lichess', 'Paste PGN'];

  // Swift typed handle
  const fullName = 'Magnus_Carlsen';
  const charCount = Math.floor(lerp(0, fullName.length, seg(t, 8.55, 1.15)));
  const typed = fullName.slice(0, charCount);

  // Cursor arc: input -> submit button
  const curP = easeIO(seg(t, 9.85, 0.65));
  const curX = lerp(330, 380, curP);
  const curY = lerp(310, 422, curP);
  const clicking = t >= 10.58 && t <= 10.74 ? 1 : 0;

  // Fast dual-stream data transfer & SSE game counter
  const streamP = expoOut(seg(t, 10.7, 1.35));
  const gameDone = Math.min(10, Math.floor(lerp(1, 10.9, seg(t, 10.9, 3.8))));
  const scanDepth = Math.min(14, Math.floor(lerp(1, 14.9, seg(t, 10.8, 1.8))));

  // 5-frame live animated board playback inside the Engine Bay!
  const replaySteps = [
    { at: 11.10, pre: FEN_START, post: FEN_E4,  piece: 'P', from: 'e2', to: 'e4', san: '1. e4' },
    { at: 11.95, pre: FEN_E4,    post: FEN_E5,  piece: 'p', from: 'e7', to: 'e5', san: '1... e5' },
    { at: 12.80, pre: FEN_E5,    post: FEN_BC4, piece: 'B', from: 'f1', to: 'c4', san: '2. Bc4' },
    { at: 13.65, pre: FEN_BC4,   post: FEN_NC6, piece: 'n', from: 'b8', to: 'c6', san: '2... Nc6' },
    { at: 14.50, pre: FEN_NC6,   post: FEN_QF3, piece: 'Q', from: 'd1', to: 'f3', san: '3. Qf3' },
  ];

  let bayFen = FEN_START;
  let bayMove = null;
  for (const st of replaySteps) {
    if (t >= st.at) {
      const mp = seg(t, st.at, 0.34);
      if (mp < 0.99) {
        bayFen = st.pre;
        bayMove = { piece: st.piece, from: st.from, to: st.to, progress: mp, trailColor: T.accent };
      } else {
        bayFen = st.post;
        bayMove = null;
      }
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '96px 68px 42px',
        display: 'grid',
        gridTemplateColumns: '0.92fr 0.22fr 0.96fr',
        gap: 16,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 44 - exitP * 44).toFixed(1)}px, 0, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Left: Multi-Source Import Card */}
      <div
        style={{
          position: 'relative',
          padding: 28,
          borderRadius: 20,
          background: T.surface,
          border: `1px solid ${T.accentBorder}`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.70)',
          transform: `rotateY(${lerp(8, 3, easeIO(seg(t, 7.25, 8.5))).toFixed(2)}deg) rotateX(2deg)`,
          backfaceVisibility: 'hidden',
        }}
      >
        <SpecularSheen t={t} at={7.6} dur={0.95} opacity={0.20} />
        <SpecularSheen t={t} at={10.72} dur={0.80} opacity={0.26} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 21, color: T.ink }}>
            Sync Any Game Source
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
            2× FASTER
          </span>
        </div>

        {/* Animated 3-Source Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 6,
            padding: 4,
            borderRadius: 10,
            background: '#0C0806',
            border: `1px solid ${T.hairline}`,
            marginBottom: 16,
          }}
        >
          {tabs.map((tab, idx) => (
            <div
              key={tab}
              style={{
                textAlign: 'center',
                padding: '6px 4px',
                borderRadius: 7,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                fontWeight: 700,
                background: activeTab === idx ? T.accent : 'transparent',
                color: activeTab === idx ? '#0A0805' : T.ink3,
              }}
            >
              {tab}
            </div>
          ))}
        </div>

        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, marginBottom: 6 }}>
          PUBLIC USERNAME · ZERO SIGNUP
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
            background: t >= 10.65 ? T.accentLt : T.accent,
            color: '#0A0805',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 700,
            fontSize: 15,
            textAlign: 'center',
          }}
        >
          {t >= 10.7 ? `Streaming Game ${gameDone} / 10…` : 'Sync Public Games →'}
          <FocusBox show={seg(t, 10.1, 0.20) * (1 - seg(t, 11.2, 0.22))} />
        </div>

        <Cursor x={curX - 110} y={curY - 125} clicking={clicking} opacity={seg(t, 9.4, 0.18) * (1 - seg(t, 11.5, 0.22))} />
        <ClickRing x={265} y={295} t={t} at={10.65} size={114} color={T.accent} />
      </div>

      {/* Center: Dual Animated SVG Bezier Data Streams with Traveling Packet */}
      <svg aria-hidden="true" width="110" height="140" viewBox="0 0 110 140" style={{ justifySelf: 'center', overflow: 'visible' }}>
        <path d="M 4 50 C 36 12, 74 88, 106 50" fill="none" stroke="rgba(226,125,56,0.16)" strokeWidth="2" />
        <path d="M 4 92 C 36 124, 74 56, 106 92" fill="none" stroke="rgba(79,174,120,0.14)" strokeWidth="1.8" />
        <path
          d="M 4 50 C 36 12, 74 88, 106 50"
          fill="none"
          stroke={T.accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="150"
          strokeDashoffset={(1 - streamP) * 150}
        />
        <path
          d="M 4 92 C 36 124, 74 56, 106 92"
          fill="none"
          stroke={T.success}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="150"
          strokeDashoffset={(1 - expoOut(seg(t, 11.0, 1.4))) * 150}
        />
        {t >= 10.8 && (
          <circle
            cx={lerp(4, 106, ((t - 10.8) * 1.15) % 1)}
            cy={50 + Math.sin((((t - 10.8) * 1.15) % 1) * Math.PI * 2) * 14}
            r="4.5"
            fill="#F7EFE4"
          />
        )}
      </svg>

      {/* Right: Headline + Live SSE Engine Bay */}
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
            position: 'relative',
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            padding: 18,
            borderRadius: 16,
            background: T.surface,
            border: `1px solid ${t >= 10.7 ? T.accentBorder : T.hairline}`,
            boxShadow: '0 20px 50px rgba(0,0,0,0.62)',
          }}
        >
          <MiniBoard fen={bayFen} size={184} coordinates={false} movingPiece={bayMove} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
              <span style={{ color: T.ink3 }}>SSE STREAM</span>
              <span style={{ color: T.accent, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {`depth ${scanDepth}/14`}
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 99, background: 'rgba(247,239,228,0.08)', overflow: 'hidden' }}>
              <div style={{ width: `${(expoOut(seg(t, 10.75, 4.4)) * 100).toFixed(1)}%`, height: '100%', background: `linear-gradient(90deg, ${T.accent}, ${T.success})` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink2 }}>
              <span>{t >= 10.7 ? `Game ${gameDone} / 10` : 'Waiting for sync…'}</span>
              <span style={{ color: T.success }}>prev_info cache</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {replaySteps.map((st) => {
                const mp = expoOut(seg(t, st.at, 0.24));
                return (
                  <span
                    key={st.san}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 6,
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 12,
                      fontWeight: 600,
                      background: 'rgba(226,125,56,0.14)',
                      color: T.ink,
                      opacity: mp,
                      transform: `translate3d(0, ${((1 - mp) * 6).toFixed(1)}px, 0)`,
                    }}
                  >
                    {st.san}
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

// ─── Beat 3: 16.36 – 25.28s · Every Ply Graded + Live Eval Sparkline ──────────
export function GradesScene({ t }) {
  if (t < 16.20 || t > 25.48) return null;

  const enterP = expoOut(seg(t, 16.36, 0.28));
  const exitP = t > 25.04 ? accelExit(seg(t, 25.04, 0.24)) : 0;

  // 4-frame live game sequence inside GradesScene!
  let fen = FEN_BC4;
  let movingPiece = null;
  let evalWhite = 56;
  let cpLabel = '+0.4';
  let isBlunderMoment = false;
  let shake = { x: 0, y: 0 };

  if (t >= 16.8 && t < 18.1) {
    const p = seg(t, 16.85, 0.35);
    fen = p >= 0.99 ? FEN_QF3 : FEN_NC6;
    movingPiece = p < 0.99 ? { piece: 'Q', from: 'd1', to: 'f3', progress: p, trailColor: T.blue } : null;
    evalWhite = lerp(55, 46, easeIO(seg(t, 16.9, 0.6)));
    cpLabel = '−0.5';
  } else if (t >= 18.1 && t < 19.6) {
    const p = seg(t, 18.15, 0.35);
    fen = p >= 0.99 ? FEN_BC5 : FEN_QF3;
    movingPiece = p < 0.99 ? { piece: 'b', from: 'f8', to: 'c5', progress: p, trailColor: T.danger } : null;
    evalWhite = lerp(46, 94, easeIO(seg(t, 18.2, 0.6)));
    cpLabel = '+M1';
  } else if (t >= 19.6) {
    const p = seg(t, 19.65, 0.35);
    fen = p >= 0.99 ? FEN_NE2 : FEN_BC5;
    movingPiece = p < 0.99 ? { piece: 'N', from: 'g1', to: 'e2', progress: p, trailColor: T.danger } : null;
    evalWhite = lerp(94, 18, easeIO(seg(t, 19.7, 0.7)));
    cpLabel = '−8.5';
    isBlunderMoment = t >= 19.95;
    shake = impactShake(t, 19.98, 0.32, 6);
  }

  // Push-in camera zoom on the critical f7 moment
  const zoomP = easeIO(seg(t, 20.5, 1.1)) * (1 - easeIO(seg(t, 23.6, 1.1)));
  const boardScale = 1 + zoomP * 0.08;

  const grades = [
    { label: 'Brilliant',  sym: '★',  color: T.info,    bg: T.infoSoft,    at: 17.5 },
    { label: 'Best',       sym: '!',  color: T.success, bg: T.successSoft, at: 17.75 },
    { label: 'Excellent',  sym: '✓',  color: T.blue,    bg: T.blueSoft,    at: 18.0 },
    { label: 'Inaccuracy', sym: '≈',  color: T.warn,    bg: T.warnSoft,    at: 18.25 },
    { label: 'Mistake',    sym: '?',  color: T.accent,  bg: T.accentSoft,  at: 18.50 },
    { label: 'Blunder',    sym: '??', color: T.danger,  bg: T.dangerSoft,  at: 18.75 },
  ];

  const sparkP = expoOut(seg(t, 17.8, 3.6));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '96px 68px 42px',
        display: 'grid',
        gridTemplateColumns: '0.86fr 1.14fr',
        gap: 44,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 40 - exitP * 40).toFixed(1)}px, 0, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Left: Real Eval Bar + 4-Frame Live Board */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            transform: `scale(${boardScale.toFixed(3)}) rotateY(${lerp(6, 1, zoomP).toFixed(2)}deg) rotateX(2deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            style={{
              width: 26,
              height: 356,
              borderRadius: 8,
              overflow: 'hidden',
              border: '1px solid rgba(226,125,56,0.36)',
              background: '#1E1612',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              position: 'relative',
            }}
          >
            <div style={{ width: '100%', height: `${evalWhite.toFixed(1)}%`, background: '#F7EFE4' }} />
            <span
              style={{
                position: 'absolute',
                top: 6,
                left: 0,
                right: 0,
                textAlign: 'center',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 9,
                fontWeight: 700,
                color: evalWhite > 85 ? '#0A0805' : '#F7EFE4',
              }}
            >
              {cpLabel}
            </span>
          </div>

          <div style={{ position: 'relative' }}>
            <MiniBoard
              fen={fen}
              size={356}
              movingPiece={movingPiece}
              shake={shake}
              highlight={
                isBlunderMoment
                  ? [{ sq: 'e2', bg: 'rgba(232,106,80,0.68)' }, { sq: 'f7', bg: 'rgba(79,174,120,0.48)' }]
                  : [{ sq: 'f3', bg: 'rgba(79,174,120,0.34)' }]
              }
              bestArrow={{ from: 'f3', to: 'f7', progress: expoOut(seg(t, 20.3, 0.55)), color: T.success }}
            />
            <ClickRing x={200} y={289} t={t} at={19.98} size={110} color={T.danger} />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '6px 14px',
            borderRadius: 8,
            background: 'rgba(14,10,8,0.92)',
            border: `1px solid ${isBlunderMoment ? 'rgba(232,106,80,0.5)' : T.accentBorder}`,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 12,
            color: T.ink2,
          }}
        >
          <span style={{ color: isBlunderMoment ? T.danger : T.success, fontWeight: 700 }}>
            {isBlunderMoment ? '4. Ne2?? (−850 cp)' : 'Live Position Eval'}
          </span>
          <span style={{ color: T.ink3 }}>·</span>
          <span style={{ color: T.success }}>Best: Qxf7#</span>
        </div>
      </div>

      {/* Right: Headline + 6 Move Classification Chips + Live Centipawn Sparkline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <KineticWords
          text="Every *single* ply gets graded."
          t={t}
          start={16.52}
          outStart={24.96}
          size={44}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
          {grades.map((g) => {
            const p = expoOut(seg(t, g.at, 0.24));
            return (
              <div
                key={g.label}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '8px 13px',
                  borderRadius: 10,
                  background: g.bg,
                  border: `1px solid ${g.color}55`,
                  opacity: p,
                  transform: `translate3d(0, ${((1 - p) * 10).toFixed(1)}px, 0)`,
                }}
              >
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 13, color: g.color }}>
                  {g.sym}
                </span>
                <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: 13, color: T.ink }}>
                  {g.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Live Stockfish Evaluation Curve Card */}
        <div
          style={{
            position: 'relative',
            padding: 18,
            borderRadius: 16,
            background: T.surface,
            border: `1px solid ${T.hairline}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <SpecularSheen t={t} at={20.6} dur={0.85} opacity={0.18} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3 }}>
            <span>CENTIPAWN SWING CURVE</span>
            <span style={{ color: T.danger }}>CLIFF ON MOVE 4 (1.2s RUSHED)</span>
          </div>
          <EvalSparkline progress={sparkP} width={490} height={74} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, paddingTop: 4, borderTop: `1px solid ${T.hairline}` }}>
            {[
              { name: 'Opening', pct: 32, color: T.accent },
              { name: 'Middlegame', pct: 54, color: T.danger },
              { name: 'Endgame', pct: 14, color: T.warn },
            ].map((row, idx) => {
              const p = expoOut(seg(t, 19.8 + idx * 0.14, 0.55));
              return (
                <div key={row.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink2, marginBottom: 4 }}>
                    <span>{row.name}</span>
                    <span style={{ color: row.color }}>{`${Math.round(row.pct * p)}%`}</span>
                  </div>
                  <div style={{ height: 5, borderRadius: 99, background: 'rgba(247,239,228,0.08)', overflow: 'hidden' }}>
                    <div style={{ width: `${(row.pct * p).toFixed(1)}%`, height: '100%', background: row.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Beat 4: 25.28 – 33.69s · Patterns DNA + Live Radar Sweep + Piece Bars ────
export function PatternsScene({ t }) {
  if (t < 25.12 || t > 33.90) return null;

  const enterP = expoOut(seg(t, 25.28, 0.28));
  const exitP = t > 33.46 ? accelExit(seg(t, 33.46, 0.23)) : 0;

  const radP = expoOut(seg(t, 26.0, 0.72));
  const cx = 132;
  const cy = 114;
  const r = 74 * radP;
  const vals = [0.78, 0.86, 0.48, 0.64, 0.44];
  const labels = ['Safety', 'Aggr.', 'Compl.', 'Pati.', 'Depth'];
  const coords = vals.map((v, i) => {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    return { x: cx + Math.cos(a) * r * v, y: cy + Math.sin(a) * r * v };
  });
  const pts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  // Continuous radar scanner arm rotation (zero dead frames!)
  const sweepAngle = (t - 25.28) * 1.45 - Math.PI / 2;
  const sweepX = cx + Math.cos(sweepAngle) * 76;
  const sweepY = cy + Math.sin(sweepAngle) * 76;

  const kpiP = expoOut(seg(t, 25.8, 0.85));
  const kpis = [
    { label: 'WIN RATE', val: `${Math.round(54 * kpiP)}%`, color: T.success },
    { label: 'ACCURACY', val: `${(76.4 * kpiP).toFixed(1)}%`, color: T.info },
    { label: 'BLUNDER RATE', val: `${(6.2 * kpiP).toFixed(1)}%`, color: T.danger },
    { label: 'MISSED WINS', val: `${Math.round(3 * kpiP)}`, color: T.accent },
  ];

  const tiltP = expoOut(seg(t, 28.4, 0.32));
  const pieceBars = [
    { name: 'Knight', cnt: 3, pct: 100 },
    { name: 'Pawn',   cnt: 2, pct: 66 },
    { name: 'Rook',   cnt: 1, pct: 34 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '96px 68px 42px',
        display: 'grid',
        gridTemplateColumns: '1.14fr 0.86fr',
        gap: 40,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 40 - exitP * 40).toFixed(1)}px, 0, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <KineticWords
          text="Patterns maps your whole *DNA*."
          t={t}
          start={25.44}
          outStart={33.36}
          size={46}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {kpis.map((k, idx) => {
            const p = expoOut(seg(t, 25.75 + idx * 0.10, 0.28));
            return (
              <div
                key={k.label}
                style={{
                  position: 'relative',
                  padding: '16px 18px',
                  borderRadius: 14,
                  background: T.surface,
                  border: `1px solid ${T.hairline}`,
                  opacity: p,
                  transform: `translate3d(0, ${((1 - p) * 14).toFixed(1)}px, 0)`,
                }}
              >
                <SpecularSheen t={t} at={26.4 + idx * 0.22} dur={0.75} opacity={0.16} />
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3, marginBottom: 5 }}>
                  {k.label}
                </div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 30, color: k.color, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                  {k.val}
                </div>
              </div>
            );
          })}
        </div>

        {/* Vulnerable Pieces Mini-Chart */}
        <div
          style={{
            padding: '13px 16px',
            borderRadius: 12,
            background: T.surface,
            border: `1px solid ${T.hairline}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            opacity: expoOut(seg(t, 27.4, 0.30)),
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: T.ink3 }}>
            <span>MOST VULNERABLE PIECES</span>
            <span style={{ color: T.accent }}>CASTLING DELAY: 67%</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {pieceBars.map((pb, idx) => {
              const bp = expoOut(seg(t, 27.6 + idx * 0.14, 0.45));
              return (
                <div key={pb.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink2, marginBottom: 4 }}>
                    <span>{pb.name}</span>
                    <span style={{ color: T.danger }}>{pb.cnt}</span>
                  </div>
                  <div style={{ height: 5, borderRadius: 99, background: 'rgba(247,239,228,0.08)', overflow: 'hidden' }}>
                    <div style={{ width: `${(pb.pct * bp).toFixed(1)}%`, height: '100%', background: T.danger }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tilt Warning Alert */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '13px 16px',
            borderRadius: 12,
            background: T.dangerSoft,
            border: '1px solid rgba(232,106,80,0.48)',
            opacity: tiltP,
            transform: `translate3d(${((1 - tiltP) * 20).toFixed(1)}px, 0, 0)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '999px', background: T.danger, opacity: 0.45 + 0.55 * Math.abs(Math.sin(t * 7)) }} />
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 14, color: T.ink }}>
              Tilt Warning Triggered
            </span>
          </div>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: T.danger }}>
            4 rushed blunders &lt;1.8s
          </span>
        </div>
      </div>

      {/* Right: 5-Axis Live Scanning Playstyle Radar + Archetype Badge */}
      <div
        style={{
          position: 'relative',
          padding: 24,
          borderRadius: 20,
          background: T.surface,
          border: `1px solid ${T.accentBorder}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          boxShadow: '0 24px 60px rgba(0,0,0,0.68)',
          transform: `rotateY(${lerp(-6, -2, easeIO(seg(t, 25.28, 8.0))).toFixed(2)}deg) rotateX(2deg)`,
          backfaceVisibility: 'hidden',
        }}
      >
        <SpecularSheen t={t} at={27.2} dur={0.9} opacity={0.22} />
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.ink3 }}>
            5-AXIS PLAYSTYLE RADAR
          </span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: T.accent, padding: '2px 7px', borderRadius: 99, background: T.accentSoft }}>
            PNG SHARE CARD
          </span>
        </div>

        <svg width="268" height="226" viewBox="0 0 268 226" aria-hidden="true">
          {[0.33, 0.66, 1].map((s) => {
            const ring = [0, 1, 2, 3, 4].map((i) => {
              const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
              return `${(cx + Math.cos(a) * 74 * s).toFixed(1)},${(cy + Math.sin(a) * 74 * s).toFixed(1)}`;
            }).join(' ');
            return <polygon key={s} points={ring} fill="none" stroke="rgba(226,125,56,0.18)" strokeWidth="1" />;
          })}
          {/* Live rotating scanner sweep */}
          <line x1={cx} y1={cy} x2={sweepX.toFixed(1)} y2={sweepY.toFixed(1)} stroke="rgba(226,125,56,0.55)" strokeWidth="1.5" />
          <polygon points={pts} fill="rgba(226,125,56,0.28)" stroke={T.accent} strokeWidth="2.4" />
          {coords.map((c, i) => (
            <circle key={i} cx={c.x.toFixed(1)} cy={c.y.toFixed(1)} r="3.8" fill="#F7EFE4" stroke={T.accent} strokeWidth="1.8" />
          ))}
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

        <div
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(226,125,56,0.10)',
            border: `1px solid ${T.accentBorder}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: expoOut(seg(t, 28.8, 0.35)),
          }}
        >
          <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 15, color: T.ink }}>
            The Tactical Tactician
          </span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: T.accent }}>
            vs Mikhail Tal
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Beat 5: 33.69 – 43.27s · Real 2.4× Optical Loupe + 4 Live AI Coaches ────
export function CoachScene({ t }) {
  if (t < 33.52 || t > 43.48) return null;

  const enterP = expoOut(seg(t, 33.69, 0.28));
  const exitP = t > 43.05 ? accelExit(seg(t, 43.05, 0.22)) : 0;

  const loupeP = expoOut(seg(t, 34.2, 0.38));
  const driftX = Math.sin(t * 2.1) * 4;
  const driftY = Math.cos(t * 1.7) * 3;

  const coaches = [
    {
      name: 'Grandmaster',
      tag: 'Positional plans & structure',
      color: T.accent,
      at: 35.8,
      quote: '4. Ne2 compromises f7 control and surrenders the forced mate sequence.',
    },
    {
      name: 'Tactical Demon',
      tag: 'Sharp forcing calculations',
      color: T.danger,
      at: 37.6,
      quote: 'YOU MISSED Qxf7#! Always check forcing captures before retreating!',
    },
    {
      name: 'Calm Teacher',
      tag: 'Clear, zero-jargon lessons',
      color: T.success,
      at: 39.4,
      quote: 'Pause 3 seconds on move 4—both bishop and queen already aim at f7.',
    },
    {
      name: 'Brutal Analyzer',
      tag: 'Blunt honesty on every drop',
      color: T.warn,
      at: 41.1,
      quote: '−850 cp in 1.2 seconds. Stop blitzing moves without scanning f7.',
    },
  ];

  // Determine currently active speaking persona
  let activeIdx = 0;
  for (let i = coaches.length - 1; i >= 0; i--) {
    if (t >= coaches[i].at) {
      activeIdx = i;
      break;
    }
  }
  const activeCoach = coaches[activeIdx];
  const quoteChars = Math.floor(lerp(0, activeCoach.quote.length, seg(t, activeCoach.at + 0.08, 0.95)));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '96px 68px 42px',
        display: 'grid',
        gridTemplateColumns: '0.84fr 1.16fr',
        gap: 44,
        alignItems: 'center',
        opacity: enterP * (1 - exitP),
        transform: `translate3d(${((1 - enterP) * 40 - exitP * 40).toFixed(1)}px, 0, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Left: Board + REAL 2.4× Optical Glass Loupe on f7 */}
      <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
        <MiniBoard
          fen={FEN_TACTIC}
          size={352}
          highlight={[{ sq: 'f7', bg: 'rgba(232,106,80,0.68)' }, { sq: 'f3', bg: 'rgba(226,125,56,0.34)' }]}
          bestArrow={{ from: 'f3', to: 'f7', progress: expoOut(seg(t, 34.3, 0.5)), color: T.danger }}
        />

        <div style={{ position: 'absolute', right: -16, top: -22 }}>
          <OpticalLoupe
            fen={FEN_TACTIC}
            targetSq="f7"
            zoom={2.4}
            diameter={166}
            progress={loupeP}
            driftX={driftX}
            driftY={driftY}
          />
        </div>
      </div>

      {/* Right: Headline + 4 AI Coach Persona Cards + Live Commentary Terminal */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        <KineticWords
          text="Hotspots exposed. *Four* AI coaches."
          t={t}
          start={33.86}
          outStart={42.96}
          size={44}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 11 }}>
          {coaches.map((c, idx) => {
            const p = expoOut(seg(t, 34.4 + idx * 0.12, 0.28));
            const isSpeaking = idx === activeIdx && t >= c.at;
            return (
              <div
                key={c.name}
                style={{
                  position: 'relative',
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: isSpeaking ? `${c.color}16` : T.surface,
                  border: `1.5px solid ${isSpeaking ? c.color : `${c.color}3A`}`,
                  opacity: p,
                  transform: `translate3d(0, ${((1 - p) * 14).toFixed(1)}px, 0) scale(${isSpeaking ? 1.02 : 1})`,
                  boxShadow: isSpeaking ? `0 0 0 4px ${c.color}22` : 'none',
                }}
              >
                <SpecularSheen t={t} at={c.at} dur={0.65} opacity={0.20} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 17, color: c.color }}>
                    {c.name}
                  </span>
                  {isSpeaking && (
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: c.color }}>LIVE</span>
                  )}
                </div>
                <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 12, color: T.ink2 }}>
                  {c.tag}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Rotating Coach Commentary Box */}
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 14,
            background: '#0E0A07',
            border: `1px solid ${activeCoach.color}55`,
            borderLeft: `3.5px solid ${activeCoach.color}`,
            minHeight: 74,
            opacity: expoOut(seg(t, 35.6, 0.28)),
          }}
        >
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: activeCoach.color, fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>
            {`${activeCoach.name} · Move 4 Telemetry`}
          </div>
          <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: T.ink, lineHeight: 1.4 }}>
            {activeCoach.quote.slice(0, quoteChars)}
            <span style={{ color: activeCoach.color, opacity: Math.sin(t * 14) > 0 ? 1 : 0 }}>▍</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Beat 6: 43.27 – 51.46s · Night Plate Payoff + Live Piece-Glide Drill ─────
export function NightPlateScene({ t }) {
  if (t < 43.10 || t > 51.68) return null;

  const wipeIn = easeIO(seg(t, 43.27, 0.35));
  const wipeOut = t > 51.10 ? easeIO(seg(t, 51.10, 0.35)) : 0;
  const clipTop = (1 - wipeIn) * 100;
  const clipBottom = wipeOut * 100;

  // Interactive cursor grabs Queen on f3 and slams it onto f7!
  const curMove1 = easeIO(seg(t, 44.3, 0.65));
  const curMove2 = easeIO(seg(t, 45.2, 0.55));
  const curX = t < 45.1 ? lerp(460, 260, curMove1) : lerp(260, 260, curMove2);
  const curY = t < 45.1 ? lerp(320, 255, curMove1) : lerp(255, 72, curMove2);
  const clicking = (t >= 44.95 && t <= 45.12) || (t >= 45.75 && t <= 45.92) ? 1 : 0;

  // Smooth gliding Queen animation f3 -> f7 (45.80 -> 46.18s)
  const glideP = seg(t, 45.80, 0.36);
  const playedMate = glideP >= 0.99;
  const mateShake = impactShake(t, 46.16, 0.38, 8);

  const cpRoll = Math.round(lerp(-850, 0, expoOut(seg(t, 43.8, 0.9))));
  const solvedCount = t < 46.16 ? 0 : t < 48.2 ? 1 : t < 49.6 ? 2 : 3;

  // Dramatic push-in zoom on checkmate landing
  const camScale = 1 + expoOut(seg(t, 46.16, 0.5)) * 0.05;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: T.nightBg,
        clipPath: `inset(${clipTop.toFixed(2)}% 0% ${clipBottom.toFixed(2)}% 0%)`,
        padding: '96px 72px 42px',
        display: 'grid',
        gridTemplateColumns: '1.05fr 0.85fr',
        gap: 48,
        alignItems: 'center',
      }}
    >
      {/* Dynamic Rim Glow — shifts Amber -> Emerald on Checkmate */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '6%',
          top: '14%',
          width: 480,
          height: 480,
          borderRadius: '999px',
          background: playedMate
            ? 'radial-gradient(circle, rgba(79,174,120,0.26) 0%, transparent 68%)'
            : 'radial-gradient(circle, rgba(226,125,56,0.20) 0%, transparent 68%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'relative', zIndex: 2 }}>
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
              position: 'relative',
              padding: '10px 15px',
              borderRadius: 10,
              background: T.successSoft,
              border: '1px solid rgba(79,174,120,0.52)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 13,
              color: T.success,
              fontWeight: 700,
            }}
          >
            <SpecularSheen t={t} at={46.25} dur={0.7} opacity={0.28} />
            {`WARM-UP SOLVED ${solvedCount} / 3`}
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
            Export Drills (.pgn)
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

      {/* Right: Live Interactive Board with Smooth Queen Glide */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'center',
          zIndex: 2,
          transform: `scale(${camScale.toFixed(3)})`,
        }}
      >
        <MiniBoard
          fen={playedMate ? FEN_SOLVED : FEN_TACTIC}
          size={368}
          shake={mateShake}
          movingPiece={!playedMate && glideP > 0.01 ? { piece: 'Q', from: 'f3', to: 'f7', progress: glideP, trailColor: T.success } : null}
          highlight={
            playedMate
              ? [{ sq: 'f7', bg: 'rgba(79,174,120,0.74)' }, { sq: 'f3', bg: 'rgba(79,174,120,0.28)' }]
              : [{ sq: 'f3', bg: 'rgba(226,125,56,0.52)' }]
          }
          bestArrow={!playedMate && glideP < 0.05 ? { from: 'f3', to: 'f7', progress: expoOut(seg(t, 44.3, 0.55)), color: T.accent } : null}
        />
        <Cursor x={curX} y={curY} clicking={clicking} opacity={seg(t, 44.2, 0.2) * (1 - seg(t, 46.3, 0.25))} />
        <ClickRing x={253} y={253} t={t} at={45.00} size={86} color={T.accent} />
        <ClickRing x={253} y={70}  t={t} at={46.16} size={160} color={T.success} />
        <ClickRing x={253} y={70}  t={t} at={46.55} size={190} color={T.accent} />
      </div>
    </div>
  );
}

// ─── Beat 7: 51.46 – 60.00s · Closing Lockup with 3D Orbiting Feature Cards ──
export function OutroScene({ t, onClose }) {
  if (t < 51.28) return null;

  const enterP = expoOut(seg(t, 51.46, 0.34));
  const pills = ['100% local in browser', 'Chess.com · Lichess · PGN', 'Depth-14 Stockfish'];
  const ringRot = ((t - 51.46) * 14).toFixed(2);
  const floatY = Math.sin((t - 51.46) * 2.2) * 5;

  const sideCards = [
    { side: 'left',  top: 170, title: 'SSE Live Stream',   sub: '2× cached engine', at: 52.2 },
    { side: 'left',  top: 410, title: 'Archetype PNG',     sub: 'Shareable DNA',    at: 52.8 },
    { side: 'right', top: 170, title: '3-Min Warm-Up',     sub: 'Worst 3 blunders', at: 52.5 },
    { side: 'right', top: 410, title: '4 Telemetry Coaches', sub: 'Saved history',  at: 53.1 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        padding: '96px 80px 50px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 20,
        opacity: enterP,
        transform: `translate3d(0, ${((1 - enterP) * 18).toFixed(1)}px, 0)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Concentric Rotating Precision Rings */}
      <svg
        aria-hidden="true"
        width="540"
        height="540"
        viewBox="0 0 540 540"
        style={{
          position: 'absolute',
          left: '50%',
          top: '52%',
          transform: `translate(-50%, -50%) rotate(${ringRot}deg)`,
          opacity: 0.24 * enterP,
          pointerEvents: 'none',
        }}
      >
        <circle cx="270" cy="270" r="195" fill="none" stroke={T.accent} strokeWidth="1" strokeDasharray="6 10" />
        <circle cx="270" cy="270" r="245" fill="none" stroke={T.ink2} strokeWidth="0.8" strokeDasharray="3 14" />
      </svg>

      {/* Flanking 3D Floating Feature Preview Chips */}
      {sideCards.map((c) => {
        const p = expoOut(seg(t, c.at, 0.42));
        const isL = c.side === 'left';
        return (
          <div
            key={c.title}
            style={{
              position: 'absolute',
              [isL ? 'left' : 'right']: 64,
              top: c.top,
              width: 192,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(20,14,11,0.88)',
              border: `1px solid ${T.accentBorder}`,
              textAlign: 'left',
              opacity: p * 0.92,
              transform: `translate3d(${((1 - p) * (isL ? -30 : 30)).toFixed(1)}px, ${(floatY * (isL ? 1 : -1)).toFixed(1)}px, 0) rotateY(${isL ? 10 : -10}deg)`,
              boxShadow: '0 16px 36px rgba(0,0,0,0.55)',
              backfaceVisibility: 'hidden',
            }}
          >
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 13, color: T.ink }}>
              {c.title}
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 10, color: T.accent, marginTop: 2 }}>
              {c.sub}
            </div>
          </div>
        );
      })}

      {/* Emblem with Radial Rim Glow */}
      <div
        style={{
          position: 'relative',
          width: 72,
          height: 72,
          borderRadius: 18,
          background: T.surface,
          border: `1px solid ${T.accentBorder}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 40px rgba(226,125,56,0.28)',
        }}
      >
        <SpecularSheen t={t} at={52.0} dur={0.9} opacity={0.32} />
        <svg width="42" height="42" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <rect x="18" y="4" width="8" height="4" rx="1" fill="#E27D38" />
          <rect x="20" y="2" width="4" height="8" rx="1" fill="#E27D38" />
          <rect x="14" y="12" width="16" height="4" rx="1" fill="#F0AB6C" />
          <path d="M12 16 L10 34 L34 34 L32 16 Z" fill="#E27D38" />
          <rect x="9" y="34" width="26" height="5" rx="2" fill="#F0AB6C" />
        </svg>
      </div>

      <KineticWords
        text="Stop repeating the *same* blunder."
        t={t}
        start={51.68}
        outStart={61.0}
        size={56}
        align="center"
      />

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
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
          position: 'relative',
          overflow: 'hidden',
          marginTop: 6,
          padding: '14px 30px',
          borderRadius: 12,
          border: 'none',
          background: T.accent,
          color: '#0A0805',
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 700,
          fontSize: 17,
          cursor: 'pointer',
          boxShadow: '0 14px 36px rgba(226,125,56,0.34)',
          opacity: expoOut(seg(t, 55.0, 0.34)),
          transform: `translate3d(0, ${((1 - expoOut(seg(t, 55.0, 0.34))) * 10).toFixed(1)}px, 0)`,
        }}
      >
        <SpecularSheen t={t} at={55.8} dur={0.85} opacity={0.42} />
        <SpecularSheen t={t} at={58.1} dur={0.85} opacity={0.36} />
        Chess Coach OS · Analyze Your Games Now →
      </button>
    </div>
  );
}
