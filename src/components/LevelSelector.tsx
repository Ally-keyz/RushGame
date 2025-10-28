import React from "react";
import { motion } from "framer-motion";
import { FaLock, FaCheckCircle } from "react-icons/fa";

type LevelSelectorProps = {
  topic: string;
  onSelectLevel: (topic: string, level: number) => void;
  lastCompletedLevel?: number; // highest level the player completed
};

const MAX_LEVELS = 5; // only 5 levels

// Beach-buggy inspired level selector — islands with flags, roads and parallax waves.
// Keeps the green color scheme from the original, but presents levels as playful island buttons.

export default function LevelSelectorBeachBuggy({
  topic,
  onSelectLevel,
  lastCompletedLevel = 0,
}: LevelSelectorProps) {
  return (
    <section className="w-full flex flex-col items-center gap-6 px-4 py-8">
      {/* Background band with subtle waves */}
      <div className="relative w-full max-w-4xl">
        <div className="absolute inset-0 -z-10 overflow-hidden rounded-2xl">
          <div className="h-40 " />
          {/* SVG waves layered for parallax feel */}
          <svg
            className="w-full -mt-8 opacity-40"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              d="M0,40 C240,140 360,-40 720,40 C1080,120 1200,0 1440,40 L1440 120 L0 120 Z"
              fill="#ECFDF5"
            />
          </svg>
        </div>

        <h2 className="text-2xl font-extrabold text-green-800 text-center">
          Choose your run on <span className="text-green-600">{topic.replace("_", " ")}</span>
        </h2>

        <p className="text-sm text-center text-green-200/70 mt-1">
          Tap an island to start — complete runs to unlock the next one!
        </p>

        {/* Level islands row */}
        <div className="mt-6 flex justify-center md:justify-between items-end gap-6 px-4">
          {Array.from({ length: MAX_LEVELS }, (_, i) => i + 1).map((level, idx) => {
            const unlocked = level === 1 || level <= lastCompletedLevel + 1;
            const completed = level <= lastCompletedLevel;

            // island size staggering for depth (like Beach Buggy’s level nodes)
            const sizeClass = idx % 2 === 0 ? "w-36 h-36 md:w-44 md:h-44" : "w-32 h-32 md:w-40 md:h-40";

            return (
              <motion.button
                key={level}
                onClick={() => unlocked && onSelectLevel(topic, level)}
                whileHover={{ scale: unlocked ? 1.06 : 1 }}
                whileTap={{ scale: unlocked ? 0.98 : 1 }}
                className={`relative flex  flex-col items-center justify-end drop-shadow-lg rounded-full focus:outline-none ${
                  unlocked ? "cursor-pointer" : "cursor-not-allowed"
                }`}
                aria-label={`Level ${level} ${unlocked ? "unlocked" : "locked"}`}
                title={unlocked ? `Play level ${level}` : `Locked: complete previous level`}
              >
                {/* island base */}
                <div
                  className={`rounded-full overflow-hidden flex items-end justify-center ${sizeClass} transition-all duration-300 transform ${
                    unlocked ? "bg-yellow-500  hover:scale-[1.02]" : "bg-gray-400/70"
                  }`}
                >
                  {/* subtle island texture using an SVG path for a road curve */}
                  <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                    <defs>
                      <linearGradient id={`grass-${level}`} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={unlocked ? "#10B981" : "#9CA3AF"} />
                        <stop offset="100%" stopColor={unlocked ? "#059669" : "#6B7280"} />
                      </linearGradient>
                    </defs>

                    <circle cx="60" cy="60" r="60" fill={`url(#grass-${level})`} />

                    {/* road ribbon */}
                    <path
                      d="M8 78 C34 62, 48 40, 100 26"
                      stroke={unlocked ? "#374151" : "#4B5563"}
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                      opacity="0.9"
                    />

                    {/* dashed centerline */}
                    <path
                      d="M8 78 C34 62, 48 40, 100 26"
                      stroke={unlocked ? "#FDE68A" : "#D1D5DB"}
                      strokeWidth="2"
                      strokeDasharray="6 6"
                      fill="none"
                    />

                    {/* little beach patch or rock to add personality */}
                    <ellipse cx="34" cy="90" rx="8" ry="4" fill="#FDE68A" opacity="0.9" />
                  </svg>
                </div>

                {/* flag + level number overlay */}
                <div className="absolute -top-4 flex flex-col items-center pointer-events-none">
                  <div className="flex items-end gap-2">
                    {/* flag pole */}
                    <div className="h-12 w-0.5 bg-yellow-500 rounded-sm" />

                    {/* flag */}
                    <div
                      className={`text-xs font-bold px-2 py-1 rounded-tr-md rounded-bl-md leading-none shadow-sm ${
                        unlocked ? "bg-green-900/60 text-white" : "bg-gray-400 text-gray-200"
                      }`}
                    >
                      {unlocked ? `Run ${level}` : "Locked"}
                    </div>
                  </div>

                  {/* circular level badge */}
                  <div
                    className={`mt-2 rounded-full flex items-center justify-center text-white font-extrabold ${
                      completed ? "bg-yellow-400 text-amber-900" : unlocked ? "bg-yellow-500/80" : "bg-red-600/50"
                    } w-10 h-10`}
                  >
                    {completed ? (
                      <FaCheckCircle className="text-xl" aria-hidden />
                    ) : unlocked ? (
                      <span className="text-sm">{level}</span>
                    ) : (
                      <FaLock className="text-sm" aria-hidden />
                    )}
                  </div>
                </div>



                {/* click ripple / unlock glow for unlocked */}
                {unlocked && (
                  <motion.span
                    className="absolute inset-0 rounded-full pointer-events-none"
                    animate={{ boxShadow: ["0 0 0px rgba(16,185,129,0.18)", "0 0 18px rgba(16,185,129,0.12)", "0 0 0px rgba(16,185,129,0.18)"] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* bottom progress lane that visually connects islands (small road) */}
        <div className="mt-8 w-full flex justify-center">
          <div className="w-11/12 max-w-4xl h-6 bg-gradient-to-r from-transparent via-green-100/20 to-transparent rounded-full relative">
            <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-green-400 to-green-600 rounded-full" />

            {/* markers for progress */}
            <div className="absolute inset-0 flex items-center justify-between px-6">
              {Array.from({ length: MAX_LEVELS }, (_, i) => {
                const lvl = i + 1;
                const isDone = lvl <= lastCompletedLevel;
                const isNext = lvl === lastCompletedLevel + 1;
                return (
                  <div key={lvl} className="flex flex-col items-center gap-1">
                    <div
                      className={`w-4 h-4 rounded-full border-2 ${
                        isDone ? "bg-yellow-400 border-amber-700" : isNext ? "bg-green-600 border-green-800" : "bg-white border-green-200"
                      }`}
                    />
                    <span className="text-xs text-green-700">{lvl}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
