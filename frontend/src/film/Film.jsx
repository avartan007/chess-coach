import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  FILM_W,
  FILM_H,
  FILM_DURATION,
  BEATS,
  T,
  FilmGrain,
  RegistrationMarks,
  StageHUD,
} from './filmPrimitives';
import {
  ProblemScene,
  ImportScene,
  GradesScene,
  PatternsScene,
  CoachScene,
  NightPlateScene,
  OutroScene,
} from './filmScenes';
import { createFilmAudio } from './filmAudio';

function getActiveStage(t) {
  for (let i = BEATS.length - 1; i >= 0; i--) {
    if (t >= BEATS[i].start) return i;
  }
  return 0;
}

const FilmStage = React.memo(function FilmStage({ t, onClose }) {
  const activeStage = getActiveStage(t);
  // Flip HUD contrast only while Night Plate covers top band (43.45 - 51.30s)
  const isNight = t >= 43.45 && t <= 51.30;

  // Brisk continuous grid parallax drift (translate3d only, zero dead frames)
  const gx = ((t * 11.5) % 56).toFixed(2);
  const gy = ((t * 5.2) % 56).toFixed(2);

  return (
    <div
      data-film-time={t.toFixed(2)}
      className="relative overflow-hidden select-none antialiased"
      style={{
        width: FILM_W,
        height: FILM_H,
        background: T.bg,
        perspective: '1400px',
        perspectiveOrigin: '50% 48%',
        WebkitFontSmoothing: 'antialiased',
        textRendering: 'geometricPrecision',
      }}
    >
      {/* Drifting Architectural Grid */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: -64,
          backgroundImage: `linear-gradient(${T.grid} 1px, transparent 1px), linear-gradient(90deg, ${T.grid} 1px, transparent 1px)`,
          backgroundSize: '56px 56px',
          transform: `translate3d(-${gx}px, -${gy}px, 0)`,
          willChange: 'transform',
          pointerEvents: 'none',
        }}
      />

      <ProblemScene t={t} />
      <ImportScene t={t} />
      <GradesScene t={t} />
      <PatternsScene t={t} />
      <CoachScene t={t} />
      <NightPlateScene t={t} />
      <OutroScene t={t} onClose={onClose} />

      <StageHUD t={t} activeStage={activeStage} isNight={isNight} />
      <RegistrationMarks />
      <FilmGrain />
    </div>
  );
});

