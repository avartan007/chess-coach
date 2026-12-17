import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useChessStore from '../../store/useChessStore';
import { clearSessionStorage } from '../../api/api';
import { IconMenu, IconClose } from './Icons';

const ChessKingSVG = () => (
  <svg width="26" height="26" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="18" y="4" width="8" height="4" rx="1" fill="#E27D38" />
    <rect x="20" y="2" width="4" height="8" rx="1" fill="#E27D38" />
    <rect x="14" y="12" width="16" height="4" rx="1" fill="#F0AB6C" />
    <path d="M12 16 L10 34 L34 34 L32 16 Z" fill="#E27D38" />
    <rect x="9" y="34" width="26" height="5" rx="2" fill="#F0AB6C" />
  </svg>
);

const TABS = [
  { label: 'Game Analysis', view: 'analysis' },
  { label: 'My Patterns', view: 'patterns' },
  { label: 'AI Coach Chat', view: 'coach' },
  { label: 'Blunder Trainer', view: 'trainer' },
];

const PERSONAS = [
  { id: 'grandmaster', name: 'Grandmaster', icon: '👑', color: '#F7DAC4' },
  { id: 'demon', name: 'Tactical Demon', icon: '👹', color: '#E86A50' },
  { id: 'teacher', name: 'Calm Teacher', icon: '🧘', color: '#4FAE78' },
  { id: 'brutal', name: 'Brutal Analyzer', icon: '💀', color: '#C9B39E' },
];

