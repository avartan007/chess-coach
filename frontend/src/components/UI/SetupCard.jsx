import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useChessStore from '../../store/useChessStore';
import { clearSessionStorage } from '../../api/api';
import { IconPawn, IconAlert } from './Icons';

const Spinner = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    style={{ animation: 'spin 0.8s linear infinite', display: 'inline-block', marginRight: 8, verticalAlign: 'middle' }}
  >
    <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.25)" strokeWidth="2.5" />
    <path d="M12 3 A9 9 0 0 1 21 12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const SOURCES = [
  { id: 'chesscom', label: 'Chess.com' },
  { id: 'lichess', label: 'Lichess' },
  { id: 'pgn', label: 'Paste PGN' },
];

export default function SetupCard({ onStart }) {
  const analysisError = useChessStore(s => s.analysisError);
  const lastUsername = useChessStore(s => s.lastUsername);
  const setAnalysisError = useChessStore(s => s.setAnalysisError);

  const [source, setSource] = useState('chesscom');
  const [username, setUsername] = useState(lastUsername || '');
  const [pgnText, setPgnText] = useState('');
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [cachedUsername, setCachedUsername] = useState(null);

  useEffect(() => {
    if (lastUsername && !username) {
      setUsername(lastUsername);
    }
  }, [lastUsername]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('chess_coach_cached_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.username) {
          setCachedUsername(parsed.username);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const displayedError = localError || analysisError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (source === 'pgn') {
      if (!pgnText.trim()) {
        setLocalError('Please paste at least one PGN game to analyze.');
        return;
      }
    } else if (!username.trim()) {
      setLocalError(`Please enter a ${source === 'lichess' ? 'Lichess' : 'Chess.com'} username.`);
      return;
    }

    setLocalError('');
    setAnalysisError('');
    setLoading(true);
    try {
      await onStart({
        source,
        username: username.trim(),
        pgn: pgnText.trim(),
        count: Number(count),
      });
    } catch (err) {
      setLocalError(err?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResume = async () => {
    setLocalError('');
    setAnalysisError('');
    setLoading(true);
    try {
      await onStart({ fromCache: true });
    } catch (err) {
      setLocalError(err?.message || 'Could not resume session.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLocalError('');
    setAnalysisError('');
    setLoading(true);
    try {
      await onStart({ fromDemo: true });
    } catch (err) {
      setLocalError(err?.message || 'Could not load sample session.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearSaved = () => {
    clearSessionStorage();
    setCachedUsername(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="glass rounded-[20px] p-6 sm:p-10 max-w-[440px] w-full box-border"
    >
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-amber/15 border border-amber/30 text-[#E27D38] flex items-center justify-center shrink-0">
            <IconPawn size={18} />
          </div>
          <h2 className="font-outfit font-700 text-xl sm:text-[22px] text-[#F7EFE4] m-0 tracking-tight">
            Analyze Your Games
          </h2>
        </div>
        <p className="font-jakarta text-sm text-[#C9B39E] m-0 leading-relaxed">
          Import from Chess.com, Lichess, or paste any PGN
        </p>
      </div>

      {/* Source Tabs */}
      <div
        role="tablist"
        aria-label="Game import source"
        className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#18100C]/85 border border-amber/20 mb-5"
      >
        {SOURCES.map(tab => {
          const active = source === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSource(tab.id);
                setLocalError('');
                setAnalysisError('');
              }}
              className={`min-h-[40px] rounded-lg text-xs font-mono font-700 transition-colors cursor-pointer border-0 ${
                active
                  ? 'bg-[#E27D38] text-[#0A0805] shadow-sm'
                  : 'bg-transparent text-[#C9B39E] hover:text-[#F7EFE4]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {source !== 'pgn' ? (
          <>
            <div>
              <label
                htmlFor="chess-username-input"
                className="block font-jakarta text-xs font-600 text-[#C9B39E] mb-2 tracking-wider uppercase"
              >
                {source === 'lichess' ? 'Lichess Username' : 'Chess.com Username'}
              </label>
              <input
                id="chess-username-input"
                type="text"
                placeholder={source === 'lichess' ? 'e.g. DrNykterstein' : 'e.g. MagnusCarlsen'}
                value={username}
                onChange={e => {
                  setUsername(e.target.value);
                  if (localError) setLocalError('');
                  if (analysisError) setAnalysisError('');
                }}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={Boolean(displayedError)}
                aria-describedby={displayedError ? 'setup-error-banner' : undefined}
                className="w-full bg-[#18100C]/85 border border-amber/25 focus:border-amber/70 rounded-xl px-4 py-3.5 min-h-[48px] text-base sm:text-sm text-[#F7EFE4] placeholder-[#A68B76] font-jakarta transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="chess-game-count-select"
                className="block font-jakarta text-xs font-600 text-[#C9B39E] mb-2 tracking-wider uppercase"
              >
                Games to Analyze
              </label>
              <select
                id="chess-game-count-select"
                value={count}
                onChange={e => setCount(e.target.value)}
                className="w-full bg-[#18100C]/85 border border-amber/25 focus:border-amber/70 rounded-xl px-4 py-3.5 min-h-[48px] text-base sm:text-sm text-[#F7EFE4] font-jakarta cursor-pointer transition-colors"
              >
                <option value={1}>1 game</option>
                <option value={5}>5 games</option>
                <option value={10}>10 games</option>
                <option value={20}>20 games</option>
              </select>
            </div>
          </>
        ) : (
          <>
            <div>
              <label
                htmlFor="chess-pgn-textarea"
                className="block font-jakarta text-xs font-600 text-[#C9B39E] mb-2 tracking-wider uppercase"
              >
                Paste PGN (1 or more games)
              </label>
              <textarea
                id="chess-pgn-textarea"
                rows={4}
                placeholder={'[White "You"]\n[Black "Opponent"]\n1. e4 e5 2. Nf3 Nc6 3. Bb5 ...'}
                value={pgnText}
                onChange={e => {
                  setPgnText(e.target.value);
                  if (localError) setLocalError('');
                  if (analysisError) setAnalysisError('');
                }}
                spellCheck={false}
                className="w-full bg-[#18100C]/85 border border-amber/25 focus:border-amber/70 rounded-xl px-3.5 py-3 text-xs font-mono text-[#F7EFE4] placeholder-[#A68B76] transition-colors resize-y"
              />
            </div>
            <div>
              <label
                htmlFor="chess-pgn-player"
                className="block font-jakarta text-xs font-600 text-[#C9B39E] mb-2 tracking-wider uppercase"
              >
                Your Name in PGN <span className="text-[#A68B76] normal-case">(optional, defaults to White)</span>
              </label>
              <input
                id="chess-pgn-player"
                type="text"
                placeholder="Leave blank to analyze White"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-[#18100C]/85 border border-amber/25 focus:border-amber/70 rounded-xl px-4 py-3 min-h-[46px] text-base sm:text-sm text-[#F7EFE4] placeholder-[#A68B76] font-jakarta transition-colors"
              />
            </div>
          </>
        )}

        {/* Persistent Error Banner */}
        {displayedError && (
          <motion.div
            id="setup-error-banner"
            role="alert"
            aria-live="assertive"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#E86A50]/12 border border-[#E86A50]/40 rounded-xl px-3.5 py-3 text-[#F39682] text-sm font-jakarta leading-relaxed flex items-start gap-2"
          >
            <IconAlert size={16} className="shrink-0 mt-0.5 text-[#E86A50]" />
            <span>{displayedError}</span>
          </motion.div>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="btn-primary w-full mt-1"
          disabled={loading}
          style={{
            opacity: loading ? 0.8 : 1,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? (
            <>
              <Spinner />
              Syncing Engine...
            </>
          ) : (
            'Start Engine Sync →'
          )}
        </button>

        {/* Try Sample Analysis (instant first-contact demo) */}
        <button
          type="button"
          className="btn-secondary w-full text-sm"
          onClick={handleDemo}
          disabled={loading}
        >
          Try Sample Analysis (No Account Needed)
        </button>

        {/* Resume Session */}
        {cachedUsername && (
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-secondary flex-1 text-xs"
              onClick={handleResume}
              disabled={loading}
            >
              Resume Session ({cachedUsername})
            </button>
            <button
              type="button"
              onClick={handleClearSaved}
              aria-label={`Clear saved session for ${cachedUsername}`}
              className="px-3.5 min-h-[44px] rounded-xl text-xs font-600 text-[#E86A50] bg-[#E86A50]/10 border border-[#E86A50]/30 hover:bg-[#E86A50]/20 cursor-pointer transition-colors"
            >
              Clear
            </button>
          </div>
        )}
      </form>

      {/* Info note */}
      <p className="mt-5 text-xs text-[#A68B76] font-jakarta text-center leading-relaxed">
        Stockfish 16 depth-14 · Live progress streaming · No sign-up required
      </p>
    </motion.div>
  );
}
