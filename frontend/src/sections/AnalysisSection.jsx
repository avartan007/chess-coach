import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const FEATURES = [
  {
    icon: '♟',
    title: 'Blunder Corrector',
    desc: "Play through your actual game positions and find the engine's recommended correction.",
  },
  {
    icon: '📊',
    title: 'Deep Analytics',
    desc: 'Track centipawn loss, opening deviation depth, king safety, and piece vulnerability indices.',
  },
  {
    icon: '🎯',
    title: 'Tactical Hotspots',
    desc: 'Discover the exact board squares where you commit the most errors across all your games.',
  },
];

const PIPELINE = [
  {
    step: '01',
    title: 'Import & Fetch',
    desc: 'Retrieve your games from Chess.com API',
    icon: '⬇',
  },
  {
    step: '02',
    title: 'Engine Analysis',
    desc: 'Stockfish depth-14 scans every position',
    icon: '⚙',
  },
  {
    step: '03',
    title: 'Diagnostic Training',
    desc: 'Personalized puzzle generation from real blunders',
    icon: '🎓',
  },
];

function FeatureCard({ icon, title, desc, delay }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className="glass rounded-2xl p-6 sm:p-8 flex flex-col gap-4"
      whileHover={{ y: -6, transition: { duration: 0.3, ease: 'easeOut' } }}
    >
      <div
        aria-hidden="true"
        className="w-11 h-11 rounded-xl bg-amber/10 border border-amber/30 flex items-center justify-center text-xl shrink-0"
      >
        {icon}
      </div>

      <h3 className="font-outfit font-700 text-lg text-[#F7EFE4] m-0 tracking-tight">
        {title}
      </h3>
      <p className="font-jakarta text-sm text-[#C9B39E] leading-relaxed m-0">
        {desc}
      </p>
    </motion.div>
  );
}

function PipelineStep({ step, title, desc, icon, delay, isLast }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <div className="flex flex-col md:flex-row items-center flex-1 w-full">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-3 flex-1"
      >
        <div className="w-14 h-14 rounded-2xl bg-amber/10 border border-amber/25 flex items-center justify-center text-2xl relative">
          <span aria-hidden="true">{icon}</span>
          <span className="absolute -top-2.5 -left-2.5 font-mono text-[10px] font-700 text-[#E27D38] bg-[#0A0805]/95 border border-amber/35 rounded-md px-1.5 py-0.5 tracking-wider">
            {step}
          </span>
        </div>

        <div className="text-center">
          <div className="font-outfit font-700 text-[15px] text-[#F7EFE4] mb-1">
            {title}
          </div>
          <div className="font-jakarta text-xs text-[#A68B76] leading-relaxed max-w-[180px] mx-auto">
            {desc}
          </div>
        </div>
      </motion.div>

      {!isLast && (
        <div
          aria-hidden="true"
          className="text-[#E27D38] text-xl opacity-50 shrink-0 my-3 md:my-0 md:mx-2 md:pb-8 rotate-90 md:rotate-0"
        >
          →
        </div>
      )}
    </div>
  );
}

export default function AnalysisSection() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-80px' });

  return (
    <section className="w-full relative py-16 sm:py-24 lg:py-28 box-border">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-20 box-border">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 30 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-12 sm:mb-16"
        >
          <span className="font-mono text-xs font-600 text-[#E27D38] tracking-[2.5px] uppercase block mb-4">
            FEATURE SET
          </span>
          <h2 className="font-outfit font-800 text-3xl sm:text-4xl lg:text-[44px] tracking-tight m-0 mb-4">
            <span className="heading-gradient">
              Engineered to improve your rating
            </span>
          </h2>
          <p className="font-jakarta text-base text-[#C9B39E] leading-relaxed max-w-[560px] mx-auto">
            Every feature is built around a single goal: turning your actual game
            history into targeted, high-impact training.
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14 lg:mb-16">
          {FEATURES.map((feat, i) => (
            <FeatureCard key={feat.title} {...feat} delay={i * 0.12} />
          ))}
        </div>

        {/* Pipeline Section */}
        <div className="glass rounded-[20px] p-6 sm:p-10">
          <div className="text-center mb-8 sm:mb-10">
            <span className="font-mono text-xs font-600 text-[#E27D38] tracking-[2.5px] uppercase">
              ANALYSIS PIPELINE
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start justify-center gap-4 md:gap-0">
            {PIPELINE.map((step, i) => (
              <PipelineStep
                key={step.step}
                {...step}
                delay={0.1 + i * 0.12}
                isLast={i === PIPELINE.length - 1}
              />
            ))}
          </div>
        </div>

        <div className="mt-16 h-px bg-gradient-to-r from-transparent via-amber/20 to-transparent" />
      </div>
    </section>
  );
}
