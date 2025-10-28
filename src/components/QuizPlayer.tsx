import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import QuestionCard, { Question } from './QuestionCard';
import Confetti from 'react-confetti';
import Lottie from 'lottie-react';
import trophyAnim from '../anime/trophy.json';

type QuizPlayerProps = {
  topic: string;
  level: number;
  onBack: () => void;
  onNextLevel: () => void;
  onRetry?: () => void;
};

export default function QuizPlayer({
  topic,
  level,
  onBack,
  onNextLevel,
  onRetry,
}: QuizPlayerProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [levelTopic, setLevelTopic] = useState<string>('');
  const [levelDescription, setLevelDescription] = useState<string>('');
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadLevelQuestions = useCallback(() => {
    setLoading(true);
    fetch('/data/questions.json')
      .then((r) => r.json())
      .then((data) => {
        const topicArray = data?.[topic];
        const levelData = Array.isArray(topicArray) ? topicArray[level - 1] : undefined;

        const title = levelData?.level ?? topic.replace(/_/g, ' ');
        const desc = levelData?.description ?? '';
        const levelQuestions = levelData?.questions ?? [];

        setLevelTopic(title);
        setLevelDescription(desc);
        setQuestions(levelQuestions);
        setIndex(0);
        setScore(0);
        setAnsweredCount(0);
        setFinished(false);
      })
      .catch((err) => {
        console.error('Failed to load questions.json', err);
        setLevelTopic(topic.replace(/_/g, ' '));
        setLevelDescription('');
        setQuestions([]);
        setIndex(0);
        setScore(0);
        setAnsweredCount(0);
        setFinished(false);
      })
      .finally(() => setLoading(false));
  }, [topic, level]);

  useEffect(() => {
    loadLevelQuestions();
  }, [loadLevelQuestions, level]);

  const handleAnswer = (correct: boolean) => {
    if (correct) setScore((s) => s + 1);

    // increment answered immediately (progress updates)
    setAnsweredCount((c) => c + 1);

    setTimeout(() => {
      if (index + 1 < questions.length) {
        setIndex((i) => i + 1);
      } else {
        setFinished(true);
      }
    }, 500);
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <button onClick={onBack} className="mb-4 text-green-700 hover:underline">
          ← Back
        </button>
        <p>Loading questions...</p>
      </div>
    );

  if (!questions.length)
    return (
      <div className="flex flex-col items-center justify-center h-screen p-6 text-center gap-4">
        <button onClick={onBack} className="mb-2 text-green-700 hover:underline">
          ← Back
        </button>
        <h3 className="text-2xl font-bold text-green-800">{levelTopic || topic.replace(/_/g, ' ')}</h3>
        {levelDescription && <p className="text-green-700/80">{levelDescription}</p>}
        <p className="text-gray-600 mt-4">No questions found for this level.</p>
        <div className="mt-4">
          <button onClick={loadLevelQuestions} className="px-4 py-2 rounded bg-green-600 text-white">
            Retry
          </button>
        </div>
      </div>
    );

  if (finished) {
    const total = questions.length;
    const percentage = (score / total) * 100;
    const passed = percentage >= 70;
    let message = '',
      badge = '';

    if (percentage >= 90) {
      message = '🎉 Excellent! You are a Green Hero!';
      badge = '🥇';
    } else if (percentage >= 70) {
      message = '👍 Good job! Keep learning!';
      badge = '🥈';
    } else {
      message = '💡 Keep it up! Keep learning and practicing!';
      badge = '🥉';
    }

    return (
      <div className="relative flex flex-col items-center justify-center p-6 overflow-hidden">
        <Confetti numberOfPieces={200} recycle={false} />
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 120 }} className="w-56 h-56 mb-6">
          <Lottie animationData={trophyAnim} loop={false} />
        </motion.div>

        <h2 className="text-4xl font-bold mb-2 text-green-800 flex items-center gap-2 justify-center text-center">
          {badge} You Finished!
        </h2>
        <p className="text-xl text-white mb-4 text-center">{message}</p>

        <div className="text-white text-2xl mb-4">
          Score: {score}/{questions.length} 💎 ({Math.round(percentage)}%)
        </div>

        <div className="flex gap-4 mt-6">
          {passed && (
            <button onClick={onNextLevel} className="px-6 py-3 rounded-full bg-green-600 text-white text-xl shadow-lg hover:bg-green-700 transition-all">
              ▶ Next Level
            </button>
          )}
          {!passed && (
            <button onClick={loadLevelQuestions} className="px-6 py-3 rounded-full bg-yellow-600 text-white text-xl shadow-lg hover:bg-yellow-700 transition-all">
              🔄 Retry Level
            </button>
          )}
          <button onClick={onBack} className="px-6 py-3 rounded-full bg-green-400 text-white text-xl shadow-lg hover:bg-green-500 transition-all">
            🏠 Back Home
          </button>
        </div>
      </div>
    );
  }

  // MAIN QUIZ UI (left slim progress column)
  const total = questions.length;
  const remaining = Math.max(0, total - answeredCount);
  const answered = answeredCount;
  const progressFraction = total > 0 ? Math.min(1, answered / total) : 0;

  return (
    <DndProvider backend={HTML5Backend}>
      {/* Layout: left small column + main content */}
      <div className="flex h-full w-full relative -top-24 items-start justify-center p-4 overflow-hidden">
        {/* Left progress column - small and compact.
            On small screens we stack it above the quiz (md: left). */}
        <aside className="flex-none md:flex-col md:items-center md:justify-start w-full md:w-20 lg:w-24 px-2 md:px-4 mb-4 md:mb-0">
          <div className="hidden md:flex flex-col items-center gap-3">
            {/* vertical progress bar container */}
            <div className="relative w-3 h-56 bg-green-900/30 rounded-full overflow-hidden shadow-inner">
              {/* animated fill (bottom-up) */}
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${progressFraction * 100}%` }}
                transition={{ duration: 0.35 }}
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-green-600 to-green-500"
                aria-hidden
              />
            </div>

            {/* small numeric badges */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-14 text-center text-xs text-green-200">Answered</div>
              <div className="px-2 py-1 rounded-full bg-green-700 text-white text-sm font-semibold w-14 text-center">
                {answered}
              </div>

              <div className="w-14 text-center text-xs text-green-200 mt-2">Remaining</div>
              <div className="px-2 py-1 rounded-full bg-yellow-600 text-white text-sm font-semibold w-14 text-center">
                {remaining}
              </div>
            </div>

            {/* per-question markers (tiny dots) */}
            <div className="mt-3 flex flex-col gap-1 items-center">
              {Array.from({ length: total }).map((_, i) => {
                const filled = i < answered; // mark all answered as filled
                return (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${filled ? 'bg-yellow-400' : 'bg-green-700/30'} border-2 border-green-900`}
                    title={`Question ${i + 1}`}
                  />
                );
              })}
            </div>
          </div>

          {/* mobile / small screens: compact horizontal mini progress above quiz */}
          <div className="md:hidden w-full px-2">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-green-200">Q</p>
                <div className="text-base font-bold text-white">{index + 1}/{total}</div>
              </div>
              <div>
                <div className="text-xs text-green-200">Ans</div>
                <div className="text-base font-bold text-white">{answered}</div>
              </div>
              <div>
                <div className="text-xs text-green-200">Rem</div>
                <div className="text-base font-bold text-yellow-400">{remaining}</div>
              </div>
            </div>

            <div className="w-full h-2 bg-green-900/30 rounded-full">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressFraction * 100}%` }}
                transition={{ duration: 0.35 }}
                className="h-full bg-gradient-to-r from-green-500 to-green-600"
              />
            </div>
          </div>
        </aside>

        {/* Main content area */}
        <main className="flex-1 max-w-[1100px] w-full">
          <div className="flex justify-between items-start px-4 mb-4">
            <div>
              <p
                style={{ fontFamily: "'Luckiest Guy', 'Fredoka One', sans-serif" }}
                className="text-green-500 mt-6 font-normal text-[20px]"
              >
                {levelTopic}
              </p>
              {levelDescription && (
                <p
                  style={{ fontFamily: "'Luckiest Guy', 'Fredoka One', sans-serif" }}
                  className="text-sm text-green-200/80 -mt-1"
                >
                  {levelDescription}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="text-xs text-green-200">Question</div>
              <div className="text-lg font-bold text-white">{index + 1} / {total}</div>
            </div>
          </div>

          <QuestionCard question={questions[index]} onAnswer={handleAnswer} />
        </main>
      </div>
    </DndProvider>
  );
}
