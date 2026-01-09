"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { VocabularyWord } from "@/lib/api";
import { normalizeMediaUrl, playAudio } from "@/lib/media-utils";
import SuccessEffect from "./SuccessEffect";
import WrongAnswerEffect from "./WrongAnswerEffect";
import { playSuccessSound, playWrongSound } from "@/lib/exercise-utils";
import { Loader2, ArrowLeft, Volume2, RefreshCcw } from "lucide-react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import clsx from "clsx";

// --- TYPES ---
interface ArrangeLettersExerciseProps {
  words: VocabularyWord[];
  onAnswer: (wordId: number, isCorrect: boolean) => void;
  onComplete: () => void;
  onExit: () => void;
}

interface LetterObj {
  id: string;
  char: string;
}

// --- SUB-COMPONENT: TRAIN WAGON (Toa tàu đẹp hơn) ---
const TrainWagon = ({
  letter,
  onClick,
  status = "idle",
  isPlaceholder = false,
}: {
  letter?: LetterObj;
  onClick?: () => void;
  status?: "idle" | "correct" | "wrong";
  isPlaceholder?: boolean;
}) => {
  if (isPlaceholder) {
    return (
      <div className="w-12 h-14 md:w-16 md:h-20 border-2 border-dashed border-white/50 rounded-lg bg-black/5 mx-0.5" />
    );
  }

  const baseColor = status === "wrong" ? "bg-red-500" : "bg-orange-500";
  const borderColor =
    status === "wrong" ? "border-red-700" : "border-orange-700";
  const roofColor = status === "wrong" ? "bg-red-400" : "bg-orange-400";

  return (
    <motion.button
      layoutId={letter?.id}
      onClick={onClick}
      className={clsx(
        "relative w-12 h-14 md:w-16 md:h-20 flex flex-col items-center justify-end pb-1 mx-0.5 group",
        "transition-transform active:scale-95 z-10"
      )}
    >
      {/* Móc nối toa (Connector) */}
      <div className="absolute top-1/2 -right-2 w-3 h-1.5 bg-gray-800 rounded-full z-0" />
      <div className="absolute top-1/2 -left-2 w-3 h-1.5 bg-gray-800 rounded-full z-0" />

      {/* Thân toa tàu */}
      <div
        className={clsx(
          "w-full h-full rounded-lg border-b-4 shadow-md flex items-center justify-center relative overflow-hidden",
          baseColor,
          borderColor,
          status === "wrong" && "animate-shake"
        )}
      >
        {/* Mái toa */}
        <div
          className={clsx(
            "absolute top-0 left-0 w-full h-3 md:h-4 border-b border-black/10",
            roofColor
          )}
        />

        {/* Ký tự */}
        <span className="font-[900] text-2xl md:text-3xl text-white drop-shadow-sm mt-2">
          {letter?.char}
        </span>

        {/* Cửa sổ trang trí */}
        <div className="absolute top-5 left-1 w-2 h-2 bg-white/30 rounded-sm" />
        <div className="absolute top-5 right-1 w-2 h-2 bg-white/30 rounded-sm" />
      </div>

      {/* Bánh xe */}
      <div className="absolute -bottom-1.5 left-1 w-3 h-3 md:w-4 md:h-4 bg-gray-800 rounded-full border-2 border-gray-400 z-10" />
      <div className="absolute -bottom-1.5 right-1 w-3 h-3 md:w-4 md:h-4 bg-gray-800 rounded-full border-2 border-gray-400 z-10" />
    </motion.button>
  );
};

// --- SUB-COMPONENT: LETTER CRATE (Kiện hàng ở bến) ---
const LetterCrate = ({
  letter,
  onClick,
}: {
  letter: LetterObj;
  onClick: () => void;
}) => (
  <motion.button
    layoutId={letter.id}
    onClick={onClick}
    className="relative w-12 h-12 md:w-14 md:h-14 bg-[#FFF8E1] rounded-lg border-b-4 border-[#FFB300] shadow-sm flex items-center justify-center hover:-translate-y-1 transition-transform active:scale-95"
  >
    {/* Họa tiết gỗ */}
    <div className="absolute inset-x-1 top-1 h-px bg-[#FFB300]/30" />
    <div className="absolute inset-x-1 bottom-1 h-px bg-[#FFB300]/30" />
    <span className="font-[900] text-2xl text-[#5D4037]">{letter.char}</span>
  </motion.button>
);

// --- COMPONENT: BACKGROUND ---
const TrainScenery = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#4FC3F7]">
    {/* Đồi núi layer */}
    <div className="absolute bottom-0 left-0 w-full h-1/2 bg-[#AED581] rounded-t-[30%] scale-125 translate-y-10" />

    {/* Đường ray (Compact Height) */}
    <div className="absolute top-[55%] left-0 w-full h-3 bg-[#5D4037] flex items-center justify-around opacity-80">
      {[...Array(30)].map((_, i) => (
        <div
          key={i}
          className="w-4 h-6 bg-[#3E2723] -translate-y-1 rounded-sm"
        />
      ))}
    </div>

    {/* Thanh ray kim loại */}
    <div className="absolute top-[55%] left-0 w-full h-1 bg-gray-300 -translate-y-1.5" />
    <div className="absolute top-[55%] left-0 w-full h-1 bg-gray-300 translate-y-1.5" />

    {/* Mây */}
    <motion.div
      initial={{ x: -50 }}
      animate={{ x: "110vw" }}
      transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      className="absolute top-10 left-0 text-white/50 text-8xl"
    >
      ☁️
    </motion.div>
  </div>
);

