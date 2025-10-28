import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lottie from "lottie-react";
import ecologyAnim from "./anime/running pigeon.json";
import Home from "./components/Home";
import QuizPlayer from "./components/QuizPlayer";
import TitleBar from "./components/TitleBar";

import bgLanding from "/bg-landing.mp4";
import bgHome from "/bg-home.mp4";
import bgQuiz from "/bg-quiz.mp4";
import bgMusic from "/bg-music.mp3";
import bgMusicQuiz from "/bg-music-quiz.mp3";


import {
  Airdrop,
  Aquarius,
  Bezier,
  Tree,
  OceanProtocol,
  Star1,
  Flash,
  Drop,
  Avalanche,
  Award,
  AirplaneSquare,
  VolumeCross,
  VolumeHigh,
  Video,
  Setting2,
  InfoCircle,
} from "iconsax-reactjs";

type View = "landing" | "home" | "quiz";
type Progress = Record<string, number>;


export default function App(): JSX.Element {
  const [view, setView] = useState<View>("landing");
  const [topic, setTopic] = useState<string | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [progress, setProgress] = useState<Progress>({});
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.5);
  const [showVideo, setShowVideo] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showDescription, setShowDescription] = useState<boolean>(false);

  // ----- inside App(): create refs for two players -----
  const mainAudioRef = useRef<HTMLAudioElement | null>(null);
  const quizAudioRef = useRef<HTMLAudioElement | null>(null);

  const FADE_DURATION = 400; // ms, quick cross-fade

  // helper to ramp volume (linear)
  function fadeVolume(audio: HTMLAudioElement, from: number, to: number, duration = FADE_DURATION) {
  if (!audio) return;
  const steps = 20;
  const stepTime = Math.max(10, Math.floor(duration / steps));
  const delta = (to - from) / steps;
  let currentStep = 0;
  audio.volume = Math.max(0, Math.min(1, from));
  const iv = setInterval(() => {
    currentStep++;
    const newVol = Math.max(0, Math.min(1, from + delta * currentStep));
    audio.volume = newVol;
    if (currentStep >= steps) {
      clearInterval(iv);
    }
  }, stepTime);
}

// keep both players in sync with volume / mute
useEffect(() => {
  const main = mainAudioRef.current;
  const quiz = quizAudioRef.current;
  if (!main || !quiz) return;
  main.volume = volume;
  quiz.volume = volume;
  if (isMuted) {
    main.pause();
    quiz.pause();
  } else {
    // play the one matching current view; others paused
    const desired = view === "quiz" ? quiz : main;
    desired.play().catch(() => {});
  }
}, [isMuted, volume, view]);

