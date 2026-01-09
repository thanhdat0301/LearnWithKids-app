"use client";

import { useState, useEffect, useMemo } from "react";
import { VocabularyWord } from "@/lib/api";
import { normalizeMediaUrl } from "@/lib/media-utils";
import SuccessEffect from "./SuccessEffect";
import WrongAnswerEffect from "./WrongAnswerEffect";
import { playSuccessSound, playWrongSound } from "@/lib/exercise-utils";
import {
  Loader2,
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

// --- Types ---
interface LookChooseWordExerciseProps {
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

// --- Helper: Nature Background ---
const NatureBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#81C784]">
    {/* Họa tiết lá cây mờ */}
    <div
      className="absolute inset-0 opacity-10"
      style={{
        backgroundImage: "radial-gradient(#1B5E20 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    ></div>

    {/* Đồi núi layer */}
    <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[#AED581] rounded-t-[50%] scale-150 translate-y-12" />

    {/* Mây */}
    <motion.div
      initial={{ x: -50 }}
      animate={{ x: "110vw" }}
      transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      className="absolute top-10 left-0 text-white/40 text-8xl"
    >
      ☁️
    </motion.div>
  </div>
);

export default function LookChooseWordExercise({
  words,
  onAnswer,
  onComplete,
  onExit,
}: LookChooseWordExerciseProps) {
  // --- Logic Init (Giữ nguyên logic shuffle tốt của bạn) ---
  const [questionQueue, setQuestionQueue] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);

  useEffect(() => {
    if (!words || words.length === 0) return;

    const generated = words.map((word) => {
      const otherWords = words.filter((w) => w.id !== word.id);
      const wrongOptions = [...otherWords];
      // Shuffle wrong options
      for (let i = wrongOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wrongOptions[i], wrongOptions[j]] = [wrongOptions[j], wrongOptions[i]];
      }
      const selectedWrong = wrongOptions.slice(0, 3).map((w) => w.english);

      const options = [word.english, ...selectedWrong];
      // Shuffle options
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }

      return { word, options, correctAnswer: word.english };
    });

    // Shuffle questions
    for (let i = generated.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [generated[i], generated[j]] = [generated[j], generated[i]];
    }

    setQuestionQueue(generated);
    setTotalQuestions(generated.length);
  }, [words]);

  // --- UI State ---
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [resultState, setResultState] = useState<"correct" | "wrong" | null>(
    null
  );
  const [showSuccessEffect, setShowSuccessEffect] = useState(false);
  const [showWrongEffect, setShowWrongEffect] = useState(false);

  const currentQuestion = questionQueue[currentQIndex];

  // --- Handlers ---
  const handleOptionClick = (option: string) => {
    if (resultState || !currentQuestion) return;

    setSelectedOption(option);
    const isCorrect = option === currentQuestion.correctAnswer;
    setResultState(isCorrect ? "correct" : "wrong");

    if (currentQuestion.word.id) onAnswer(currentQuestion.word.id, isCorrect);

    if (isCorrect) {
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

    if (!wasCorrect) {
      // Đẩy xuống cuối hàng đợi nếu sai
      setQuestionQueue((prev) => {
        const next = [...prev];
        const [failed] = next.splice(currentQIndex, 1);
        next.push(failed);
        return next;
      });
    } else {
      if (currentQIndex < questionQueue.length - 1) {
        setCurrentQIndex((prev) => prev + 1);
      } else {
        onComplete();
      }
    }
  };

  if (!currentQuestion) return <LoadingState onExit={onExit} />;

  const progressPct =
    totalQuestions > 0 ? (currentQIndex / totalQuestions) * 100 : 0;

  return (
    <div className="min-h-screen flex flex-col font-rounded overflow-hidden relative select-none bg-[#81C784]">
      <NatureBackground />

      {/* --- Header --- */}
      <header className="relative z-20 px-4 py-6 flex items-center justify-between gap-4">
        <button
          onClick={onExit}
          className="bg-white hover:bg-red-50 text-red-500 p-3 rounded-2xl shadow-sm border-2 border-gray-100 transition-all active:scale-95"
        >
          <ArrowLeft size={28} strokeWidth={3} />
        </button>

        {/* Camera Progress Bar */}
        <div className="flex-1 max-w-md h-5 bg-black/20 rounded-full p-1 border border-white/30 backdrop-blur-sm">
          <motion.div
            className="h-full bg-yellow-400 rounded-full shadow-sm"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 100 }}
          />
        </div>

        <div className="bg-white px-4 py-2 rounded-2xl border-2 border-gray-100 font-[900] text-xl text-[#2E7D32] flex items-center gap-2">
          <Camera size={24} /> {currentQIndex + 1}/{totalQuestions}
        </div>
      </header>

      {/* --- Main Stage --- */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 w-full max-w-4xl mx-auto">
        {/* 1. THE PHOTO (Nhân vật chính) */}
        <div className="mb-8 relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.word.id}
              initial={{ rotate: -10, scale: 0.8, opacity: 0, y: -100 }}
              animate={{ rotate: -3, scale: 1, opacity: 1, y: 0 }}
              exit={{ rotate: 10, x: 200, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              className="relative bg-white p-3 pb-12 rounded-sm shadow-xl transform rotate-[-3deg] border border-gray-200 max-w-xs md:max-w-sm"
            >
              {/* Cái ghim giấy hoặc băng dính */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-8 bg-yellow-200/80 rotate-2 shadow-sm backdrop-blur-sm z-20"></div>

              {/* Khung ảnh */}
              <div className="bg-gray-100 w-64 h-64 md:w-80 md:h-80 flex items-center justify-center overflow-hidden border border-gray-300 shadow-inner">
                {currentQuestion.word.imageUrl ? (
                  <img
                    src={normalizeMediaUrl(currentQuestion.word.imageUrl) || ""}
                    className="w-full h-full object-cover"
                    alt="Quiz Image"
                  />
                ) : (
                  <ImageIcon size={64} className="text-gray-300" />
                )}
              </div>

              {/* Chữ viết tay giả (Caption) */}
              <div className="absolute bottom-2 left-0 w-full text-center">
                <p className="font-handwriting text-gray-400 text-xl font-bold">
                  ???
                </p>
              </div>

              {/* Kết quả đè lên ảnh (Stamp) */}
              {resultState === "correct" && (
                <motion.div
                  initial={{ scale: 2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center bg-green-500/20 z-30"
                >
                  <CheckCircle2
                    size={100}
                    className="text-green-600 drop-shadow-lg"
                  />
                </motion.div>
              )}
              {resultState === "wrong" && (
                <motion.div
                  initial={{ scale: 2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center bg-red-500/20 z-30"
                >
                  <XCircle size={100} className="text-red-600 drop-shadow-lg" />
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 2. THE LABELS (Các lựa chọn) */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-xl">
          <AnimatePresence mode="popLayout">
            {currentQuestion.options.map((option, index) => {
              let status: "idle" | "correct" | "wrong" | "disabled" = "idle";
              if (resultState) {
                if (option === currentQuestion.correctAnswer)
                  status = "correct";
                else if (option === selectedOption && resultState === "wrong")
                  status = "wrong";
                else status = "disabled";
              }

              return (
                <StickerButton
                  key={`${currentQuestion.word.id}-${option}`}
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

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&family=Patrick+Hand&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
        .font-handwriting {
          font-family: "Patrick Hand", cursive;
        }
      `}</style>
    </div>
  );
}

// --- SUB COMPONENT: Sticker Button ---
function StickerButton({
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
  const styles = useMemo(() => {
    switch (status) {
      case "correct":
        return "bg-[#8BC34A] border-[#558B2F] text-white rotate-2 scale-105 z-10 shadow-[0_4px_0_#33691E]";
      case "wrong":
        return "bg-[#EF5350] border-[#C62828] text-white -rotate-2 opacity-90 shadow-[0_4px_0_#B71C1C]";
      case "disabled":
        return "bg-white border-gray-200 text-gray-300 shadow-none scale-95 opacity-60";
      default: // idle
        // Màu ngẫu nhiên nhẹ nhàng cho các sticker
        const colors = [
          "bg-[#FFF9C4] border-[#FBC02D]",
          "bg-[#E1F5FE] border-[#039BE5]",
          "bg-[#F8BBD0] border-[#EC407A]",
          "bg-[#E0F2F1] border-[#00897B]",
        ];
        return `${
          colors[index % 4]
        } text-gray-700 shadow-[0_4px_0_rgba(0,0,0,0.1)] hover:-translate-y-1 hover:shadow-[0_6px_0_rgba(0,0,0,0.15)] active:translate-y-1 active:shadow-none`;
    }
  }, [status, index]);

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      onClick={status === "idle" ? onClick : undefined}
      disabled={status === "disabled"}
      className={clsx(
        "relative w-full p-4 rounded-xl border-b-[4px] border-2 text-center transition-all font-[900] text-xl md:text-2xl tracking-wide",
        styles
      )}
    >
      {text}
    </motion.button>
  );
}

function LoadingState({ onExit }: { onExit: () => void }) {
  return (
    <div className="min-h-screen bg-[#81C784] flex flex-col items-center justify-center text-white font-rounded">
      <Loader2 className="w-16 h-16 animate-spin mb-4" />
      <p className="font-[800] text-xl">Đang rửa ảnh...</p>
    </div>
  );
}
