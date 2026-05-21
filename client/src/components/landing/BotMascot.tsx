import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GREETINGS = [
  { text: 'How can I help you today?', lang: '🇬🇧' },
  { text: 'How far? Wetin you need?', lang: '🇳🇬' },
  { text: 'Báwo ni? Ṣé mo lè ràn yín lọ́wọ́?', lang: '🟢' },
  { text: 'Yaya zan iya taimaka muku?', lang: '🟡' },
];

export function BotMascot() {
  const [idx, setIdx] = useState(0);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % GREETINGS.length), 3000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const tick = () => {
      setBlink(true);
      setTimeout(() => setBlink(false), 180);
    };
    const t = setInterval(tick, 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex flex-col items-center select-none">
      {/* Speech bubble */}
      <div className="relative mb-4 h-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: -8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.92 }}
            transition={{ duration: 0.3 }}
            className="bg-white dark:bg-slate-800 rounded-2xl px-4 py-2.5 shadow-lg border border-slate-200 dark:border-slate-600 text-sm font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2 whitespace-nowrap"
          >
            <span className="text-base">{GREETINGS[idx].lang}</span>
            <span>{GREETINGS[idx].text}</span>
            {/* Triangle pointer */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white dark:border-t-slate-800" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating bot */}
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        <svg width="160" height="200" viewBox="0 0 100 125" xmlns="http://www.w3.org/2000/svg">
          {/* Antenna stick */}
          <rect x="47" y="2" width="6" height="16" rx="3" fill="#059669" />
          {/* Antenna ball */}
          <circle cx="50" cy="3" r="6" fill="#D97706" />
          <circle cx="52" cy="1.5" r="2" fill="white" fillOpacity="0.5" />

          {/* Head */}
          <rect x="16" y="15" width="68" height="48" rx="14" fill="#059669" />
          {/* Head shine */}
          <rect x="22" y="19" width="22" height="8" rx="4" fill="white" fillOpacity="0.12" />

          {/* Left eye */}
          {blink ? (
            <rect x="25" y="37" width="18" height="3" rx="1.5" fill="white" />
          ) : (
            <>
              <ellipse cx="34" cy="38" rx="9" ry="9" fill="white" />
              <circle cx="34" cy="39" r="4.5" fill="#D97706" />
              <circle cx="31.5" cy="36.5" r="2" fill="white" />
            </>
          )}

          {/* Right eye */}
          {blink ? (
            <rect x="57" y="37" width="18" height="3" rx="1.5" fill="white" />
          ) : (
            <>
              <ellipse cx="66" cy="38" rx="9" ry="9" fill="white" />
              <circle cx="66" cy="39" r="4.5" fill="#D97706" />
              <circle cx="63.5" cy="36.5" r="2" fill="white" />
            </>
          )}

          {/* Smile */}
          <path d="M 36 52 Q 50 61 64 52" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" />

          {/* Neck */}
          <rect x="44" y="63" width="12" height="8" fill="#047857" />

          {/* Body */}
          <rect x="12" y="71" width="76" height="46" rx="13" fill="#047857" />

          {/* Body panel */}
          <rect x="22" y="80" width="56" height="30" rx="8" fill="#059669" />

          {/* Center button */}
          <circle cx="50" cy="94" r="7" fill="#D97706" />
          <circle cx="53" cy="91" r="2.5" fill="white" fillOpacity="0.4" />

          {/* Side buttons */}
          <circle cx="34" cy="94" r="4.5" fill="white" fillOpacity="0.25" />
          <circle cx="66" cy="94" r="4.5" fill="white" fillOpacity="0.25" />

          {/* Left arm */}
          <rect x="2" y="75" width="10" height="34" rx="5" fill="#047857" />
          <circle cx="7" cy="111" r="7" fill="#059669" />

          {/* Right arm */}
          <rect x="88" y="75" width="10" height="34" rx="5" fill="#047857" />
          <circle cx="93" cy="111" r="7" fill="#059669" />

          {/* Feet */}
          <rect x="22" y="113" width="22" height="12" rx="6" fill="#047857" />
          <rect x="56" y="113" width="22" height="12" rx="6" fill="#047857" />
        </svg>

        {/* Shadow */}
        <motion.div
          animate={{ scaleX: [1, 0.85, 1], opacity: [0.2, 0.1, 0.2] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto mt-1 w-20 h-3 bg-black rounded-full blur-md"
        />
      </motion.div>
    </div>
  );
}
