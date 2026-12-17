import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { IconAlert } from '../components/UI/Icons';

const SAMPLE_STATS = [
  { value: '14', label: 'Stockfish search depth', color: '#F7EFE4' },
  { value: '−41cp', label: 'Example centipawn drop', color: '#F39682' },
  { value: 'Local', label: 'Browser-only session cache', color: '#F0AB6C' },
];

export default function BlunderSection({ scrollProgress }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-40px' });

  const redIntensity = Math.min(0.06, Math.max(0, (scrollProgress - 0.5) * 0.25));

  return (
    <section className="w-full relative py-16 sm:py-24 lg:py-28 box-border overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0 transition-colors"
        style={{ background: `rgba(80,0,0,${redIntensity})` }}
      />

      <div className="max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-20 box-border relative z-10">
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="mb-10 sm:mb-14"
        >
          <span className="font-mono text-xs font-medium text-[#E86A50] tracking-wide block mb-3">
            Tactical review
          </span>
          <h2 className="font-outfit font-bold text-3xl sm:text-4xl lg:text-[48px] tracking-tight text-[#F39682] m-0 leading-[1.08]">
            When tactics collapse
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 sm:gap-8 mb-10 sm:mb-12 items-start">
          <div className="bg-[#E86A50]/10 border border-[#E86A50]/35 rounded-2xl px-7 py-5 flex flex-col items-center gap-2.5 min-w-[170px]">
            <div className="w-12 h-12 rounded-xl bg-[#E86A50]/15 border border-[#E86A50]/40 text-[#E86A50] flex items-center justify-center">
              <IconAlert size={22} />
            </div>
            <div className="font-mono text-xs font-medium text-[#E86A50] text-center">
              Mistake detected
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" data-sample="true">
            {SAMPLE_STATS.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 16 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.35, delay: 0.08 + i * 0.06 }}
                className="glass rounded-xl p-5"
              >
                <div
                  className="font-outfit font-bold text-3xl tabular-nums tracking-tight leading-none mb-2"
                  style={{ color: card.color }}
                >
                  {card.value}
                </div>
                <div className="font-jakarta text-xs text-[#A68B76] leading-snug">
                  {card.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div ref={ref} className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.08 }}
          >
            <h3 className="font-outfit font-semibold text-2xl text-[#F7EFE4] m-0 mb-4 tracking-tight">
              The Blunder Trainer
            </h3>
            <p className="font-jakarta text-[15px] text-[#C9B39E] leading-relaxed m-0 mb-4">
              Instead of generic puzzles, Chess Coach reconstructs the exact
              positions where you blundered. You play the board again, this
              time with clear engine feedback.
            </p>
            <p className="font-jakarta text-[15px] text-[#C9B39E] leading-relaxed m-0">
              Peeking at the best move never awards false solved credit, so your
              progress score reflects real calculation.
            </p>

            <ul className="mt-6 flex flex-col gap-2.5 list-none p-0 m-0">
              {[
                'Reconstructs your exact blunder positions',
                'Human-readable SAN moves and coordinate hints',
                'Separate solved vs revealed stage tracking',
                'Session progress persisted locally in your browser',
              ].map(item => (
                <li key={item} className="flex items-center gap-2.5 font-jakarta text-sm text-[#C9B39E]">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E86A50] shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="flex flex-col gap-4"
            data-sample="true"
          >
            <div className="bg-[#E86A50]/10 border border-[#E86A50]/35 rounded-xl p-5 sm:p-6">
              <div className="font-mono text-xs text-[#E86A50] mb-2">
                Sample engine evaluation
              </div>
              <div className="font-mono text-lg sm:text-xl font-semibold text-[#F39682] tracking-tight mb-2">
                Qxf7+ — Forced mate detected
              </div>
              <div className="font-mono text-xs text-[#E86A50] tabular-nums">
                #M3 · Depth 14 · Stockfish 16
              </div>
            </div>

            <div className="glass rounded-xl p-5">
              <div className="font-jakarta text-sm text-[#C9B39E] leading-relaxed">
                <span className="text-[#F0AB6C] font-medium">Training tip:</span>{' '}
                Pause for three seconds before recaptures and forcing checks. Most
                tactical swings happen when a move is rushed.
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