// switch tracks when view changes with a short crossfade
useEffect(() => {
  const main = mainAudioRef.current;
  const quiz = quizAudioRef.current;
  if (!main || !quiz) return;

  // If muted — do nothing except ensure correct paused state
  if (isMuted) {
    if (view === "quiz") {
      main.pause();
      quiz.pause();
    } else {
      main.pause();
      quiz.pause();
    }
    return;
  }

  // Crossfade logic
  if (view === "quiz") {
    // fade main down, start quiz and fade up
    try {
      // ensure quiz starts at 0 volume for fade
      quiz.volume = 0;
      quiz.currentTime = 0;
      quiz.loop = true;
      quiz.play().catch(() => {});
      fadeVolume(quiz, 0, volume, FADE_DURATION);
      fadeVolume(main, main.volume, 0, FADE_DURATION);
      setTimeout(() => main.pause(), FADE_DURATION + 20);
    } catch {
      // fallback: just play quiz and pause main
      main.pause();
      quiz.play().catch(() => {});
    }
  } else {
    // view not quiz — return to main music
    try {
      main.volume = 0;
      main.currentTime = 0;
      main.loop = true;
      main.play().catch(() => {});
      fadeVolume(main, 0, volume, FADE_DURATION);
      fadeVolume(quiz, quiz.volume, 0, FADE_DURATION);
      setTimeout(() => quiz.pause(), FADE_DURATION + 20);
    } catch {
      quiz.pause();
      main.play().catch(() => {});
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [view]); // we intentionally depend just on view so switching is deterministic

// small safety: when component unmounts, pause audios
useEffect(() => {
  return () => {
    mainAudioRef.current?.pause();
    quizAudioRef.current?.pause();
  };
}, []);


  const audioRef = useRef<HTMLAudioElement | null>(null);

  const getBackgroundVideo = (view: View) => {
    switch (view) {
      case "landing":
        return bgLanding;
      case "home":
        return bgHome;
      case "quiz":
        return bgQuiz;
      default:
        return bgLanding;
    }
  };

  const icons = [
    { icon: <Airdrop variant="Bold" size="32" color="#1F7A2E" />, x: 50, y: 50, rotate: true },
    { icon: <Aquarius variant="Bold" size="32" color="#0DAB76" />, x: 200, y: 80 },
    { icon: <Bezier variant="Bold" size="32" color="#FF9F1C" />, x: 350, y: 60, rotate: true },
    { icon: <Tree variant="Bold" size="32" color="#0DAB76" />, x: 500, y: 100 },
    { icon: <Drop variant="Bold" size="32" color="#0096FF" />, x: 150, y: 200, rotate: true },
    { icon: <OceanProtocol variant="Bold" size="32" color="#FFD700" />, x: 400, y: 250 },
    { icon: <Star1 variant="Bold" size="32" color="#FFB800" />, x: 600, y: 150, rotate: true },
    { icon: <Flash variant="Bold" size="32" color="#FF4500" />, x: 300, y: 300 },
    { icon: <Drop variant="Bold" size="32" color="#0096FF" />, x: 550, y: 350, rotate: true },
    { icon: <Avalanche variant="Bold" size="32" color="#1F7A2E" />, x: 700, y: 200 },
    { icon: <Award variant="Bold" size="32" color="#FF8A65" />, x: 250, y: 400, rotate: true },
    { icon: <AirplaneSquare variant="Bold" size="32" color="#FF6F61" />, x: 500, y: 50 },
  ];

  // Fonts
  useEffect(() => {
    const pre1 = document.createElement("link");
    pre1.rel = "preconnect";
    pre1.href = "https://fonts.googleapis.com";
    const pre2 = document.createElement("link");
    pre2.rel = "preconnect";
    pre2.href = "https://fonts.gstatic.com";
    (pre2 as any).crossOrigin = "anonymous";
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href =
      "https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Fredoka+One&display=swap";
    document.head.appendChild(pre1);
    document.head.appendChild(pre2);
    document.head.appendChild(sheet);
    return () => {
      document.head.removeChild(pre1);
      document.head.removeChild(pre2);
      document.head.removeChild(sheet);
    };
  }, []);

  // Load/Save progress
  useEffect(() => {
    const saved = localStorage.getItem("green_quiz_progress");
    if (saved) setProgress(JSON.parse(saved));
  }, []);
  useEffect(() => {
    localStorage.setItem("green_quiz_progress", JSON.stringify(progress));
  }, [progress]);

  // Audio
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    if (isMuted) audio.pause();
    else audio.play().catch(() => {});
  }, [isMuted, volume, view]);

  const handleStartQuiz = (selectedTopic: string, selectedLevel: number) => {
    setTopic(selectedTopic);
    setLevel(selectedLevel);
    setView("quiz");
  };
  const handleBackToHome = () => {
    setView("home");
    setTopic(null);
    setLevel(null);
  };
  const handleNextLevel = () => {
    if (topic && level !== null) {
      const lastCompleted = progress[topic] || 0;
      setProgress((prev) => ({ ...prev, [topic]: Math.max(lastCompleted, level) }));
      if (level < 5) setLevel(level + 1);
      else setView("home");
    }
  };
  const handleRetry = () => setView("quiz");

  return (
    <div className={`h-screen w-screen overflow-hidden relative flex flex-col ${showVideo ? "bg-none":"bg-green-950"} font-sans`}>
      <TitleBar setSettingsModalOpen={setShowSettings} />
      {/* Background Video */}
      {showVideo && (
        <>
          <motion.video
            key={view}
            className="absolute top-0 left-0 w-full h-full object-cover -z-20"
            src={getBackgroundVideo(view)}
            autoPlay
            loop
            muted={isMuted}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          />
          <div className="absolute inset-0 -z-10 pointer-events-none bg-green-950/80" />
        </>
      )}
      {/* Hidden audio players — keep in the DOM so we can control them */}
<audio
  ref={mainAudioRef}
  src={bgMusic}
  preload="auto"
  loop
  style={{ display: "none" }}
/>
<audio
  ref={quizAudioRef}
  src={bgMusicQuiz}
  preload="auto"
  loop
  style={{ display: "none" }}
/>


      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="flex-1 relative flex flex-col"
        >
          {/* Header with Curved Title */}
          <header className="relative z-20 w-full flex justify-around pt-6 ">
            <p style={{fontFamily: "'Luckiest Guy', 'Fredoka One', sans-serif",
          color: "#FFC000",
          textShadow: "0 6px 12px rgba(0,0,0,0.45)",}} className={`${view !== "quiz" ? "text-[100px]":"text-[55px] mt-20 relative -top-20"}`}>Aquarius Rush</p>
            {view !== "landing" && ( <button onClick={() => setView("landing")} style={{ fontFamily: "'Luckiest Guy', 'Fredoka One', sans-serif"}} className={`px-4 py-2 bg-green-700 hover:scale-110 transition-all duration-700 absolute left-5  text-white rounded-full shadow hover:bg-green-800 `} > ← Back </button> )}
          </header>

          {/* Main Content */}
          <main className="flex-1 flex  justify-center relative z-20">
            {view === "landing" && (
              <>
                {/* Decorative floating icons */}
                {icons.map((i, idx) => (
                  <motion.div
                    key={idx}
                    className="absolute cursor-pointer"
                    initial={{ x: i.x, y: i.y, scale: 0 }}
                    animate={{
                      x: [i.x, i.x + 10, i.x - 10, i.x],
                      y: [i.y, i.y + 10, i.y - 10, i.y],
                      rotate: i.rotate ? [0, 15, -15, 0] : 0,
                      scale: [0.8, 1.1, 0.9, 1],
                    }}
                    transition={{ repeat: Infinity, duration: 4 + idx * 0.2, ease: "easeInOut" }}
                    whileHover={{ scale: 1.3, rotate: i.rotate ? 30 : 0, y: i.y - 5 }}
                  >
                    {i.icon}
                  </motion.div>
                ))}

                {/* Center Lottie */}
                <div className="z-20 pointer-events-none ">
                  <Lottie animationData={ecologyAnim} loop className="w-64 h-64" />
                </div>

                {/* Bottom Navigation */}
                <div className="absolute bottom-8 left-0 right-0 px-8 flex justify-between items-center z-30 pointer-events-auto">
                  {/* Left: Settings + About */}
                  <div className="flex gap-3">
                    <motion.button
                      onClick={() => setShowSettings(true)}
                      whileHover={{ scale: 1.05, rotate: [0, 4, -4, 0] }}
                      animate={{ y: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                      className="flex items-center gap-3 px-6 py-4 rounded-full
                      bg-gradient-to-br from-yellow-300 to-yellow-500 text-green-900 text-2xl font-extrabold select-none shadow-2xl"
                    >
                      <span className="inline-block w-12 h-12 p-3 rounded-full bg-white/90 flex items-center justify-center shadow-md">
                        <Setting2 variant="Bold" size="26" color="#0DAB76" />
                      </span>
                      <span>Settings</span>
                    </motion.button>

                    <motion.button
                      onClick={() => setShowDescription(true)}
                      whileHover={{ scale: 1.06 }}
                      className="flex items-center gap-2 px-4 py-3 rounded-full bg-white/90 text-green-900 font-bold shadow-md"
                    >
                      <InfoCircle variant="Bold" size="20" color="#0DAB76" />
                      <span>About</span>
                    </motion.button>
                  </div>

                  {/* Right: Start */}
                  <motion.button
                    onClick={() => setView("home")}
                    whileHover={{ scale: 1.08, rotate: [0, 6, -6, 0] }}
                    animate={{ y: [0, -6, 0], rotate: [0, 3, -3, 0] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                    className="flex items-center gap-3 px-6 py-4 rounded-full
                      bg-gradient-to-br from-yellow-300 to-yellow-500 text-green-900 text-2xl font-extrabold select-none shadow-2xl"
                  >
                    <span className="inline-block w-12 h-12 rounded-full bg-white/90 flex items-center p-3 justify-center shadow-md">
                      <Airdrop variant="Bold" size="26" color="#0DAB76" />
                    </span>
                    <span>Start!</span>
                  </motion.button>
                </div>

                {/* About Modal */}
                {showDescription && (
                  <div className="absolute inset-0 backdrop-blur-md bg-black/60 flex justify-center items-center z-40">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 text-left relative">
                      <h2 className="text-2xl font-bold text-green-800 mb-3">About Aquarius Rush</h2>
                      <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                        Aquarius Rush is a fun, eco-themed quiz adventure where you solve short challenges to level up.
                        Each level tests knowledge about the environment, local ecosystems, and simple green actions — perfect for learning quickly while having fun. Players earn progress per topic and unlock higher difficulty levels as they go.
                      </p>
                      <ul className="text-sm text-gray-700 mb-4 space-y-2 list-disc list-inside">
                        <li>Short levels — quick and addictive.</li>
                        <li>Personal progress saved locally.</li>
                        <li>Music and background video toggles available via Settings.</li>
                      </ul>
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => setShowDescription(false)}
                          className="px-4 py-2 rounded-md bg-green-700 text-white font-semibold shadow hover:bg-green-800"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {view === "home" && <Home onStartQuiz={handleStartQuiz} progress={progress} />}
            {view === "quiz" && topic && level !== null && (
              <QuizPlayer
                topic={topic}
                level={level}
                onBack={handleBackToHome}
                onNextLevel={handleNextLevel}
                onRetry={handleRetry}
              />
            )}
          </main>
        </motion.div>
      </AnimatePresence>

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 backdrop-blur-md bg-black/60 flex justify-center items-center z-40">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-80 text-center relative">
            <h2 className="text-2xl font-bold text-green-800 mb-4">Settings</h2>
            <button
              onClick={() => setIsMuted((prev) => !prev)}
              className="w-full flex justify-between items-center bg-green-100 px-4 py-2 rounded-lg mb-4"
            >
              <span className="font-medium text-green-800">Music</span>
              {isMuted ? (
                <VolumeCross size="24" color="#0DAB76" variant="Bold" />
              ) : (
                <VolumeHigh size="24" color="#0DAB76" variant="Bold" />
              )}
            </button>

            <div className="mb-4">
              <label className="block text-green-800 mb-1 font-medium">Volume</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full accent-green-700"
              />
            </div>

            <button
              onClick={() => setShowVideo((prev) => !prev)}
              className="w-full flex justify-between items-center bg-green-100 px-4 py-2 rounded-lg mb-4"
            >
              <span className="font-medium text-green-800">Background Video</span>
              <Video size="24" color={showVideo ? "#0DAB76" : "#aaa"} variant="Bold" />
            </button>

            <button
              onClick={() => setShowSettings(false)}
              className="mt-4 px-4 py-2 bg-green-700 text-white rounded-lg shadow hover:bg-green-800 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
