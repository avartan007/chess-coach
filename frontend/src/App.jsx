import React, { useEffect, useRef, Suspense, lazy } from 'react';
import useChessStore from './store/useChessStore';
import { useScrollProgress } from './hooks/useScrollProgress';
import {
  fetchProfile,
  analyzeGamesStream,
  saveSession,
  loadSession,
  transformApiData,
  DEMO_SESSION_DATA,
} from './api/api';
import NavBar from './components/UI/NavBar';

// Lazy-load heavy components
const ChessWorld = lazy(() => import('./components/ChessWorld/ChessWorld'));
const HeroSection = lazy(() => import('./sections/HeroSection'));
const AnalysisSection = lazy(() => import('./sections/AnalysisSection'));
const BlunderSection = lazy(() => import('./sections/BlunderSection'));
const CheckmateSection = lazy(() => import('./sections/CheckmateSection'));
const AnalysisView = lazy(() => import('./views/AnalysisView'));
const PatternsView = lazy(() => import('./views/PatternsView'));
const TrainerView = lazy(() => import('./views/TrainerView'));
const CoachView = lazy(() => import('./views/CoachView'));
const FilmPlayer = lazy(() => import('./film/Film'));

function LandingPage({ scrollProgress, onStart }) {
  return (
    <div className="relative z-10">
      <HeroSection scrollProgress={scrollProgress} onStart={onStart} />
      <AnalysisSection scrollProgress={scrollProgress} />
      <BlunderSection scrollProgress={scrollProgress} />
      <CheckmateSection />
    </div>
  );
}

