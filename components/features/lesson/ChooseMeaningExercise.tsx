"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { VocabularyWord } from "@/lib/api";
import SuccessEffect from "./SuccessEffect";
import WrongAnswerEffect from "./WrongAnswerEffect";
import { playSuccessSound, playWrongSound } from "@/lib/exercise-utils";
import { Loader2, ArrowLeft, Gem } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

// --- Types ---
interface ChooseMeaningExerciseProps {
  words: VocabularyWord[];
  onAnswer: (wordId: number, isCorrect: boolean) => void;
  onComplete: () => void;
  onExit: () => void;
}

interface Question {
  word: VocabularyWord;
  options: string[];
  correctAnswer: string;
}

interface GameState {
  questions: Question[];
  currentQuestionIndex: number;
  score: number;
}

// --- Helper: Background Jungle ---
const JungleBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#4CAF50]">
    {/* Bụi cây layer xa */}
    <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#388E3C] rounded-t-[100%] scale-150 translate-y-1/4" />

    {/* Dây leo trang trí */}
    <div className="absolute top-0 left-10 h-64 w-2 bg-[#1B5E20] rounded-b-full opacity-60" />
    <div className="absolute top-0 right-20 h-40 w-2 bg-[#1B5E20] rounded-b-full opacity-60" />

    {/* Ánh sáng xuyên qua tán cây */}
    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-yellow-300/20 to-transparent" />
  </div>
);

