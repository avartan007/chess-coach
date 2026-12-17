import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { IconTarget, IconBarChart, IconDownload, IconCpu, IconGraduation, IconPawn } from '../components/UI/Icons';

const FEATURES = [
  {
    Icon: IconPawn,
    title: 'Blunder Corrector',
    desc: 'Replay the exact positions you lost and find the engine move before seeing the answer.',
  },
  {
    Icon: IconBarChart,
    title: 'Phase & Accuracy Stats',
    desc: 'Track centipawn loss across opening, middlegame, and endgame alongside your move quality breakdown.',
  },
  {
    Icon: IconTarget,
    title: 'Tactical Hotspots',
    desc: 'See which board squares show up most often in your missed tactics across every scanned game.',
  },
];

const PIPELINE = [
  {
    step: '01',
    title: 'Import Games',
    desc: 'Fetch recent public matches from the Chess.com API',
    Icon: IconDownload,
  },
  {
    step: '02',
    title: 'Stockfish Scan',
    desc: 'Depth-14 evaluation scores every ply and phase',
    Icon: IconCpu,
  },
  {
    step: '03',
    title: 'Practice Drills',
    desc: 'Turn real errors into interactive board puzzles',
    Icon: IconGraduation,
  },
];

function FeatureCard({ Icon, title, desc, delay }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay, ease: [0.23, 1, 0.32, 1] }}
      className="glass rounded-2xl p-6 sm:p-8 flex flex-col gap-4"
    >
      <div className="w-10 h-10 rounded-xl bg-amber/10 border border-amber/25 text-[#E27D38] flex items-center justify-center shrink-0">
        <Icon size={20} />
      </div>

      <h3 className="font-outfit font-semibold text-lg text-[#F7EFE4] m-0 tracking-tight">
        {title}
      </h3>
      <p className="font-jakarta text-sm text-[#C9B39E] leading-relaxed m-0">
        {desc}
      </p>
    </motion.div>
  );
}

function PipelineStep({ step, title, desc, Icon, delay, isLast }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });

  return (
    <div className="flex flex-col md:flex-row items-center flex-1 w-full">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.35, delay, ease: [0.23, 1, 0.32, 1] }}
        className="flex flex-col items-center gap-3 flex-1"
      >
        <div className="w-14 h-14 rounded-2xl bg-amber/10 border border-amber/25 text-[#E27D38] flex items-center justify-center relative">
          <Icon size={22} />
          <span className="absolute -top-2.5 -left-2.5 font-mono text-xs font-medium text-[#E27D38] bg-[#0A0805] border border-amber/35 rounded-md px-1.5 py-0.5 tabular-nums">
            {step}
          </span>
        </div>

        <div className="text-center">
          <div className="font-outfit font-semibold text-[15px] text-[#F7EFE4] mb-1">
            {title}
          </div>
          <div className="font-jakarta text-xs text-[#A68B76] leading-relaxed max-w-[200px] mx-auto">
            {desc}
          </div>
        </div>
      </motion.div>

      {!isLast && (
        <div
          aria-hidden="true"
          className="text-[#A68B76] text-lg shrink-0 my-3 md:my-0 md:mx-2 md:pb-8 rotate-90 md:rotate-0"
        >
          →
        </div>
      )}
    </div>
  );
}

export default function AnalysisSection() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-60px' });

  return (
    <section className="w-full relative py-16 sm:py-24 lg:py-28 box-border">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-20 box-border">
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="text-center mb-12 sm:mb-16"
        >
          <span className="font-mono text-xs font-medium text-[#E27D38] tracking-wide block mb-3">
            Feature overview
          </span>
          <h2 className="font-outfit font-bold text-3xl sm:text-4xl lg:text-[44px] tracking-tight text-[#F7EFE4] m-0 mb-4">
            Turn your losses into drills
          </h2>
          <p className="font-jakarta text-base text-[#C9B39E] leading-relaxed max-w-[560px] mx-auto">
            Every view connects directly to your actual games so you spend time
            on the mistakes you actually make.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14 lg:mb-16">
          {FEATURES.map((feat, i) => (
            <FeatureCard key={feat.title} {...feat} delay={i * 0.08} />
          ))}
        </div>

        <div className="glass rounded-[20px] p-6 sm:p-10">
          <div className="text-center mb-8 sm:mb-10">
            <span className="font-mono text-xs font-medium text-[#E27D38] tracking-wide">
              How it works
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start justify-center gap-4 md:gap-0">
            {PIPELINE.map((step, i) => (
              <PipelineStep
                key={step.step}
                {...step}
                delay={0.05 + i * 0.08}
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
