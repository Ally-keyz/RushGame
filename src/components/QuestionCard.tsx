import { useState, useEffect } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import Lottie from 'lottie-react';
import Confetti from 'react-confetti';

import correctAnim from '../anime/correct.json';
import wrongAnim from '../anime/incorrect.json';

/* -------------------------
   Types
   ------------------------- */
export type Option = { label: string; image: string };
export type Question = { question: string; options: Option[]; answer: string };

type QuestionCardProps = {
  question: Question;
  onAnswer: (correct: boolean, selectedOption: string) => void;
};

type DragItem = { label: string };

/* -------------------------
   Main Component
   ------------------------- */
export default function QuestionCard({ question, onAnswer }: QuestionCardProps) {
  const [answered, setAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showAnim, setShowAnim] = useState<'correct' | 'wrong' | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    // Reset when the question changes
    setAnswered(false);
    setSelectedOption(null);
    setShowAnim(null);
    setShowConfetti(false);
  }, [question]);

  const handleDrop = (item: DragItem) => {
    if (answered) return;

    const correct = item.label === question.answer;
    setAnswered(true);
    setSelectedOption(item.label);
    setShowAnim(correct ? 'correct' : 'wrong');

    if (correct) setShowConfetti(true);

    // callback to parent
    onAnswer(correct, item.label);

    // clear animations after small delay
    setTimeout(() => setShowAnim(null), 1500);
    setTimeout(() => setShowConfetti(false), 2000);
  };

  const [{ isOver }, drop] = useDrop({
    accept: 'option',
    drop: (item: DragItem) => handleDrop(item),
    collect: (monitor) => ({ isOver: !!monitor.isOver() }),
  });

  const statusText = answered
    ? selectedOption === question.answer
      ? '✅ Correct!'
      : `❌ Wrong! Correct: ${question.answer}`
    : 'Drop your answer here';

  return (
    <div className="relative -top-10 max-w-[1000px] mx-auto rounded-xl  overflow-hidden p-6 ">
      {/* Confetti & Lottie overlays */}
      {showConfetti && <Confetti numberOfPieces={100} recycle={false} />}
      {showAnim && (
        <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="w-40 h-40">
            <Lottie animationData={showAnim === 'correct' ? correctAnim : wrongAnim} loop={false} />
          </div>
        </div>
      )}

      {/* Top: Question header */}
      <div className="flex justify-center">
      <header className="mb-6 flex w-[350px] items-center bg-black/30 justify-center ">
        <div className="flex-1  rounded-2xl p-2">
          <p className="text-[14px] text-yellow-400 font-medium">Question</p>
          <h3 style={{ fontFamily: "'Luckiest Guy', 'Fredoka One', sans-serif"}} className="text-[20px] font-normal text-white mt-1 leading-tight">{question.question}</h3>
        </div>


      </header>
      </div>

      {/* Middle: Drop zone */}
      <section className="flex justify-center mb-8">
        <div
          ref={drop}
          role="button"
          tabIndex={0}
          className={`w-[420px] h-[150px] rounded-lg border-4 border-dashed transition-all duration-300 flex items-center justify-center text-xl font-semibold
            ${isOver ? 'border-green-600 bg-yellow-400/50 text-black' : 'border-gray-300 bg-green-900/80 text-white'}`}
          aria-live="polite"
          aria-label="Drop your answer here"
        >
          <div className="text-center px-4">
            <span>{statusText}</span>
            {!answered && <div className="text-xs mt-2 text-green-200/60">Drag an option into the box</div>}
          </div>
        </div>
      </section>

      {/* Bottom: Options grid */}
      <footer>
        <div className="flex flex-wrap justify-center gap-20">
          {question.options.map((opt) => (
            <DraggableOption key={opt.label} label={opt.label} image={opt.image} answered={answered} />
          ))}
        </div>
      </footer>
    </div>
  );
}

/* -------------------------
   Draggable Option Component
   ------------------------- */
function DraggableOption({ label, image, answered }: { label: string; image: string; answered: boolean }) {
  const [{ isDragging }, drag] = useDrag({
    type: 'option',
    item: { label },
    canDrag: !answered,
    collect: (monitor) => ({ isDragging: !!monitor.isDragging() }),
  });

  return (
    <div className="w-[220px] flex-shrink-0 flex justify-center">
      <div
        ref={drag}
        className={`group cursor-move transform w-[350px] transition-all duration-200 rounded-xl overflow-hidden shadow-lg
          ${isDragging ? 'opacity-60 scale-95' : 'hover:scale-[1.03]'}
          bg-green-200/30 p-3 flex flex-col items-center`}
      >
        <div className="w-full h-36 rounded-lg overflow-hidden flex items-center justify-center bg-white/5">
          <img src={image} alt={label} className="w-[200px] h-full object-contain pointer-events-none" />
        </div>

        <div className="mt-3 w-full text-center">
          <span className="text-sm font-semibold text-white block">{label}</span>
        </div>
      </div>
    </div>
  );
}