export default function NavBar() {
  const currentView = useChessStore(s => s.currentView);
  const setCurrentView = useChessStore(s => s.setCurrentView);
  const coachPersona = useChessStore(s => s.coachPersona);
  const setCoachPersona = useChessStore(s => s.setCoachPersona);
  const clearSession = useChessStore(s => s.clearSession);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isLanding = currentView === 'landing';
  const activePersona = PERSONAS.find(p => p.id === coachPersona) || PERSONAS[0];

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleClearCache = () => {
    clearSessionStorage();
    clearSession();
    setMobileMenuOpen(false);
  };

  return (
    <nav
      aria-label="Main navigation"
      className="fixed top-0 left-0 right-0 h-16 z-50 bg-[#0C0806]/85 backdrop-blur-xl border-b border-amber/15 flex items-center justify-between px-4 sm:px-6 lg:px-7"
    >
      {/* Left: Logo */}
      <button
        type="button"
        onClick={() => {
          if (!isLanding) setCurrentView('landing');
          setMobileMenuOpen(false);
        }}
        className={`flex items-center gap-2.5 bg-transparent border-0 p-1 min-h-[44px] shrink-0 ${
          !isLanding ? 'cursor-pointer' : 'cursor-default'
        }`}
        aria-label={isLanding ? 'Chess Coach' : 'Chess Coach — Return to Home'}
      >
        <ChessKingSVG />
        <span
          className="heading-gradient font-outfit font-800 text-lg sm:text-xl tracking-tight"
        >
          Chess Coach
        </span>
      </button>

      {isLanding && (
        <button
          type="button"
          onClick={() => setCurrentView('film')}
          className="btn-secondary !py-2 !px-4 !min-h-[40px] !text-xs"
        >
          Watch 60s film
        </button>
      )}

      {/* Center: Desktop Tabs */}
      {!isLanding && (
        <div className="hidden md:flex flex-1 justify-center items-center gap-1 lg:gap-2 px-2 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.view}
              type="button"
              aria-current={currentView === tab.view ? 'page' : undefined}
              className={`nav-tab${currentView === tab.view ? ' active' : ''}`}
              onClick={() => setCurrentView(tab.view)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Right: Desktop Coach Selector, Clear Cache & Home */}
      {!isLanding && (
        <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
          {/* Persona Selector Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen(o => !o)}
              className="flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-xl text-xs font-600 cursor-pointer transition-[transform,opacity,background-color,border-color,color,box-shadow]"
              style={{
                background: 'rgba(226,125,56,0.08)',
                border: `1px solid ${activePersona.color}44`,
                color: activePersona.color,
              }}
            >
              <span aria-hidden="true">{activePersona.icon}</span>
              <span className="hidden xl:inline">{activePersona.name}</span>
              <span
                aria-hidden="true"
                className="text-[10px] opacity-70 transition-transform"
                style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none' }}
              >
                ▼
              </span>
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  role="listbox"
                  aria-label="Select AI Coach Persona"
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-[calc(100%+8px)] right-0 w-48 bg-[#140E0B]/95 border border-amber/25 rounded-xl p-1.5 shadow-2xl backdrop-blur-xl z-50 flex flex-col gap-1"
                >
                  <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[#A68B76]">
                    Select AI Mentor
                  </div>
                  {PERSONAS.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      role="option"
                      aria-selected={p.id === coachPersona}
                      onClick={() => {
                        setCoachPersona(p.id);
                        setDropdownOpen(false);
                      }}
                      className="flex items-center gap-2 w-full px-2.5 py-2.5 min-h-[40px] rounded-lg text-xs text-left cursor-pointer border-0 transition-[transform,opacity,background-color,border-color,color,box-shadow]"
                      style={{
                        background: p.id === coachPersona ? 'rgba(226,125,56,0.16)' : 'transparent',
                        color: p.id === coachPersona ? p.color : '#C9B39E',
                        fontWeight: p.id === coachPersona ? 700 : 500,
                      }}
                    >
                      <span aria-hidden="true">{p.icon}</span>
                      <span>{p.name}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={handleClearCache}
            title="Delete local session cache from this browser"
            className="px-3 py-2 min-h-[40px] rounded-xl text-xs font-600 text-[#C9B39E] hover:text-[#E86A50] bg-white/[0.03] hover:bg-[#E86A50]/10 border border-white/[0.08] cursor-pointer transition-[transform,opacity,background-color,border-color,color,box-shadow]"
          >
            Clear Cache
          </button>

          <button
            type="button"
            className="btn-secondary !py-2 !px-3.5 !min-h-[40px] !text-xs"
            onClick={() => setCurrentView('landing')}
          >
            ← Home
          </button>
        </div>
      )}

      {/* Mobile Menu Trigger (visible below md when inside app) */}
      {!isLanding && (
        <button
          type="button"
          className="md:hidden flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl bg-amber/10 border border-amber/30 text-[#F7EFE4] text-sm font-600 cursor-pointer"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMobileMenuOpen(o => !o)}
        >
          {mobileMenuOpen ? <IconClose size={16} /> : <IconMenu size={16} />}
          <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
        </button>
      )}

      {/* Mobile Drawer */}
      <AnimatePresence>
        {!isLanding && mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="md:hidden fixed top-16 left-0 right-0 bg-[#120C08] border-b border-amber/20 p-4 flex flex-col gap-3 shadow-2xl z-50 max-h-[calc(100vh-4rem)] overflow-y-auto"
            style={{ backgroundColor: '#120C08' }}
          >
            <div className="flex flex-col gap-1">
              {TABS.map(tab => (
                <button
                  key={tab.view}
                  type="button"
                  aria-current={currentView === tab.view ? 'page' : undefined}
                  onClick={() => {
                    setCurrentView(tab.view);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 min-h-[44px] rounded-xl text-sm font-700 cursor-pointer transition-[transform,opacity,background-color,border-color,color,box-shadow] ${
                    currentView === tab.view
                      ? 'bg-amber/15 text-amber border border-amber/30'
                      : 'text-[#C9B39E] hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="border-t border-white/[0.08] pt-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#A68B76] px-1 mb-2">
                AI Mentor Persona
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PERSONAS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCoachPersona(p.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl text-xs font-600 cursor-pointer border transition-[transform,opacity,background-color,border-color,color,box-shadow] ${
                      p.id === coachPersona
                        ? 'bg-amber/15 border-amber/40 text-[#F7EFE4]'
                        : 'bg-white/[0.02] border-white/[0.08] text-[#C9B39E]'
                    }`}
                  >
                    <span aria-hidden="true">{p.icon}</span>
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/[0.08] pt-3 flex gap-2">
              <button
                type="button"
                onClick={handleClearCache}
                className="flex-1 px-4 py-3 min-h-[44px] rounded-xl text-xs font-600 text-[#E86A50] bg-[#E86A50]/10 border border-[#E86A50]/30 cursor-pointer"
              >
                Clear Cache
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentView('landing');
                  setMobileMenuOpen(false);
                }}
                className="flex-1 btn-secondary !py-2.5 !text-xs"
              >
                ← Back to Home
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