export default function FilmPlayer({ onClose }) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [t, setT] = useState(prefersReduced ? 47.0 : 0);
  const [playing, setPlaying] = useState(!prefersReduced);
  const [muted, setMuted] = useState(true);
  const [scale, setScale] = useState(1);

  const containerRef = useRef(null);
  const stageWrapRef = useRef(null);
  const scrubRef = useRef(null);
  const timeRef = useRef(null);
  const tRef = useRef(prefersReduced ? 47.0 : 0);
  const playingRef = useRef(!prefersReduced);
  const audioRef = useRef(null);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  // Responsive stage scaling to fit any viewport cleanly
  useEffect(() => {
    const updateScale = () => {
      if (!stageWrapRef.current) return;
      const rect = stageWrapRef.current.getBoundingClientRect();
      const s = Math.min(rect.width / FILM_W, rect.height / FILM_H, 1);
      setScale(Math.max(0.22, s));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Initialize audio engine once
  useEffect(() => {
    audioRef.current = createFilmAudio('/film-vo.mp3');
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const seek = useCallback((nextT) => {
    const clamped = Math.max(0, Math.min(FILM_DURATION, Number(nextT) || 0));
    tRef.current = clamped;
    setT(clamped);
    audioRef.current?.seek(clamped);
    if (scrubRef.current) {
      scrubRef.current.value = String(clamped);
    }
    if (timeRef.current) {
      const mm = String(Math.floor(clamped / 60)).padStart(2, '0');
      const ss = String(Math.floor(clamped % 60)).padStart(2, '0');
      timeRef.current.textContent = `${mm}:${ss} / 01:00`;
    }
  }, []);

  // Expose deterministic seek hook for automated frame verification
  useEffect(() => {
    window.__film = { seek, duration: FILM_DURATION };
    return () => {
      if (window.__film) delete window.__film;
    };
  }, [seek]);

  // 120Hz-safe requestAnimationFrame loop with clamped dt
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      if (playingRef.current) {
        let next = tRef.current + dt;
        if (next >= FILM_DURATION) {
          next = FILM_DURATION;
          playingRef.current = false;
          setPlaying(false);
        }
        tRef.current = next;
        setT(next);
        audioRef.current?.sync(next, true);
        if (scrubRef.current) scrubRef.current.value = String(next);
        if (timeRef.current) {
          const mm = String(Math.floor(next / 60)).padStart(2, '0');
          const ss = String(Math.floor(next % 60)).padStart(2, '0');
          timeRef.current.textContent = `${mm}:${ss} / 01:00`;
        }
      } else {
        audioRef.current?.sync(tRef.current, false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Synchronous autoplay unlock inside user click gesture
  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    audioRef.current?.setMuted(nextMuted);
  };

  const handleTogglePlay = () => {
    if (tRef.current >= FILM_DURATION - 0.05) {
      seek(0);
    }
    setPlaying(p => !p);
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const activeChapter = getActiveStage(t);

  return (
    <div
      ref={containerRef}
      className="min-h-[100svh] lg:h-[100dvh] w-full bg-[#060403] flex flex-col justify-between p-4 sm:p-5 box-border"
    >
      {/* Scaled Stage Viewport */}
      <div
        ref={stageWrapRef}
        role="button"
        tabIndex={0}
        aria-label={playing ? 'Pause launch film' : 'Play launch film'}
        onClick={handleTogglePlay}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTogglePlay();
          }
        }}
        className="flex-1 flex items-center justify-center min-h-[260px] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber"
      >
        <div
          style={{
            width: FILM_W * scale,
            height: FILM_H * scale,
            position: 'relative',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 24px 80px rgba(0,0,0,0.85)',
            border: '1px solid rgba(226,125,56,0.22)',
          }}
        >
          <div
            style={{
              width: FILM_W,
              height: FILM_H,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <FilmStage t={t} onClose={onClose} />
          </div>
        </div>
      </div>

      <p className="sm:hidden text-center font-mono text-[11px] text-[#A68B76] mt-2 mb-0">
        Tip: tap Fullscreen or rotate for a larger view.
      </p>

      {/* WCAG 2.2 AA Playback Controls + 7-Chapter Quick Jump */}
      <div className="mt-3 max-w-[1280px] w-full mx-auto glass rounded-2xl px-4 py-3 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="btn-primary !py-2 !px-4 !text-xs !min-h-[44px]"
          >
            {playing ? 'Pause' : t >= FILM_DURATION - 0.1 ? 'Replay' : 'Play'}
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-pressed={!muted}
            className="btn-secondary !py-2 !px-4 !text-xs !min-h-[44px]"
          >
            {muted ? 'Unmute Voiceover' : 'Mute Audio'}
          </button>

          <input
            ref={scrubRef}
            type="range"
            min={0}
            max={FILM_DURATION}
            step={0.05}
            defaultValue={t}
            aria-label="Film timeline scrubber"
            onChange={(e) => seek(e.target.value)}
            className="flex-1 min-w-[140px] accent-[#E27D38] cursor-pointer h-11"
          />

          <span
            ref={timeRef}
            className="font-mono text-xs text-[#C9B39E] tabular-nums min-w-[92px] text-right"
          >
            00:00 / 01:00
          </span>

          <button
            type="button"
            onClick={handleFullscreen}
            className="btn-secondary !py-2 !px-3.5 !text-xs !min-h-[44px]"
          >
            Fullscreen
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary !py-2 !px-3.5 !text-xs !min-h-[44px]"
            >
              Back
            </button>
          )}
        </div>

        {/* Clickable 7-Chapter Jump Rail */}
        <div className="hidden sm:flex items-center justify-between gap-1.5 pt-1 border-t border-white/[0.06]">
          {BEATS.map((beat, idx) => {
            const active = activeChapter === idx;
            return (
              <button
                key={beat.label}
                type="button"
                onClick={() => seek(beat.start + 0.02)}
                className={`flex-1 py-1.5 px-2 rounded-lg font-mono text-[11px] transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#E27D38]/20 border-[#E27D38]/50 text-[#F7EFE4] font-700'
                    : 'bg-transparent border-transparent text-[#A68B76] hover:text-[#F7EFE4] hover:bg-white/[0.04]'
                }`}
              >
                {`0${idx + 1} ${beat.label}`}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