// --- MAIN COMPONENT ---
export default function ArrangeLettersExercise({
  words,
  onAnswer,
  onComplete,
  onExit,
}: ArrangeLettersExerciseProps) {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [availableLetters, setAvailableLetters] = useState<LetterObj[]>([]);
  const [placedLetters, setPlacedLetters] = useState<(LetterObj | null)[]>([]);
  const [resultState, setResultState] = useState<"correct" | "wrong" | null>(
    null
  );
  const [score, setScore] = useState(0);
  const [showSuccessEffect, setShowSuccessEffect] = useState(false);
  const [showWrongEffect, setShowWrongEffect] = useState(false);

  const currentWord = useMemo(() => {
    if (!words || words.length === 0) return null;
    return words[currentQIndex]; // Giữ nguyên thứ tự hoặc shuffle ở parent nếu cần
  }, [words, currentQIndex]);

  const initCurrentWord = useCallback(() => {
    if (!currentWord) return;

    const cleanWord = currentWord.english
      .trim()
      .replace(/[^a-zA-Z]/g, "")
      .toUpperCase();
    const letters: LetterObj[] = cleanWord.split("").map((char, index) => ({
      id: `${char}-${index}-${Date.now()}`,
      char: char,
    }));

    setAvailableLetters([...letters].sort(() => Math.random() - 0.5));
    setPlacedLetters(new Array(letters.length).fill(null));
    setResultState(null);

    // 🔥 FIX: Remove auto-play to prevent "user didn't interact" error
    // Audio button is available in UI for manual play
  }, [currentWord]);

  useEffect(() => {
    initCurrentWord();
  }, [initCurrentWord]);

  const handleSelectLetter = (letter: LetterObj) => {
    if (resultState) return;
    const firstEmptyIndex = placedLetters.indexOf(null);
    if (firstEmptyIndex === -1) return;

    setAvailableLetters((prev) => prev.filter((l) => l.id !== letter.id));
    setPlacedLetters((prev) => {
      const next = [...prev];
      next[firstEmptyIndex] = letter;
      return next;
    });
  };

  const handleRemoveLetter = (letter: LetterObj, index: number) => {
    if (resultState) return;
    setPlacedLetters((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    setAvailableLetters((prev) => [...prev, letter]);
  };

  const handleReset = () => {
    if (!currentWord) return;
    const allLetters = [
      ...availableLetters,
      ...placedLetters.filter((l) => l !== null),
    ] as LetterObj[];
    setPlacedLetters(new Array(currentWord.english.trim().length).fill(null));
    setAvailableLetters(allLetters.sort(() => Math.random() - 0.5));
  };

  const handleNext = (wasCorrect: boolean) => {
    setShowSuccessEffect(false);
    if (wasCorrect) {
      if (currentQIndex < (words?.length || 0) - 1) {
        setCurrentQIndex((prev) => prev + 1);
      } else {
        onComplete();
      }
    }
  };

  // 🔥 FIX: Use useCallback to prevent re-creating on every render
  const validateAnswer = useCallback(() => {
    if (!currentWord || resultState) return; // Already processing

    const targetLength = currentWord.english
      .trim()
      .replace(/[^a-zA-Z]/g, "").length;

    // Check if all letters are placed
    const allPlaced =
      placedLetters.every((l) => l !== null) &&
      placedLetters.length === targetLength;

    if (!allPlaced) return; // Not ready yet

    const userAnswer = placedLetters.map((l) => l?.char).join("");
    const correctAnswer = currentWord.english
      .trim()
      .replace(/[^a-zA-Z]/g, "")
      .toUpperCase();

    if (userAnswer === correctAnswer) {
      // ✅ CORRECT ANSWER
      setResultState("correct");
      setScore((s) => s + 1);
      playSuccessSound();
      setShowSuccessEffect(true);
      setTimeout(() => {
        setShowSuccessEffect(false);
        if (currentQIndex < (words?.length || 0) - 1) {
          setCurrentQIndex((prev) => prev + 1);
        } else {
          onComplete();
        }
      }, 1500);
    } else {
      // ❌ WRONG ANSWER
      setResultState("wrong");
      playWrongSound();
      setShowWrongEffect(true);

      // Reset after showing effect
      setTimeout(() => {
        setShowWrongEffect(false);

        // Move wrong letters back to available pool
        const allLetters = [
          ...availableLetters,
          ...placedLetters.filter((l) => l !== null),
        ] as LetterObj[];

        setPlacedLetters(new Array(targetLength).fill(null));
        setAvailableLetters(allLetters.sort(() => Math.random() - 0.5));
        setResultState(null);
      }, 2000);
    }
  }, [
    currentWord,
    placedLetters,
    resultState,
    availableLetters,
    currentQIndex,
    words,
    onComplete,
  ]);

  // Trigger validation when placedLetters changes
  useEffect(() => {
    validateAnswer();
  }, [validateAnswer]);

  if (!currentWord)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#4FC3F7]">
        <Loader2 className="animate-spin text-white w-10 h-10" />
      </div>
    );

  const progressPct = (currentQIndex / words.length) * 100;

  return (
    <div className="min-h-screen flex flex-col font-rounded overflow-hidden relative select-none bg-[#4FC3F7]">
      <TrainScenery />

      {/* --- HEADER (Compact) --- */}
      <header className="relative z-20 px-4 py-3 flex items-center justify-between gap-4">
        <button
          onClick={onExit}
          className="bg-white hover:bg-red-50 text-red-500 p-2 rounded-xl shadow-sm border-2 border-gray-100 transition-all active:scale-95"
        >
          <ArrowLeft size={24} strokeWidth={3} />
        </button>

        <div className="flex-1 max-w-xs h-4 bg-black/10 rounded-full p-0.5 border border-white/40">
          <motion.div
            className="h-full bg-yellow-400 rounded-full shadow-sm"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 100 }}
          />
        </div>

        <div className="bg-white px-3 py-1.5 rounded-xl border-2 border-gray-100 font-[900] text-lg text-[#0277BD]">
          {score} <span className="text-yellow-500">★</span>
        </div>
      </header>

      {/* --- MAIN AREA --- */}
      <main className="flex-1 flex flex-col items-center p-2 relative z-10 w-full max-w-4xl mx-auto">
        {/* 1. ẢNH GỢI Ý (Đứng thẳng + Icon ở giữa đáy) */}
        <div className="mb-4 mt-2 relative z-20">
          <motion.div
            key={currentWord.id}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-3 rounded-2xl shadow-lg border-[4px] border-white max-w-[180px] aspect-square flex items-center justify-center relative"
          >
            <img
              src={normalizeMediaUrl(currentWord.imageUrl) || ""}
              className="max-w-full max-h-full object-contain rounded-lg"
              alt="hint"
            />

            {/* Nút Loa: Chính giữa, phía dưới, chờm ra ngoài một chút */}
            <button
              onClick={() =>
                currentWord.audioUrl && playAudio(currentWord.audioUrl)
              }
              className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-[#FFCA28] hover:bg-[#FFC107] p-2.5 rounded-full shadow-md border-4 border-white transition-transform active:scale-95"
            >
              <Volume2 size={20} className="text-white" fill="currentColor" />
            </button>
          </motion.div>
        </div>

        {/* 2. ĐOÀN TÀU (Compact Layout) */}
        <div className="w-full flex justify-center items-end h-28 mb-4 relative">
          <LayoutGroup>
            <div className="flex items-end justify-center">
              {/* Các toa tàu (Fill from Left) */}
              <div className="flex items-end mx-1">
                {placedLetters.map((letter, index) => (
                  <TrainWagon
                    key={`slot-${index}`}
                    letter={letter || undefined}
                    isPlaceholder={!letter}
                    status={resultState === "wrong" ? "wrong" : "idle"}
                    onClick={() => letter && handleRemoveLetter(letter, index)}
                  />
                ))}
              </div>

              {/* Đầu tàu (Locomotive) - Đặt bên PHẢI, Quay mặt sang PHẢI (Dẫn đầu) */}
              <div className="relative z-20 ml-1 flex flex-col items-center animate-bounce-slow">
                <div className="text-6xl md:text-7xl filter drop-shadow-xl transform -scale-x-100">
                  🚂
                </div>
              </div>
            </div>
          </LayoutGroup>
        </div>

        {/* 3. BẾN TÀU (Compact) */}
        <div className="w-full max-w-2xl bg-white/40 backdrop-blur-xl rounded-t-[2rem] p-4 pb-8 mt-auto border-t-4 border-white/50 shadow-lg">
          <div className="flex justify-between items-center mb-4 px-2">
            <p className="text-[#01579B] font-[800] text-sm uppercase drop-shadow-sm">
              Xếp chữ lên tàu nào!
            </p>
            <button
              onClick={handleReset}
              className="p-2 bg-white rounded-full shadow-sm hover:bg-blue-50 text-gray-400 transition-colors"
            >
              <RefreshCcw size={18} />
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-2 min-h-[60px]">
            <LayoutGroup>
              {availableLetters.map((letter) => (
                <LetterCrate
                  key={letter.id}
                  letter={letter}
                  onClick={() => handleSelectLetter(letter)}
                />
              ))}
            </LayoutGroup>
          </div>
        </div>
      </main>

      <SuccessEffect show={showSuccessEffect} />
      <WrongAnswerEffect show={showWrongEffect} />

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
        .animate-bounce-slow {
          animation: bounce 2s infinite;
        }
      `}</style>
    </div>
  );
}
