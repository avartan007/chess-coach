import { motion } from 'framer-motion';
import SetupCard from '../components/UI/SetupCard';
import useChessStore from '../store/useChessStore';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: [0.23, 1, 0.32, 1] },
});

const STATS = [
  { label: 'Depth', value: '14' },
  { label: 'Positions', value: 'All moves' },
  { label: 'Sync time', value: '< 30s' },
];

export default function HeroSection({ scrollProgress, onStart }) {
  const setCurrentView = useChessStore(s => s.setCurrentView);
  return (
    <section className="min-h-[100svh] w-full relative flex items-center justify-center pt-16 box-border">
      <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-10 lg:px-20 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center box-border">
        {/* Left Column: Text */}
        <div className="flex flex-col min-w-0">
          <motion.div {...fadeUp(0)}>
            <span className="font-mono text-xs font-medium text-[#E27D38] tracking-wide inline-block mb-4">
              Stockfish depth-14 analysis
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp(0.08)}
            className="font-outfit font-bold text-4xl sm:text-5xl lg:text-[58px] leading-[1.08] tracking-[-1.2px] lg:tracking-[-1.8px] text-[#F7EFE4] m-0 mb-5"
          >
            Find the blunders behind your losses.
          </motion.h1>

          <motion.p
            {...fadeUp(0.16)}
            className="font-jakarta text-base text-[#C9B39E] leading-[1.7] m-0 mb-8 max-w-[520px]"
          >
            Chess Coach pulls your recent Chess.com matches, scores every move
            with depth-14 Stockfish, and turns your own mistakes into focused
            drills.
          </motion.p>

          <motion.div
            {...fadeUp(0.24)}
            className="flex flex-wrap gap-6 sm:gap-10 mb-8 lg:mb-10"
          >
            {STATS.map(stat => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="font-mono text-xl sm:text-[22px] font-semibold text-[#F7EFE4] tabular-nums tracking-tight leading-none">
                  {stat.value}
                </span>
                <span className="font-mono text-xs font-medium text-[#A68B76]">
                  {stat.label}
                </span>
              </div>
            ))}
          </motion.div>

          <div className="flex items-center gap-4 mb-6">
            <button type="button" onClick={() => setCurrentView('film')} className="btn-secondary !py-2.5 !px-4 !text-xs">
              Watch 60s film
            </button>
          </div>
          <div className="hidden lg:block w-12 h-px bg-amber/25 mb-6" />

          <p className="hidden lg:block font-jakarta text-xs text-[#A68B76] m-0">
            Scroll down to see how positions are scored and drilled
          </p>
        </div>

        {/* Right Column: Setup Card */}
        <div className="flex justify-center items-center w-full min-w-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.23, 1, 0.32, 1] }}
            className="w-full max-w-[440px]"
          >
            <SetupCard onStart={onStart} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
