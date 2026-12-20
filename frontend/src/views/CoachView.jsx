import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useChessStore, { playSynthSound } from '../store/useChessStore';

const PERSONA_DETAILS = {
  grandmaster: {
    name: 'Grandmaster Coach',
    title: 'Elite Classical Mentor',
    icon: '👑',
    color: '#F7DAC4',
    avatarBg: 'linear-gradient(135deg, #F7DAC4 0%, #D06020 100%)',
    description: 'Calculates structural advantages, pawn coordinate hierarchies, and classical grandmaster principles with deep strategic foresight.',
    greeting: 'Welcome back. I have analyzed your recent matches against the engine. Let us examine your coordinates, playstyle constraints, and strategic imbalances.',
  },
  demon: {
    name: 'Tactical Demon',
    title: 'Esports Attack Specialist',
    icon: '👹',
    color: '#E86A50',
    avatarBg: 'linear-gradient(135deg, #E86A50 0%, #E27D38 100%)',
    description: 'Thrives on absolute tactical chaos, mating nets, aggressive sacrifices, and overwhelming pressure. Demands dynamic initiative.',
    greeting: 'ACTIVE TARGET ACQUIRED! I scanned your games—some beautiful tactical shots, but also some absolute collapses! Let’s hunt down your weaknesses and crush them!',
  },
  teacher: {
    name: 'Calm Teacher',
    title: 'Positional & Psychological Mentor',
    icon: '🧘',
    color: '#4FAE78',
    avatarBg: 'linear-gradient(135deg, #4FAE78 0%, #4DC7D3 100%)',
    description: 'Focuses on emotional composure, consistent move pacing, piece harmony, and cognitive breathing. Your psychological growth anchor.',
    greeting: 'Hello, my friend. Let us take a deep, mindful breath. Mistakes are not failures—they are simply landmarks on your journey to rated mastery.',
  },
  brutal: {
    name: 'Brutal Analyzer',
    title: 'Uncensored Critique Engine',
    icon: '💀',
    color: '#C9B39E',
    avatarBg: 'linear-gradient(135deg, #C9B39E 0%, #8C705C 100%)',
    description: 'Direct, dry, and brutally honest. Calls out lazy calculations and garbage blunders without sugarcoating.',
    greeting: 'Well, well. I looked at your games. Frankly, some of those move selections were absolute garbage. Let’s sit down and figure out why you kept hanging pieces.',
  },
};