function LoadingScreen({ username, profile, progress, onCancel }) {
  const total = progress?.total || 0;
  const current = progress?.current || 0;
  const pct = total > 0 ? Math.min(98, Math.round((current / total) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-chess-bg px-4"
      role="status"
      aria-live="polite"
    >
      <div className="glass rounded-2xl p-8 sm:p-12 text-center max-w-md w-full">
        {profile?.avatar ? (
          <img
            src={profile.avatar}
            alt={`${username} avatar`}
            className="w-20 h-20 rounded-full mx-auto mb-5 border-2 border-amber/60 shadow-lg object-cover"
          />
        ) : (
          <div className="text-6xl sm:text-7xl mb-5 animate-float filter drop-shadow-lg" style={{ color: '#E27D38' }} aria-hidden="true">
            ♚
          </div>
        )}

        <h2 className="font-outfit text-2xl font-700 mb-2">
          Analyzing{' '}
          <span className="text-amber">{profile?.username || username}</span>
        </h2>

        <p className="text-[#C9B39E] text-sm mb-3">
          {progress?.message || 'Fetching recent games and initializing Stockfish depth-14…'}
        </p>

        {total > 0 ? (
          <div className="mt-4 mb-2">
            <div className="h-2 bg-white/[0.08] rounded-full overflow-hidden">
              <div
                className="h-full bg-amber rounded-full transition-all duration-300"
                style={{ width: `${Math.max(8, pct)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-[#A68B76] mt-2">
              <span>Game {current} / {total}</span>
              <span>{pct}%</span>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex gap-1.5 justify-center" aria-hidden="true">
            {[0, 1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-amber"
                style={{ animation: `pulse-glow 1.2s ease-in-out ${i * 0.18}s infinite` }}
              />
            ))}
          </div>
        )}

        <p className="text-[#A68B76] text-xs leading-relaxed mt-4">
          Cached position-reuse evaluation cuts Stockfish CPU time in half while keeping full depth-14 accuracy.
        </p>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-5 px-4 py-2 min-h-[40px] rounded-xl text-xs font-mono text-[#C9B39E] bg-white/[0.05] border border-white/[0.12] hover:text-[#F7EFE4] hover:border-amber/40 transition-colors cursor-pointer"
          >
            Cancel Analysis
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const {
    currentView,
    lastUsername,
    playerProfile,
    loadingProgress,
    setCurrentView,
    setAnalysisData,
    setAnalysisError,
    setLastUsername,
    setPlayerProfile,
    setLoadingProgress,
  } = useChessStore();

  const { scrollProgress } = useScrollProgress();
  const abortControllerRef = useRef(null);

  const handleCancelAnalysis = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoadingProgress(null);
    setAnalysisError('');
    setCurrentView('landing');
  };

  // Handle keyboard navigation in analysis view
  useEffect(() => {
    const handler = (e) => {
      if (currentView !== 'analysis') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const { navMove } = useChessStore.getState();
      if (e.key === 'ArrowLeft')  navMove(-1);
      if (e.key === 'ArrowRight') navMove(1);
      if (e.key === 'ArrowUp')    navMove(-999);
      if (e.key === 'ArrowDown')  navMove(999);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [currentView]);

  const handleStart = async ({ username = '', count = 10, source = 'chesscom', pgn = '', fromCache, fromDemo }) => {
    setAnalysisError('');

    if (fromDemo) {
      const transformed = transformApiData(DEMO_SESSION_DATA, DEMO_SESSION_DATA.username);
      setAnalysisData({
        ...transformed,
        apiData: DEMO_SESSION_DATA,
        username: DEMO_SESSION_DATA.username,
        playerProfile: null,
      });
      setCurrentView('analysis');
      return;
    }

    if (fromCache) {
      const cached = loadSession();
      if (cached?.username && cached?.apiData) {
        const transformed = transformApiData(cached.apiData, cached.username);
        setAnalysisData({
          ...transformed,
          apiData: cached.apiData,
          username: cached.username,
          playerProfile: cached.profile || null,
        });
        setCurrentView('analysis');
        return;
      }
      setAnalysisError('Saved session could not be restored. Please analyze your account again.');
      return;
    }

    const displayLabel = source === 'pgn' ? (username || 'PGN Game') : username;
    setLastUsername(username);
    setPlayerProfile(null);
    setLoadingProgress({
      stage: 'profile',
      current: 0,
      total: 0,
      message: source === 'pgn' ? 'Parsing pasted PGN…' : `Verifying ${username} on ${source === 'lichess' ? 'Lichess' : 'Chess.com'}…`,
    });
    setCurrentView('loading');

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      let profile = null;
      if (source === 'chesscom' || source === 'lichess') {
        profile = await fetchProfile(username, source, controller.signal);
        setPlayerProfile(profile);
        setLoadingProgress({
          stage: 'fetching',
          current: 0,
          total: 0,
          message: `Found ${profile.username}! Fetching recent games…`,
        });
      }

      const data = await analyzeGamesStream({
        username,
        gameCount: count,
        source,
        pgn,
        signal: controller.signal,
        onProgress: (prog) => setLoadingProgress(prog),
      });

      abortControllerRef.current = null;
      const resolvedUser = data.username || displayLabel;
      saveSession(resolvedUser, data, profile);
      const transformed = transformApiData(data, resolvedUser);
      setAnalysisData({
        ...transformed,
        apiData: data,
        username: resolvedUser,
        playerProfile: profile,
      });
      setCurrentView('analysis');
    } catch (err) {
      abortControllerRef.current = null;
      if (err?.name === 'AbortError') {
        setLoadingProgress(null);
        setCurrentView('landing');
        return;
      }
      const msg = err?.message || 'An error occurred while analyzing games. Please try again.';
      setLoadingProgress(null);
      setAnalysisError(msg);
      setCurrentView('landing');
      throw err;
    }
  };

  const isLanding = currentView === 'landing';
  const isLoading = currentView === 'loading';
  const isFilm = currentView === 'film';

  return (
    <div className="min-h-[100svh] bg-chess-bg text-[#F7EFE4]">
      {/* 3D Canvas — Fixed background, only rendered on landing */}
      {isLanding && !isFilm && (
        <Suspense fallback={null}>
          <ChessWorld scrollProgress={scrollProgress} />
        </Suspense>
      )}

      {/* Loading screen (overlay) */}
      {isLoading && (
        <LoadingScreen
          username={lastUsername || 'PGN Game'}
          profile={playerProfile}
          progress={loadingProgress}
          onCancel={handleCancelAnalysis}
        />
      )}

      {/* Navigation — always visible except during loading */}
      {!isLoading && !isFilm && <NavBar />}

      {/* Main content — scrollable on mobile/tablet, fixed viewport on desktop */}
      <main className={isLanding || isFilm ? '' : 'pt-16 min-h-[100svh] lg:h-[100dvh] lg:overflow-hidden'}>
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-screen">
              <div className="text-[#A68B76] font-mono text-sm">Loading…</div>
            </div>
          }
        >
          {isLanding && (
            <LandingPage scrollProgress={scrollProgress} onStart={handleStart} />
          )}
          {currentView === 'analysis' && <AnalysisView />}
          {currentView === 'patterns' && <PatternsView />}
          {currentView === 'coach' && <CoachView />}
          {currentView === 'trainer' && <TrainerView />}
          {isFilm && <FilmPlayer onClose={() => setCurrentView('landing')} />}
        </Suspense>
      </main>
    </div>
  );
}
