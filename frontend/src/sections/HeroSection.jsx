import { motion } from 'framer-motion';
import SetupCard from '../components/UI/SetupCard';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
});

const STATS = [
  { label: 'DEPTH', value: '14' },
  { label: 'POSITIONS', value: '∞' },
  { label: 'ANALYSIS', value: '< 30s' },
];

export default function HeroSection({ scrollProgress, onStart }) {
  return (
    <section className="min-h-screen w-full relative flex items-center justify-center pt-16 box-border">
      <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-10 lg:px-20 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center box-border">
        {/* ── Left Column: Text ── */}
        <div className="flex flex-col min-w-0">
          {/* Label */}
          <motion.div {...fadeUp(0)}>
            <span className="font-mono text-xs font-600 text-[#E27D38] tracking-[2.5px] uppercase inline-block mb-4 opacity-95">
              AI-POWERED CHESS ANALYSIS
            </span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            {...fadeUp(0.15)}
            className="font-outfit font-900 text-4xl sm:text-5xl lg:text-[62px] leading-[1.06] tracking-[-1.5px] lg:tracking-[-2px] m-0 mb-5"
          >
            <span className="heading-gradient">
              Master your chess blindspots.
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            {...fadeUp(0.3)}
            className="font-jakarta text-base text-[#C9B39E] leading-[1.75] m-0 mb-8 max-w-[520px]"
          >
            Chess Coach extracts your recent matches from Chess.com, analyzes
            every move with depth-14 Stockfish, and builds personalized training
            from your actual blunders.
          </motion.p>

          {/* Stats Row */}
          <motion.div
            {...fadeUp(0.45)}
            className="flex flex-wrap gap-6 sm:gap-8 mb-8 lg:mb-12"
          >
            {STATS.map(stat => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="font-mono text-xl sm:text-[22px] font-700 text-[#F7EFE4] tracking-tight leading-none">
                  {stat.value}
                </span>
                <span className="font-mono text-[10px] font-600 text-[#E27D38] tracking-[2px] uppercase">
                  {stat.label}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Separator */}
          <div className="hidden lg:block w-12 h-px bg-amber/25 mb-8" />

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            className="hidden lg:flex font-jakarta text-xs text-[#E27D38] tracking-wide items-center gap-1.5"
          >
            ↓ Scroll to watch the game unfold
          </motion.div>
        </div>

        {/* ── Right Column: Setup Card ── */}
        <div className="flex justify-center items-center w-full min-w-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[440px]"
          >
            <SetupCard onStart={onStart} />
          </motion.div>
        </div>
      </div>

      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none"
        style={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(600px, 90vw)',
          height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(226,125,56,0.05) 0%, transparent 70%)',
          zIndex: -1,
        }}
      />
    </section>
  );
}