function generateCoachReply(message, profile, username, games, persona, extra = {}) {
  if (!games || games.length === 0) {
    return 'No analyzed games are loaded yet. Return to the landing page to scan a Chess.com/Lichess account, paste a PGN, or launch the Sample Session so I can coach you from real engine telemetry.';
  }

  const query = message.toLowerCase();
  const arche = profile?.archetype || 'The Universal Strategist';
  const player = profile?.famous_player || 'Bobby Fischer';
  const blunderRate = profile?.blunder_rate_percent || 0;
  const worstSq = (profile?.worstSq || 'f7').toUpperCase();
  const worstSqCount = profile?.worstCount || 0;
  const rushing = profile?.rushing_blunders || 0;
  const chains = profile?.blunder_chains || 0;
  const queenDrop = profile?.queen_loss_drop || 0;
  const castlingDelay = extra.castlingDelayPercent;
  const pieceEntries = Object.entries(extra.pieceBlunders || {}).sort((a, b) => b[1] - a[1]);
  const worstPiece = pieceEntries[0];

  if (query.includes('piece') || query.includes('castle') || query.includes('king')) {
    const pieceLine = worstPiece
      ? `Your ${worstPiece[0]} is your most blunder-prone piece (${worstPiece[1]} major errors).`
      : 'No single piece dominates your error counts.';
    const castleLine = castlingDelay != null
      ? ` You delayed castling past move 15 in ${castlingDelay}% of games.`
      : '';
    return `${pieceLine}${castleLine} Prioritize king safety by move 10 and verify piece defenders before advancing.`;
  }

  if (query.includes('style') || query.includes('personality') || query.includes('who am i') || query.includes('diagnose')) {
    switch (persona) {
      case 'demon':
        return `YOU ARE AN ATTACKING BEAST! The telemetry maps you as ${arche.toUpperCase()}! You share direct tactical DNA with ${player.toUpperCase()}! Your aggression score is ${profile?.aggression || 50}%. Stop playing passive defense and start throwing pawns at their king!`;
      case 'teacher':
        return `Your playstyle aligns beautifully with ${arche}. You share the classical harmony of ${player}. Your patience index sits at ${profile?.patience || 50}%, showing a healthy capacity for strategic waiting. Focus on raising your safety score (${profile?.safety || 50}%) under tactical storms.`;
      case 'brutal':
        return `They call your playstyle "${arche}"—a fancy way of saying you play like ${player}. Your complexity index is ${profile?.complexity || 50}%, meaning you construct chaotic positions only to blunder them away. Make piece security a rule.`;
      case 'grandmaster':
      default:
        return `My evaluation classifies your strategic archetype as ${arche}, showing structural tendencies comparable to ${player}. Your aggression index is calibrated at ${profile?.aggression || 50}% against a positional patience score of ${profile?.patience || 50}%. Refine your transition phases and back-rank coordination.`;
    }
  } else if (query.includes('blunder') || query.includes('queen') || query.includes('lose') || query.includes('mistake') || query.includes('rush')) {
    switch (persona) {
      case 'demon':
        return `TACTICAL COLLAPSE WARNING! Your blunder rate is ${blunderRate}%! You suffered a queen loss accuracy drop of ${queenDrop}%! When you lose material, do NOT panic-capture—double down on active counter-attacks!`;
      case 'teacher':
        return `Your blunder rate is ${blunderRate}%. Do not be discouraged: you made ${rushing} errors in under 2 seconds of thinking time, which indicates move-rushing. Next time you face a threat, take a slow 5-second pause before clicking.`;
      case 'brutal':
        return `You have a blunder rate of ${blunderRate}%. You committed ${rushing} blunders in under 2 seconds and ${chains} back-to-back blunder chains. Slow down and check captures before you move.`;
      case 'grandmaster':
      default:
        return `Your tactical blunder rate is ${blunderRate}%. The primary structural vulnerability is move rushing: ${rushing} errors in under 1.8 seconds, plus ${chains} consecutive error chains. Focus on a 3-second blunder check on moves 15–25.`;
    }
  } else if (query.includes('coordinate') || query.includes('square') || query.includes('hotspot') || query.includes('f7')) {
    switch (persona) {
      case 'demon':
        return `BOARD DEFENSE WARNING! Your worst coordinate hotspot is ${worstSq} (${worstSqCount} tactical ${worstSqCount === 1 ? 'error' : 'errors'})! Opponents target ${worstSq} because it is undefended—guard it and counterattack!`;
      case 'teacher':
        return `Our tactical hotspot mapping identified ${worstSq} as a recurring vulnerability (${worstSqCount} ${worstSqCount === 1 ? 'error' : 'errors'}). Before moving, visualize the defenders covering ${worstSq}.`;
      case 'brutal':
        return `You committed ${worstSqCount} ${worstSqCount === 1 ? 'error' : 'errors'} on ${worstSq}. Guard ${worstSq} or expect to keep dropping material there.`;
      case 'grandmaster':
      default:
        return `Spatial analysis maps your primary tactical hotspot to ${worstSq}, accumulating ${worstSqCount} ${worstSqCount === 1 ? 'error' : 'errors'} across ${games.length} games. Ensure your pieces defending ${worstSq} are coordinated.`;
    }
  } else if (query.includes('tilt') || query.includes('angry') || query.includes('panic') || query.includes('streaks')) {
    switch (persona) {
      case 'demon':
        return `TILT DETECTED! You entered ${chains} blunder chains! Don't let setbacks trigger rapid-fire panic moves—channel that energy into a calculated counter-attack!`;
      case 'teacher':
        return `Emotional tilt is a natural hurdle. Your post-queen-loss drop sits at ${queenDrop}%. When you lose a major piece, take your hand off the mouse, breathe deeply for three seconds, and reset.`;
      case 'brutal':
        return `Your accuracy drops by ${queenDrop}% after losing material, triggering ${chains} mistake cycles. Stop instant-queuing blitz when tilted.`;
      case 'grandmaster':
      default:
        return `Psychological audit reveals a ${queenDrop}% accuracy drop after major material loss, creating ${chains} consecutive blunder chains. Implement a 10-second reset rule after any heavy exchange.`;
    }
  } else if (query.includes('opening')) {
    const wOpen = profile?.recommended_opening_white || 'Italian Game';
    const bOpen = profile?.recommended_opening_black || 'Caro-Kann Defense';
    return `Based on your ${arche} profile, play ${wOpen} with White and ${bOpen} with Black. ${profile?.opening_reason || ''}`;
  } else if (query.includes('roadmap') || query.includes('train') || query.includes('next') || query.includes('practice')) {
    return `Focus on your Blunder Trainer puzzles next: slow down before capturing, verify undefended squares around ${worstSq}, and drill each missed tactic until you solve it cleanly without hints.`;
  }

  switch (persona) {
    case 'demon':
      return `I LIKE THE ENERGY! We analyzed ${games.length} matches. Ask me about your Blunder Rate, Piece Vulnerabilities, Tilt Warnings, Worst Square, or Opening DNA!`;
    case 'teacher':
      return `That is an interesting question, my friend. Reflecting on our analysis of ${games.length} games, we see clear pathways of rated improvement. Would you like to explore your Chess Personality profile, Piece Vulnerabilities, Tilt composure, or Opening recommendations?`;
    case 'brutal':
      return `Look at your actual statistics across ${games.length} games. Ask about your blunders, worst piece, playstyle, or opening recommendations if you want to climb.`;
    case 'grandmaster':
    default:
      return `Across our sample of ${games.length} engine-evaluated games, your patterns point toward a solid strategic base with specific tactical bottlenecks. Ask me about your Playstyle metrics, Vulnerable Pieces, Composure tilt ratings, or Opening recommendations.`;
  }
}

