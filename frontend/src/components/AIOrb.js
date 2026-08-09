import React from "react";
import { motion } from "framer-motion";

const STATES = { idle: "idle", listening: "listening", processing: "processing", responding: "responding" };

function AIOrb({ state = STATES.idle, onClick }) {
  const pulseMap = {
    idle: { scale: [1, 1.08, 1], opacity: [0.6, 0.9, 0.6] },
    listening: { scale: [1, 1.2, 0.95, 1.15, 1], opacity: [0.8, 1, 0.7, 1, 0.8] },
    processing: { rotate: [0, 360], scale: [1, 1.1, 1] },
    responding: { scale: [1, 1.3, 1], opacity: [0.8, 1, 0.8] },
  };

  const durationMap = { idle: 3, listening: 1.2, processing: 1.5, responding: 0.8 };

  return (
    <motion.div className="ai-orb-wrap" onClick={onClick} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
      {/* Outer rings */}
      <motion.div className="ai-orb-ring ring-1" animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: "linear" }} />
      <motion.div className="ai-orb-ring ring-2" animate={{ rotate: -360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} />
      <motion.div className="ai-orb-ring ring-3" animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} />

      {/* Core */}
      <motion.div className={`ai-orb-core orb-${state}`}
        animate={pulseMap[state] || pulseMap.idle}
        transition={{ duration: durationMap[state] || 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="ai-orb-inner" />
        <div className="ai-orb-glow" />
      </motion.div>

      {/* Waveform for listening */}
      {state === STATES.listening && (
        <div className="ai-wave-bars">
          {[...Array(5)].map((_, i) => (
            <motion.div key={i} className="ai-wave-bar"
              animate={{ scaleY: [0.3, 1, 0.3] }}
              transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
            />
          ))}
        </div>
      )}

      {/* Label */}
      <motion.span className="ai-orb-label"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {state === STATES.idle && "AI Ready"}
        {state === STATES.listening && "Listening..."}
        {state === STATES.processing && "Thinking..."}
        {state === STATES.responding && "Found!"}
      </motion.span>
    </motion.div>
  );
}

export { STATES };
export default AIOrb;
