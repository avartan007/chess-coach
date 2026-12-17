import { useRef, useState, useEffect } from 'react';
import { IconClose } from '../components/UI/Icons';
import { motion, useInView, AnimatePresence } from 'framer-motion';

// ─── FAQ Accordion ────────────────────────────────────────────────────────────

const FAQ_ITEMS = [
  {
    q: 'How deep is the Stockfish scan?',
    a: "Every position is evaluated at depth-14 using Stockfish 16, the world's strongest open-source chess engine. This ensures engine accuracy far beyond human intuition, catching subtle tactical oversights and long-range strategic mistakes.",
  },
  {
    q: 'What is a tactical hotspot?',
    a: 'Our algorithm maps all your blunder coordinates to specific board squares, then aggregates them across every game in your session. The resulting analysis reveals which squares you consistently mishandle — giving you a prioritized list of areas to study.',
  },
  {
    q: 'How does session caching work?',
    a: "Your analysis is stored in your browser's local storage after each session. This means you can close the tab, return later, and resume exactly where you left off — no account or server required. Click 'Clear Cache' in the top bar anytime to erase local data.",
  },
];

function FAQItem({ q, a, index }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  const panelId = `faq-panel-${index}`;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="glass rounded-xl overflow-hidden"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(o => !o)}
        className="w-full px-5 sm:px-6 py-4 min-h-[56px] flex justify-between items-center gap-4 text-left bg-transparent border-0 cursor-pointer"
      >
        <span className="font-outfit font-600 text-[15.5px] text-[#F7EFE4] tracking-tight">
          {q}
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.22 }}
          className="w-7 h-7 rounded-full flex items-center justify-center text-base font-light shrink-0 leading-none"
          style={{
            background: open ? 'rgba(226,125,56,0.18)' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${open ? 'rgba(226,125,56,0.4)' : 'rgba(255,255,255,0.12)'}`,
            color: open ? '#E27D38' : '#C9B39E',
          }}
        >
          +
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 sm:px-6 pb-5 pt-4 border-t border-amber/10">
              <p className="font-jakarta text-sm text-[#C9B39E] leading-relaxed m-0">
                {a}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Chess King SVG ───────────────────────────────────────────────────────────

const LogoKing = () => (
  <svg width="20" height="20" viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <rect x="18" y="4" width="8" height="4" rx="1" fill="#E27D38" />
    <rect x="20" y="2" width="4" height="8" rx="1" fill="#E27D38" />
    <rect x="14" y="12" width="16" height="4" rx="1" fill="#F0AB6C" />
    <path d="M12 16 L10 34 L34 34 L32 16 Z" fill="#E27D38" />
    <rect x="9" y="34" width="26" height="5" rx="2" fill="#F0AB6C" />
  </svg>
);

function FooterBrand() {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <LogoKing />
        <span className="heading-gradient font-outfit font-800 text-base">
          Chess Coach
        </span>
      </div>
      <p className="font-jakarta text-sm text-[#A68B76] leading-relaxed m-0 max-w-[280px]">
        AI-powered chess analysis powered by Stockfish 16 and React Three Fiber.
        Identify your blindspots and train with purpose.
      </p>
    </div>
  );
}

// ─── Privacy / Terms Modal (Accessible Dialog) ────────────────────────────────

function GlassModal({ isOpen, onClose, title, content }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] bg-[#060403]/80 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            className="glass rounded-2xl p-6 sm:p-8 max-w-xl w-full max-h-[82vh] overflow-y-auto bg-[#140E0B]/95 border border-amber/25 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5 gap-4">
              <h3 id="legal-modal-title" className="font-outfit text-xl font-800 text-[#F7EFE4] m-0">
                {title}
              </h3>
              <button
                type="button"
                aria-label={`Close ${title}`}
                onClick={onClose}
                className="w-11 h-11 rounded-full bg-amber/10 border border-amber/30 text-[#C9B39E] hover:text-[#F7EFE4] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <IconClose size={18} />
              </button>
            </div>

            <div className="font-jakarta text-sm leading-relaxed text-[#C9B39E] whitespace-pre-line">
              {content}
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="btn-primary !px-6 !py-2.5"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LegalLinks({ onOpenModal }) {
  const PRIVACY_TEXT = `1. DATA ACQUISITION & INTEGRATION
Chess Coach OS acts purely as a secure local analytics lab. We query public match logs directly from the public Chess.com API. We do not gather, store, or transmit your private credentials, passwords, or personal data.

2. LOCAL STORAGE SANDBOX
To ensure a stable session resume feature without forcing you to build database accounts, all Stockfish evaluations, game transcripts, playstyle profile archetypes, and training progress are stored exclusively within your browser's sandboxed local storage context (localStorage). This data remains 100% private to your browser.

3. GDPR & COMPLIANCE
You maintain absolute control over your records. Clicking "Clear Cache" in the navigation bar (or "Clear" next to Resume Session) deletes all stored PGN analysis from your device immediately. We do not share, sell, or communicate user profiles to any third-party marketing services.`;

  const TERMS_TEXT = `1. USE OF THE PLATFORM
Chess Coach OS is offered free of charge purely for personal strategic rating improvements and competitive chess training. Commercial reproduction, scraping, or redistribution of this software or its backend is strictly prohibited.

2. ENGINE EVALUATION METRICS
All position evaluations, missed brilliancies, and blunder detections are computed locally on the fly using a high-fidelity depth-14 Stockfish 16 engine scan. Ratings, centipawn losses, and playstyle metrics are intended for personal training insight and do not constitute official tournament scores.

3. INDEMNIFICATION
This software is provided "as is" with no warranty or operational guarantees. The developers are not affiliated with, sponsored by, or linked to Chess.com or the Stockfish development team.`;

  const DISCLAIMER_TEXT = `1. AI LIMITATIONS
All coaching remarks, dynamic bento analyses, and "What Lost You The Game" diagnoses are generated using a local behavioral pattern engine based on Stockfish centipawn differentials. These assessments are coaching approximations and do not guarantee official rating rises or error-free tactical evaluations.

2. CLOCK COMMENTS & TIME PRESSURE
Tilt warnings and rushing blunder flags are mapped using %clk comments contained in raw PGN files. Clock precision is bounded by the parameters stored during game playbacks on public hosts.`;

  return (
    <div>
      <div className="font-outfit font-700 text-sm text-[#F7EFE4] mb-3 tracking-wide">
        Legal
      </div>
      <div className="flex flex-col gap-1">
        {[
          { label: 'Privacy Policy', title: 'Privacy Policy', content: PRIVACY_TEXT },
          { label: 'Terms of Use', title: 'Terms of Use', content: TERMS_TEXT },
          { label: 'Coaching Disclaimer', title: 'Engine & AI Disclaimer', content: DISCLAIMER_TEXT },
        ].map(item => (
          <button
            key={item.label}
            type="button"
            onClick={() => onOpenModal(item.title, item.content)}
            className="bg-transparent border-0 cursor-pointer font-jakarta text-sm text-[#A68B76] hover:text-[#F7EFE4] text-left py-2.5 min-h-[44px] flex items-center transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function FooterCredits() {
  return (
    <div>
      <div className="font-outfit font-700 text-sm text-[#F7EFE4] mb-3 tracking-wide">
        Built With
      </div>
      <div className="flex flex-col gap-2">
        {['Stockfish 16', 'React Three Fiber', 'Framer Motion', 'Chess.com API'].map(credit => (
          <span key={credit} className="font-jakarta text-sm text-[#A68B76]">
            {credit}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────────

export default function CheckmateSection() {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true, margin: '-80px' });

  const faqRef = useRef(null);
  const faqInView = useInView(faqRef, { once: true, margin: '-60px' });

  const [modal, setModal] = useState({ isOpen: false, title: '', content: '' });

  return (
    <section className="min-h-[100svh] w-full relative flex flex-col box-border overflow-hidden">
      {/* Hero Text Block */}
      <div
        ref={heroRef}
        className="flex-1 flex flex-col items-center justify-center px-5 sm:px-10 lg:px-20 pt-20 pb-16 relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={heroInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2
            className="font-outfit font-900 tracking-[-2px] sm:tracking-[-4px] text-white m-0 text-center leading-[0.95]"
            style={{
              fontSize: 'clamp(44px, 10vw, 112px)',
              textShadow: '0 0 40px rgba(226,125,56,0.20), 0 0 80px rgba(226,125,56,0.10)',
            }}
          >
            CHECKMATE.
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={heroInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5"
        >
          <span className="font-mono text-base sm:text-xl font-600 text-[#E86A50] tracking-wider block text-center">
            +M3 — Forced mate detected.
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={heroInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="font-jakarta text-base sm:text-lg text-[#C9B39E] text-center max-w-[440px] leading-relaxed mt-6 mx-auto"
        >
          Understand your mistakes before they happen.
        </motion.p>

        <div className="w-20 h-px bg-amber/35 mt-12 mx-auto" />
      </div>

      {/* FAQ Section */}
      <div
        ref={faqRef}
        className="max-w-[760px] w-full mx-auto px-5 sm:px-10 pb-16 sm:pb-20 box-border relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={faqInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
          className="text-center mb-8"
        >
          <span className="font-mono text-xs font-medium text-[#E27D38] tracking-wide">
            FREQUENTLY ASKED
          </span>
        </motion.div>

        <div className="flex flex-col gap-3">
          {FAQ_ITEMS.map((item, i) => (
            <FAQItem key={item.q} q={item.q} a={item.a} index={i} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] relative z-10">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-20 pt-12 pb-8 box-border">
          <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-8 sm:gap-12 mb-10">
            <FooterBrand />
            <LegalLinks onOpenModal={(title, content) => setModal({ isOpen: true, title, content })} />
            <FooterCredits />
          </div>

          <div className="border-t border-white/[0.06] pt-6 flex justify-between items-center flex-wrap gap-3">
            <span className="font-jakarta text-xs text-[#A68B76]">
              © 2026 Chess Coach. All rights reserved. Powered by Stockfish 16 &amp; React Three Fiber
            </span>
            <span className="font-mono text-xs text-[#A68B76] tracking-wider">
              v1.0.0
            </span>
          </div>
        </div>
      </footer>

      <GlassModal
        isOpen={modal.isOpen}
        onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
        title={modal.title}
        content={modal.content}
      />
    </section>
  );
}
