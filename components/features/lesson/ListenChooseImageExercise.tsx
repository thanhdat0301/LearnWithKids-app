"use client";

import { useState, useCallback } from "react";
import { VocabularyWord } from "@/lib/api";
import { playAudio } from "@/lib/media-utils";
import SuccessEffect from "./SuccessEffect";
import WrongAnswerEffect from "./WrongAnswerEffect";
import { playSuccessSound, playWrongSound } from "@/lib/exercise-utils";
import { Loader2, Volume2, LogOut, Star, Cloud } from "lucide-react"; // Import Cloud
import { motion, AnimatePresence } from "framer-motion";
import { OptionCard } from "./OptionCard";

// --- Helper: Dancing Notes (FIXED HYDRATION) ---
const DancingNotes = ({ isPlaying }: { isPlaying: boolean }) => {
  if (!isPlaying) return null;
  const colors = [
    "text-pink-500",
    "text-yellow-400",
    "text-blue-500",
    "text-green-500",
    "text-purple-500",
  ];
  const symbols = ["♪", "♫", "♬", "♩"];

  // FIX: Dùng mảng cố định thay vì Math.random() để tránh lỗi Hydration
  const noteAnimations = [
    { y: -120, x: -80, rotate: -30 },
    { y: -140, x: 60, rotate: 20 },
    { y: -135, x: -50, rotate: -15 },
    { y: -150, x: 70, rotate: 35 },
    { y: -125, x: -60, rotate: -25 },
    { y: -145, x: 80, rotate: 40 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible flex items-center justify-center z-0">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
          animate={{
            opacity: [0, 1, 0],
            y: noteAnimations[i].y,
            x: noteAnimations[i].x,
            scale: [0.5, 1.5, 1],
            rotate: noteAnimations[i].rotate,
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeOut",
          }}
          className={`absolute text-6xl font-black drop-shadow-md ${
            colors[i % colors.length]
          }`}
        >
          {symbols[i % symbols.length]}
        </motion.div>
      ))}
    </div>
  );
};

// --- Helper: Background Clouds (FIXED VISUALS) ---
// Dùng SVG thay vì Text Emoji để đồng bộ giao diện
const MovingClouds = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
    <motion.div
      initial={{ x: "-10%" }}
      animate={{ x: "110%" }}
      transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
      className="absolute top-[5%] left-0 text-white opacity-80"
    >
      <Cloud size={160} fill="currentColor" strokeWidth={0} />
    </motion.div>
    <motion.div
      initial={{ x: "-10%" }}
      animate={{ x: "110%" }}
      transition={{ duration: 60, repeat: Infinity, ease: "linear", delay: 15 }}
      className="absolute top-[25%] left-0 text-white opacity-60"
    >
      <Cloud size={100} fill="currentColor" strokeWidth={0} />
    </motion.div>
  </div>
);

interface ListenChooseImageExerciseProps {
  words: VocabularyWord[];
  onAnswer: (wordId: number, isCorrect: boolean) => void;
  onComplete: () => void;
  onExit: () => void;
}

interface Question {
  word: VocabularyWord;
  options: VocabularyWord[];
  attemptCount: number;
  id: string;
}