export default function ChooseMeaningExercise({
  words,
  onAnswer,
  onComplete,
  onExit,
}: ChooseMeaningExerciseProps) {
  // --- 1. Init Logic (Giữ nguyên logic Lazy Init thông minh của bạn) ---
  const calculateInitialState = (inputWords: VocabularyWord[]): GameState => {
    if (!inputWords || inputWords.length === 0) {
      return { questions: [], currentQuestionIndex: 0, score: 0 };
    }

    if (typeof window !== "undefined") {
      const savedState = localStorage.getItem("exercise-choose-meaning-state");
      if (savedState) {
        try {
          const parsed = JSON.parse(savedState);
          if (
            parsed.questions?.length === inputWords.length &&
            parsed.currentQuestionIndex < parsed.questions.length
          ) {
            return {
              questions: parsed.questions,
              currentQuestionIndex: parsed.currentQuestionIndex,
              score: parsed.score || 0,
            };
          }
        } catch (e) {}
      }
    }

    const generatedQuestions = inputWords.map((word) => {
      const otherWords = inputWords.filter((w) => w.id !== word.id);
      const wrongOptions = otherWords
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((w) => w.vietnamese);
      const options = [word.vietnamese, ...wrongOptions].sort(
        () => Math.random() - 0.5
      );
      return { word, options, correctAnswer: word.vietnamese };
    });

    return {
      questions: generatedQuestions.sort(() => Math.random() - 0.5),
      currentQuestionIndex: 0,
      score: 0,
    };
  };

  const [gameState, setGameState] = useState<GameState>(() =>
    calculateInitialState(words)
  );

  // UI State
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [resultState, setResultState] = useState<"correct" | "wrong" | null>(
    null
  );
  const [showSuccessEffect, setShowSuccessEffect] = useState(false);
  const [showWrongEffect, setShowWrongEffect] = useState(false);

  // Sync props change
  const prevWordsRef = useRef(words);
  useEffect(() => {
    if (prevWordsRef.current !== words) {
      prevWordsRef.current = words;
      setGameState(calculateInitialState(words));
      setSelectedOption(null);
      setResultState(null);
    }
  }, [words]);

  // Persist State
  useEffect(() => {
    if (gameState.questions.length > 0) {
      localStorage.setItem(
        "exercise-choose-meaning-state",
        JSON.stringify(gameState)
      );
    }
  }, [gameState]);

  const { questions, currentQuestionIndex, score } = gameState;
  const currentQuestion = questions[currentQuestionIndex];

  // --- Handlers ---
  const handleOptionClick = (option: string) => {
    if (resultState) return;

    setSelectedOption(option);
    const isCorrect = option === currentQuestion.correctAnswer;
    setResultState(isCorrect ? "correct" : "wrong");

    if (currentQuestion.word.id) {
      onAnswer(currentQuestion.word.id, isCorrect);
    }

    if (isCorrect) {
      setGameState((prev) => ({ ...prev, score: prev.score + 1 }));
      setShowSuccessEffect(true);
      playSuccessSound();
      setTimeout(() => {
        setShowSuccessEffect(false);
        handleNext(true);
      }, 1500);
    } else {
      setShowWrongEffect(true);
      playWrongSound();
      setTimeout(() => {
        setShowWrongEffect(false);
        handleNext(false);
      }, 2000);
    }
  };

  const handleNext = (wasCorrect: boolean) => {
    setResultState(null);
    setSelectedOption(null);

    setGameState((prev) => {
      const newQuestions = [...prev.questions];
      let newIndex = prev.currentQuestionIndex;

      if (!wasCorrect) {
        const [failedQuestion] = newQuestions.splice(
          prev.currentQuestionIndex,
          1
        );
        newQuestions.push(failedQuestion);
      } else {
        newIndex = prev.currentQuestionIndex + 1;
      }

      if (wasCorrect && newIndex >= newQuestions.length) {
        localStorage.removeItem("exercise-choose-meaning-state");
        setTimeout(onComplete, 0);
        return prev;
      }

      return {
        ...prev,
        questions: newQuestions,
        currentQuestionIndex: newIndex,
      };
    });
  };

  if (!currentQuestion) return <LoadingState onExit={onExit} />;

  const progressPct = (currentQuestionIndex / questions.length) * 100;

  return (
    <div className="min-h-screen flex flex-col font-rounded overflow-hidden relative select-none bg-[#4CAF50]">
      <JungleBackground />

      {/* --- Header --- */}
      <header className="relative z-20 px-4 py-4 pt-6 flex items-center justify-between gap-4">
        <button
          onClick={onExit}
          className="bg-white hover:bg-red-50 text-red-500 p-3 rounded-2xl shadow-[0_4px_0_#e5e7eb] border-2 border-gray-100 active:translate-y-1 active:shadow-none transition-all"
        >
          <ArrowLeft size={28} strokeWidth={3} />
        </button>

        {/* Stone Progress Bar */}
        <div className="flex-1 max-w-md h-8 bg-black/20 rounded-full p-1.5 backdrop-blur-sm border-2 border-white/20">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full shadow-sm relative overflow-hidden"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 100 }}
          />
        </div>

        <div className="bg-white px-5 py-2 rounded-2xl shadow-[0_4px_0_#e5e7eb] border-2 border-gray-100 font-[900] text-xl text-[#2E7D32]">
          {score} <span className="text-yellow-500">★</span>
        </div>
      </header>

      {/* --- Main Game Area --- */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 w-full max-w-4xl mx-auto">
        {/* Question Board (Bảng Gỗ) */}
        <div className="relative w-full mb-8">
          <motion.div
            key={currentQuestion.word.id} // Re-animate on new question
            initial={{ scale: 0.8, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-[#FFECB3] border-[6px] border-[#FFCA28] rounded-[2rem] p-8 text-center shadow-[0_10px_0_rgba(0,0,0,0.2)] relative"
          >
            {/* Đinh ốc trang trí */}
            <div className="absolute top-3 left-3 w-3 h-3 bg-[#FF6F00] rounded-full opacity-50" />
            <div className="absolute top-3 right-3 w-3 h-3 bg-[#FF6F00] rounded-full opacity-50" />

            <p className="text-[#FF6F00] font-[800] uppercase tracking-widest text-sm mb-2">
              Tìm nghĩa tiếng Việt của
            </p>
            <h2 className="text-5xl md:text-7xl font-[900] text-[#3E2723] tracking-tight drop-shadow-sm">
              {currentQuestion.word.english}
            </h2>
          </motion.div>
        </div>

        {/* Options Grid (Hòm kho báu) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <AnimatePresence mode="wait">
            {currentQuestion.options.map((option, index) => {
              // Logic xác định trạng thái
              let status: "idle" | "correct" | "wrong" | "disabled" = "idle";
              if (resultState) {
                if (option === currentQuestion.correctAnswer)
                  status = "correct";
                else if (option === selectedOption && resultState === "wrong")
                  status = "wrong";
                else status = "disabled";
              }

              return (
                <OptionButton
                  key={`${currentQuestion.word.id}-${index}`}
                  text={option}
                  index={index}
                  status={status}
                  onClick={() => handleOptionClick(option)}
                />
              );
            })}
          </AnimatePresence>
        </div>
      </main>

      <SuccessEffect show={showSuccessEffect} />
      <WrongAnswerEffect show={showWrongEffect} />

      {/* Global Font */}
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
      `}</style>
    </div>
  );
}

// --- SUB COMPONENT: Option Button (The "Stone Tablet") ---
function OptionButton({
  text,
  index,
  status,
  onClick,
}: {
  text: string;
  index: number;
  status: "idle" | "correct" | "wrong" | "disabled";
  onClick: () => void;
}) {
  // Style config based on status
  const styles = useMemo(() => {
    switch (status) {
      case "correct":
        return "bg-[#66BB6A] border-[#2E7D32] text-white ring-4 ring-[#A5D6A7] z-10";
      case "wrong":
        return "bg-[#EF5350] border-[#B71C1C] text-white opacity-80";
      case "disabled":
        return "bg-[#E0E0E0] border-[#9E9E9E] text-gray-400 opacity-60";
      default: // idle
        return "bg-white border-[#BDBDBD] text-[#424242] hover:bg-[#F5F5F5] hover:border-[#9E9E9E] hover:scale-[1.02]";
    }
  }, [status]);

  const variants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        type: "spring",
        stiffness: 300,
        damping: 20,
      },
    }),
    correct: { scale: 1.05, transition: { type: "spring", stiffness: 500 } },
    wrong: { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.4 } },
  };

  return (
    <motion.button
      custom={index}
      initial="hidden"
      animate={status === "idle" ? "visible" : status}
      variants={variants}
      onClick={status === "idle" ? onClick : undefined}
      disabled={status === "disabled"}
      className={clsx(
        "relative w-full p-6 rounded-2xl border-b-[6px] text-left transition-all shadow-md active:border-b-0 active:translate-y-1.5 flex items-center gap-4 group",
        styles
      )}
    >
      {/* Icon viên ngọc/ký tự đại diện */}
      <div
        className={clsx(
          "w-12 h-12 rounded-full flex items-center justify-center font-[900] text-xl shadow-inner border-2 border-black/5",
          status === "correct"
            ? "bg-white text-[#2E7D32]"
            : status === "wrong"
            ? "bg-white text-[#B71C1C]"
            : "bg-[#EEEEEE] text-[#757575] group-hover:bg-[#E0E0E0]"
        )}
      >
        {status === "correct"
          ? "✓"
          : status === "wrong"
          ? "✕"
          : String.fromCharCode(65 + index)}
      </div>

      <span className="text-xl md:text-2xl font-[800] leading-tight flex-1">
        {text}
      </span>
    </motion.button>
  );
}

function LoadingState({ onExit }: { onExit: () => void }) {
  return (
    <div className="min-h-screen bg-[#4CAF50] flex flex-col items-center justify-center text-white font-rounded">
      <Loader2 className="w-16 h-16 animate-spin mb-4 text-[#A5D6A7]" />
      <p className="font-[800] text-xl">Đang tải bài tập...</p>
      <button
        onClick={onExit}
        className="mt-8 opacity-70 hover:opacity-100 underline font-bold"
      >
        Quay lại
      </button>
    </div>
  );
}