export default function CoachView() {
  const {
    games,
    psychProfile,
    username,
    coachPersona,
    pieceBlunders,
    castlingDelayPercent,
    coachMessages,
    setCoachMessages,
    clearCoachMessages,
  } = useChessStore();

  const activePersona = PERSONA_DETAILS[coachPersona] || PERSONA_DETAILS.grandmaster;

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const prevPersonaRef = useRef(coachPersona);

  // Seed initial welcome greeting if chat is empty
  useEffect(() => {
    if (!coachMessages || coachMessages.length === 0) {
      setCoachMessages([
        {
          id: `welcome-${coachPersona}-${Date.now()}`,
          sender: 'coach',
          personaId: coachPersona,
          text: activePersona.greeting,
        },
      ]);
    }
  }, [coachMessages, coachPersona, activePersona.greeting, setCoachMessages]);

  // Preserve chat history when switching personas — append a clean handoff greeting
  useEffect(() => {
    if (prevPersonaRef.current !== coachPersona) {
      prevPersonaRef.current = coachPersona;
      setCoachMessages(prev => [
        ...prev,
        {
          id: `switch-${coachPersona}-${Date.now()}`,
          sender: 'coach',
          personaId: coachPersona,
          text: activePersona.greeting,
        },
      ]);
    }
  }, [coachPersona, activePersona.greeting, setCoachMessages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [coachMessages, isTyping]);

  const handleSend = (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    playSynthSound('click');

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
    };

    setCoachMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const replyText = generateCoachReply(text, psychProfile, username, games, coachPersona, {
        pieceBlunders,
        castlingDelayPercent,
      });
      playSynthSound('brilliancy');
      setIsTyping(false);
      setCoachMessages(prev => [
        ...prev,
        {
          id: `coach-${Date.now()}`,
          sender: 'coach',
          personaId: coachPersona,
          text: replyText,
        },
      ]);
    }, 450);
  };

  const PRESET_QUERIES = [
    { text: 'Analyze my playstyle DNA', label: 'Playstyle DNA' },
    { text: 'Why do I keep rushing my moves?', label: 'Pacing & Rushing' },
    { text: 'Which piece gets me in trouble most?', label: 'Vulnerable Piece' },
    { text: 'Explain my worst board coordinate error', label: 'Worst Hotspot' },
    { text: 'How can I prevent emotional tilt?', label: 'Composure & Tilt' },
    { text: 'Recommended openings for my style', label: 'Opening DNA' },
  ];

  const messages = coachMessages || [];

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 lg:overflow-hidden max-w-6xl mx-auto">
      {/* View Header */}
      <div className="mb-4 sm:mb-6 shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
          <h2 className="font-outfit text-xl sm:text-2xl font-800 text-[#F7EFE4]">Telemetry Coach</h2>
          <span className="font-mono text-xs text-[#A68B76]">
            {username ? `${username} · ` : ''}{activePersona.title}
          </span>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={clearCoachMessages}
            className="text-xs font-mono text-[#A68B76] hover:text-[#F7EFE4] bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-1.5 min-h-[36px] cursor-pointer self-start sm:self-auto transition-colors"
          >
            Reset Chat
          </button>
        )}
      </div>

      {/* Responsive Two-Column Layout */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 sm:gap-6 min-h-0">
        {/* Coach Bio */}
        <motion.aside
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full lg:w-80 shrink-0 glass rounded-2xl p-4 sm:p-6 flex flex-row lg:flex-col items-center lg:items-stretch justify-between gap-4"
          style={{ background: 'rgba(26,18,14,0.68)' }}
        >
          <div className="flex flex-row lg:flex-col items-center lg:text-center gap-3.5 lg:gap-0 min-w-0">
            <div
              aria-hidden="true"
              className="w-12 h-12 lg:w-[72px] lg:h-[72px] rounded-full flex items-center justify-center text-2xl lg:text-4xl shadow-lg lg:mb-4 shrink-0"
              style={{ background: activePersona.avatarBg }}
            >
              {activePersona.icon}
            </div>

            <div className="min-w-0">
              <h3 className="font-outfit font-900 text-base sm:text-xl text-[#F7EFE4] mb-0.5 truncate">
                {activePersona.name}
              </h3>
              <span
                className="font-mono text-[11px] uppercase tracking-wider font-700 block lg:mb-4"
                style={{ color: activePersona.color }}
              >
                {activePersona.title}
              </span>
              <p className="hidden lg:block text-xs text-[#C9B39E] leading-relaxed mb-6 border-t border-white/[0.06] pt-4">
                {activePersona.description}
              </p>
            </div>
          </div>

          <div className="hidden lg:block glass rounded-xl p-4 border border-white/[0.05] bg-black/25">
            <div className="text-[11px] font-mono font-700 uppercase tracking-wider text-[#A68B76] mb-2.5">
              Coach Engine State
            </div>
            <div className="space-y-1.5 font-mono text-xs text-[#C9B39E]">
              <div className="flex justify-between gap-2">
                <span>Active Core:</span>
                <span className="text-[#F7DAC4]">Stockfish 16 Telemetry</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Response Mode:</span>
                <span style={{ color: activePersona.color }}>Rule-Based</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Session Memory:</span>
                <span className="text-[#4FAE78] whitespace-nowrap">Saved ({games.length}g)</span>
              </div>
            </div>
          </div>
        </motion.aside>

        {/* Conversational Box */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="flex-1 glass rounded-2xl flex flex-col overflow-hidden relative min-h-[460px] lg:min-h-0"
        >
          {/* Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map(msg => {
                const isUser = msg.sender === 'user';
                const msgPersona = PERSONA_DETAILS[msg.personaId] || activePersona;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.22 }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 sm:px-5 py-3.5 text-sm leading-relaxed shadow-lg ${
                        isUser
                          ? 'bg-[#E27D38] text-[#0A0805] font-600 rounded-tr-sm'
                          : 'glass rounded-tl-sm border-l-2'
                      }`}
                      style={{
                        borderLeftColor: !isUser ? msgPersona.color : undefined,
                        background: !isUser ? 'rgba(26,18,14,0.78)' : undefined,
                      }}
                    >
                      {!isUser && (
                        <div
                          className="font-mono text-[11px] font-700 uppercase tracking-wider mb-1"
                          style={{ color: msgPersona.color }}
                        >
                          {msgPersona.name}
                        </div>
                      )}
                      <p className={isUser ? 'text-[#0A0805] m-0' : 'text-[#F7EFE4] m-0'}>{msg.text}</p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {isTyping && (
              <div className="flex justify-start" aria-live="polite" aria-label="Coach is typing">
                <div className="glass rounded-2xl rounded-tl-sm px-5 py-3.5 flex gap-1.5 items-center bg-black/25">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" />
                  <div className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Query Shortcuts */}
          <div className="px-4 sm:px-6 py-3 border-t border-white/[0.06] bg-black/15 flex gap-2 flex-wrap shrink-0">
            {PRESET_QUERIES.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(q.text)}
                className="glass px-3 py-2.5 min-h-[42px] rounded-lg text-xs text-[#C9B39E] hover:text-[#F7EFE4] hover:border-amber/40 hover:bg-amber/[0.06] transition-[transform,opacity,background-color,border-color,color,box-shadow] cursor-pointer font-mono"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Message Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 sm:p-4 border-t border-white/[0.08] bg-black/35 flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center shrink-0"
          >
            <input
              type="text"
              aria-label={`Ask ${activePersona.name} a question`}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={`Ask about blunders, pieces, tilt, or openings…`}
              className="flex-1 bg-black/45 border border-white/[0.12] rounded-xl px-4 py-3 min-h-[46px] text-base sm:text-sm text-[#F7EFE4] focus:border-amber/60 placeholder-[#A68B76] transition-[transform,opacity,background-color,border-color,color,box-shadow]"
            />
            <button
              type="submit"
              className="btn-primary !px-6 !min-h-[46px] shrink-0"
            >
              Consult Coach
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
