import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const TESTIMONIALS = [
  {
    quote:
      'Chess Coach found a recurring knight sacrifice pattern I was completely blind to. My rating jumped 80 points in two weeks.',
    author: 'Alex K.',
    rating: '1820 Rapid',
    avatar: 'AK',
  },
  {
    quote:
      "The blunder trainer is eerie — it feels like it knows exactly which positions I will misplay. Genuinely the best chess tool I've used.",
    author: 'Sarah M.',
    rating: '1540 Blitz',
    avatar: 'SM',
  },
];

const STAT_CARDS = [
  { value: '3.2×', label: 'Blunder Rate vs Average', color: '#E86A50' },
  { value: '−41cp', label: 'Avg Centipawn Loss on Blunders', color: '#F39682' },
  { value: 'High', label: 'Tactical Complexity Score', color: '#F0AB6C' },
];

function Avatar({ initials }) {
  return (
    <div
      aria-hidden="true"
      className="w-10 h-10 rounded-full bg-amber/15 border border-amber/30 flex items-center justify-center font-outfit font-700 text-xs text-[#E27D38] shrink-0"
    >
      {initials}
    </div>
  );
}

export default function BlunderSection({ scrollProgress }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-60px' });

  const badgeRef = useRef(null);
  const badgeInView = useInView(badgeRef, { once: true, margin: '-40px' });

  const redIntensity = Math.min(0.08, Math.max(0, (scrollProgress - 0.5) * 0.3));

  return (
    <section className="w-full relative py-16 sm:py-24 lg:py-28 box-border overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0 transition-colors"
        style={{ background: `rgba(80,0,0,${redIntensity})` }}
      />

      <div className="max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-20 box-border relative z-10">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 30 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 sm:mb-14"
        >
          <span className="font-mono text-xs font-600 text-[#E86A50] tracking-[2.5px] uppercase block mb-3">
            TACTICAL FAILURE ANALYSIS
          </span>
          <h2 className="font-outfit font-900 text-3xl sm:text-4xl lg:text-[52px] tracking-tight m-0 leading-[1.06]">
            <span
              style={{
                background: 'linear-gradient(135deg, #F39682 0%, #E86A50 65%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              When tactics collapse
            </span>
          </h2>
        </motion.div>

        {/* Top row: Badge + Stats */}
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 sm:gap-8 mb-10 sm:mb-12 items-start">
          <motion.div
            ref={badgeRef}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={badgeInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.5 }}
            className="bg-[#E86A50]/10 border border-[#E86A50]/35 rounded-2xl px-7 py-5 flex flex-col items-center gap-2.5 min-w-[170px]"
          >
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-xl bg-[#E86A50]/15 border border-[#E86A50]/40 flex items-center justify-center text-2xl"
            >
              ⚠
            </div>
            <div className="font-mono text-[11px] font-700 text-[#E86A50] tracking-[1.8px] uppercase text-center">
              MISTAKE<br />DETECTED
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STAT_CARDS.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55, delay: 0.12 + i * 0.08 }}
                className="glass rounded-xl p-5"
              >
                <div
                  className="font-outfit font-800 text-3xl tracking-tight leading-none mb-2"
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

        {/* Main content + Red alert box */}
        <div ref={ref} className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 mb-12 lg:mb-14">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h3 className="font-outfit font-700 text-2xl text-[#F7EFE4] m-0 mb-4 tracking-tight">
              The Blunder Trainer
            </h3>
            <p className="font-jakarta text-[15px] text-[#C9B39E] leading-relaxed m-0 mb-4">
              Instead of generic puzzles, Chess Coach reconstructs the exact
              positions where you blundered. You play the board again, this
              time armed with context and hindsight.
            </p>
            <p className="font-jakarta text-[15px] text-[#C9B39E] leading-relaxed m-0">
              The engine reveals the best continuation after you attempt each
              position, building pattern recognition for your specific
              weaknesses.
            </p>

            <ul className="mt-6 flex flex-col gap-2.5 list-none p-0 m-0">
              {[
                'Reconstructs your exact blunder positions',
                'Hints system for progressive reveals',
                'Engine best-move overlay after reveal',
                'Session progress persisted locally',
              ].map(item => (
                <li key={item} className="flex items-center gap-2.5 font-jakarta text-sm text-[#C9B39E]">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E86A50] shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col gap-4"
          >
            <div className="bg-[#E86A50]/10 border border-[#E86A50]/35 rounded-xl p-5 sm:p-6">
              <div className="font-mono text-xs text-[#E86A50] tracking-[2px] mb-2">
                ENGINE EVALUATION
              </div>
              <div className="font-mono text-lg sm:text-xl font-700 text-[#F39682] tracking-tight mb-2">
                Qxf7+ — Forced checkmate detected
              </div>
              <div className="font-mono text-xs text-[#E86A50]">
                #M3 · Depth 14 · Stockfish 16
              </div>
            </div>

            <div className="glass rounded-xl p-5">
              <div className="font-jakarta text-sm text-[#C9B39E] leading-relaxed">
                <span className="text-[#F0AB6C] font-600">Pro tip:</span> The
                most common blunder pattern we detect is missing a back-rank
                threat — occurring in 38% of analyzed games.
              </div>
            </div>
          </motion.div>
        </div>

        {/* Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.author}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: 0.2 + i * 0.12 }}
              className="glass rounded-2xl p-6 sm:p-7"
            >
              <div className="mb-3 text-[#E27D38] text-sm" aria-label="5 out of 5 stars">
                ★★★★★
              </div>
              <p className="font-jakarta text-sm text-[#C9B39E] leading-relaxed m-0 mb-5 italic">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <Avatar initials={t.avatar} />
                <div>
                  <div className="font-outfit font-700 text-sm text-[#F7EFE4]">{t.author}</div>
                  <div className="font-mono text-xs text-[#E27D38] mt-0.5">{t.rating}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