export default function ListenChooseImageExercise({
  words,
  onAnswer,
  onComplete,
  onExit,
}: ListenChooseImageExerciseProps) {
  // --- State ---
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedWordId, setSelectedWordId] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultState, setResultState] = useState<"correct" | "wrong" | null>(
    null
  );
  const [score, setScore] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showSuccessEffect, setShowSuccessEffect] = useState(false);
  const [showWrongEffect, setShowWrongEffect] = useState(false);

  // --- Data Init (FIX: Use useState initializer instead of useMemo to avoid impure functions) ---
  const [questionQueue, setQuestionQueue] = useState<Question[]>(() => {
    if (!words || words.length === 0) return [];

    // Generate questions with shuffled options (safe in useState initializer)
    const questions = words.map((word, wordIndex) => {
      const otherWords = words.filter((w) => w.id !== word.id);
      const wrongOptions = otherWords
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [word, ...wrongOptions].sort(() => Math.random() - 0.5);
      return {
        word,
        options,
        attemptCount: 0,
        id: `${word.id}-${wordIndex}`, // Use index instead of Date.now()
      };
    });

    // Shuffle questions
    return questions.sort(() => Math.random() - 0.5);
  });

  const initialQuestions = questionQueue; // For progress calculation
  const currentQuestion = questionQueue[currentQIndex];

  // --- Audio ---
  const handlePlayAudio = useCallback(() => {
    if (currentQuestion?.word.audioUrl) {
      setIsPlayingAudio(true);
      playAudio(currentQuestion.word.audioUrl);
      setTimeout(() => setIsPlayingAudio(false), 2000);
    }
  }, [currentQuestion]);

  // --- Handlers ---
  const handleAnswer = (selectedOption: VocabularyWord) => {
    if (isProcessing || resultState || !currentQuestion) return;
    if (!selectedOption.id || !currentQuestion.word.id) return; // Guard against undefined IDs

    setIsProcessing(true);
    setSelectedWordId(selectedOption.id);
    const isCorrect = selectedOption.id === currentQuestion.word.id;

    onAnswer(currentQuestion.word.id, isCorrect);

    if (isCorrect) {
      setResultState("correct");
      setScore((s) => s + 1);
      playSuccessSound();
      setShowSuccessEffect(true);
      setTimeout(() => handleNext(true), 1500);
    } else {
      setResultState("wrong");
      playWrongSound();
      setShowWrongEffect(true);
      setTimeout(() => {
        setShowWrongEffect(false);
        setResultState(null);
        setSelectedWordId(null);
        handleNext(false);
      }, 2000);
    }
  };

  const handleNext = (wasCorrect: boolean) => {
    setShowSuccessEffect(false);
    if (wasCorrect) {
      if (currentQIndex < questionQueue.length - 1) {
        setCurrentQIndex((prev) => prev + 1);
        setResultState(null);
        setSelectedWordId(null);
        setIsProcessing(false);
      } else {
        onComplete();
      }
    } else {
      setQuestionQueue((prev) => {
        const current = prev[currentQIndex];
        const nextQueue = [...prev];
        nextQueue.splice(currentQIndex, 1);

        // FIX: Chỉ dùng Date.now() khi user click (client-side), an toàn.
        const retryId = `${current.word.id}-retry-${Date.now()}`;

        nextQueue.push({
          ...current,
          attemptCount: current.attemptCount + 1,
          id: retryId,
        });
        return nextQueue;
      });
      setIsProcessing(false);
    }
  };

  if (!currentQuestion) return <LoadingState />;

  const progressPct = (score / initialQuestions.length) * 100;

  return (
    <div className="min-h-screen bg-[#87CEEB] flex flex-col font-rounded overflow-hidden relative selection:bg-none">
      {/* Background */}
      <MovingClouds />

      {/* Floating Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 flex justify-between items-start pointer-events-none">
        <button
          onClick={onExit}
          className="pointer-events-auto bg-white hover:bg-red-50 text-red-500 p-3 rounded-2xl shadow-[0_4px_0_#e5e7eb] border-2 border-gray-100 transition-all active:shadow-none active:translate-y-1 active:border-b-2"
        >
          <LogOut size={28} strokeWidth={3} />
        </button>

        <div className="pointer-events-auto flex flex-col items-end gap-3">
          {/* Score Bubble */}
          <div className="bg-white px-5 py-2 rounded-full shadow-[0_4px_0_rgba(0,0,0,0.05)] border-2 border-yellow-200 flex items-center gap-2 transform rotate-2">
            <span className="text-3xl font-[900] text-yellow-500">{score}</span>
            <Star size={28} fill="#FCD34D" stroke="#F59E0B" strokeWidth={2} />
          </div>

          {/* Progress Bar */}
          <div className="w-40 h-5 bg-black/10 rounded-full p-1 backdrop-blur-sm border border-white/30">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progressPct, 100)}%` }}
              className="h-full bg-gradient-to-r from-green-400 to-green-300 rounded-full shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <main className="flex-1 flex flex-col relative z-10 w-full max-w-5xl mx-auto pt-24 pb-4">
        {/* --- SPEAKER SECTION - Centered Design --- */}
        <div className="flex-1 flex items-center justify-center w-full px-4">
          <div className="flex flex-col items-center justify-center">
            <div
              className="relative group cursor-pointer flex flex-col items-center"
              onClick={handlePlayAudio}
            >
              {/* Dancing Notes Container */}
              <div className="relative">
                <DancingNotes isPlaying={isPlayingAudio} />

                {/* Speaker Button - Perfectly Centered */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  // UX FIX: Idle Animation (Breathing)
                  animate={
                    isPlayingAudio
                      ? { scale: [1, 1.1, 1], rotate: [0, -3, 3, 0] }
                      : { scale: [1, 1.02, 1] } // Breathing effect when idle
                  }
                  transition={
                    isPlayingAudio
                      ? { duration: 0.5 }
                      : { duration: 2, repeat: Infinity }
                  }
                  className={`
                    relative z-10 w-32 h-32 md:w-40 md:h-40 rounded-full 
                    flex items-center justify-center text-white
                    shadow-[0_8px_0_rgba(0,0,0,0.15)] border-[6px] border-dashed
                    transition-all duration-300
                    ${
                      isPlayingAudio
                        ? "bg-[#FFB74D] border-white/60" // Orange when active
                        : "bg-[#4FC3F7] border-white/40 hover:bg-[#29B6F6]" // Blue when idle
                    }
                  `}
                >
                  <Volume2
                    size={60}
                    strokeWidth={3}
                    className={`drop-shadow-sm ${
                      isPlayingAudio ? "text-white animate-pulse" : "text-white"
                    }`}
                  />
                </motion.button>
              </div>

              {/* Label - Perfectly Aligned Below Speaker */}
              <motion.div
                layout
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="mt-6 bg-white/90 backdrop-blur px-8 py-3 rounded-full shadow-sm 
                  text-[#0277BD] border-b-4 border-[#B3E5FC] min-w-[240px] text-center"
              >
                <span className="font-[800] text-xl tracking-wide leading-none pb-0.5 block">
                  {isPlayingAudio ? "Đang phát..." : "Bấm vào Loa để nghe"}
                </span>
              </motion.div>
            </div>
          </div>
        </div>

        {/* --- GAME BOARD --- */}
        <div className="w-full px-4 pb-8 mt-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              // Yellow board container
              className="bg-[#FFF9C4] rounded-[2.5rem] p-4 md:p-6 shadow-[0_8px_0_#FBC02D] border-4 border-white relative mx-auto max-w-4xl"
            >
              {/* Corner Screws */}
              <div className="absolute top-4 left-4 w-3 h-3 bg-[#F9A825] rounded-full opacity-40"></div>
              <div className="absolute top-4 right-4 w-3 h-3 bg-[#F9A825] rounded-full opacity-40"></div>
              <div className="absolute bottom-4 left-4 w-3 h-3 bg-[#F9A825] rounded-full opacity-40"></div>
              <div className="absolute bottom-4 right-4 w-3 h-3 bg-[#F9A825] rounded-full opacity-40"></div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 relative z-10">
                {currentQuestion.options.map((option, index) => {
                  let status: "idle" | "correct" | "wrong" | "disabled" =
                    "idle";
                  if (resultState) {
                    if (option.id === currentQuestion.word.id)
                      status = "correct";
                    else if (
                      option.id === selectedWordId &&
                      resultState === "wrong"
                    )
                      status = "wrong";
                    else status = "disabled";
                  }

                  return (
                    <OptionCard
                      key={option.id}
                      text={option.english}
                      image={option.imageUrl}
                      index={index}
                      status={status}
                      onClick={() => handleAnswer(option)}
                    />
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <SuccessEffect show={showSuccessEffect} />
      <WrongAnswerEffect show={showWrongEffect} />

      {/* Global Font Styles */}
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
      `}</style>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="min-h-screen bg-[#87CEEB] flex flex-col items-center justify-center text-white font-rounded">
      <div className="bg-white p-6 rounded-3xl shadow-xl flex flex-col items-center animate-bounce">
        <Loader2 className="w-12 h-12 animate-spin mb-4 text-[#4FC3F7]" />
        <p className="font-[800] text-xl text-[#0277BD]">
          Đang tải trò chơi...
        </p>
      </div>
    </div>
  );
}
