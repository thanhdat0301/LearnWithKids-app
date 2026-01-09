"use client";

import { useState, useEffect, useRef } from "react";
import { VocabularyWord, apiClient } from "@/lib/api";
import { normalizeMediaUrl, playAudio } from "@/lib/media-utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Volume2,
  RotateCw,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Trees,
} from "lucide-react";
import clsx from "clsx";

// --- Helper: Forest Background ---
// Tạo không gian rừng cây để thẻ bài "đậu" vào
const ForestBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
    {/* Đồi cỏ phía sau */}
    <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[#81C784] rounded-t-[50%] scale-150 translate-y-20"></div>

    {/* Mây trôi */}
    <motion.div
      initial={{ x: -100 }}
      animate={{ x: "120vw" }}
      transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      className="absolute top-20 left-0 text-white/40 text-8xl"
    >
      ☁️
    </motion.div>

    {/* Cây cối trang trí */}
    <div className="absolute bottom-10 left-10 text-[#2E7D32]/20 transform -scale-x-100">
      <Trees size={180} strokeWidth={1} fill="currentColor" />
    </div>
    <div className="absolute bottom-20 right-5 text-[#2E7D32]/20">
      <Trees size={120} strokeWidth={1} fill="currentColor" />
    </div>
  </div>
);

interface FlashcardLearningProps {
  words: VocabularyWord[];
  sessionId?: string | null;
  onComplete: () => void;
  onExit: () => void;
}

export default function FlashcardLearning({
  words,
  sessionId,
  onComplete,
  onExit,
}: FlashcardLearningProps) {
  // State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewedCards, setViewedCards] = useState<Set<number>>(new Set());

  const currentWord = words[currentIndex];
  // Progress bar logic
  const progressPct = ((currentIndex + 1) / words.length) * 100;

  // Logic Audio & Tracking (Giữ nguyên logic tốt cũ của bạn)
  useEffect(() => {
    if (
      isFlipped &&
      currentWord.id &&
      sessionId &&
      !viewedCards.has(currentWord.id)
    ) {
      setViewedCards((prev) => new Set(prev).add(currentWord.id!));
      apiClient
        .submitFlashcard({
          sessionId: Number(sessionId),
          wordId: currentWord.id,
          viewed: true,
        })
        .catch(() => {});
    }
  }, [isFlipped, currentWord.id, sessionId, viewedCards]);

  useEffect(() => {
    if (isFlipped && currentWord.audioUrl) {
      playAudio(currentWord.audioUrl);
    }
  }, [isFlipped, currentWord.audioUrl, currentIndex]);

  useEffect(() => {
    setIsFlipped(false);
  }, [currentIndex]);

  const handlePlayAudio = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (currentWord.audioUrl) playAudio(currentWord.audioUrl);
  };

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#AED581] flex flex-col font-rounded overflow-hidden relative select-none">
      <ForestBackground />

      {/* --- HEADER (Floating Bubble Style - Đồng bộ với màn hình Game) --- */}
      <header className="relative z-20 px-4 py-4 pt-6 flex items-center justify-between gap-4">
        <button
          onClick={onExit}
          className="bg-white hover:bg-red-50 text-red-500 p-3 rounded-2xl shadow-[0_4px_0_#e5e7eb] border-2 border-gray-100 active:translate-y-1 active:shadow-none transition-all"
        >
          <ArrowLeft size={28} strokeWidth={3} />
        </button>

        {/* Progress Bar Container */}
        <div className="flex-1 max-w-md bg-black/10 rounded-full h-8 p-1.5 backdrop-blur-sm border-2 border-white/30">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full shadow-sm relative overflow-hidden"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 100 }}
          >
            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
          </motion.div>
        </div>

        <div className="bg-white px-5 py-2 rounded-2xl shadow-[0_4px_0_#e5e7eb] border-2 border-gray-100 font-[900] text-xl text-[#2E7D32]">
          {currentIndex + 1} / {words.length}
        </div>
      </header>

      {/* --- MAIN STAGE --- */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 w-full max-w-5xl mx-auto perspective-1000">
        {/* Card Container - Giới hạn kích thước để không bị quá to trên PC nhưng vừa vặn trên Tablet */}
        <div className="relative w-full max-w-md aspect-[3/4] md:aspect-[4/3] mb-6">
          <motion.div
            className="w-full h-full relative cursor-pointer"
            initial={false}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{
              duration: 0.6,
              type: "spring",
              stiffness: 260,
              damping: 20,
            }}
            style={{ transformStyle: "preserve-3d" }}
            onClick={() => setIsFlipped(!isFlipped)}
          >
            {/* === FRONT SIDE (Ảnh + Tiếng Anh) === */}
            <div
              className="absolute inset-0 w-full h-full bg-white rounded-[2.5rem] shadow-[0_12px_0_rgba(0,0,0,0.1)] border-[6px] border-white overflow-hidden backface-hidden flex flex-col"
              style={{ backfaceVisibility: "hidden" }}
            >
              {/* Image Area - Cải thiện hiển thị ảnh */}
              <div className="flex-[3] bg-gradient-to-br from-[#E8F5E9] to-[#C8E6C9] relative flex items-center justify-center p-4 border-b-4 border-dashed border-[#A5D6A7] rounded-t-[2rem] overflow-hidden">
                {currentWord.imageUrl ? (
                  <motion.div
                    className="relative w-full h-full flex items-center justify-center"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {/* Glow Effect Background */}
                    <div className="absolute inset-0 bg-gradient-radial from-white/80 via-white/40 to-transparent blur-2xl"></div>

                    {/* Image Container với aspect ratio tốt hơn */}
                    <div className="relative w-full h-full flex items-center justify-center p-2">
                      <img
                        src={normalizeMediaUrl(currentWord.imageUrl) || ""}
                        alt={currentWord.english}
                        className="relative max-w-full max-h-full object-contain drop-shadow-2xl z-10 rounded-2xl"
                        style={{
                          filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.2))",
                        }}
                        draggable={false}
                      />
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-9xl animate-bounce">🎨</div>
                )}

                {/* Hint Bubble (Nút lật) */}
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute top-4 right-4 bg-white text-[#4CAF50] p-2 rounded-full shadow-md border-2 border-[#C8E6C9]"
                >
                  <RotateCw size={24} strokeWidth={3} />
                </motion.div>
              </div>

              {/* Content Area */}
              <div className="flex-[2] flex flex-col items-center justify-center bg-white relative rounded-b-[2rem] gap-3">
                <h2 className="text-5xl md:text-6xl font-[900] text-[#2E7D32] tracking-tight drop-shadow-sm">
                  {currentWord.english}
                </h2>

                {/* Play Button - Button nổi bật */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePlayAudio}
                  className="flex items-center gap-2 bg-[#F1F8E9] hover:bg-[#DCEDC8] text-[#558B2F] px-6 py-2.5 rounded-xl font-[800] text-lg transition-colors border-b-4 border-[#C5E1A5] active:border-b-0 active:translate-y-1"
                >
                  <Volume2 size={24} strokeWidth={3} />
                  <span>Nghe</span>
                </motion.button>
              </div>
            </div>

            {/* === BACK SIDE (Nghĩa Tiếng Việt) === */}
            <div
              className="absolute inset-0 w-full h-full bg-[#FFF3E0] rounded-[2.5rem] shadow-[0_12px_0_#F57C00] border-[6px] border-white overflow-hidden flex flex-col text-center"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <div className="h-14 bg-[#FFB74D] w-full mb-4 flex items-center justify-center border-b-4 border-[#FFE0B2]">
                <span className="text-white font-[900] text-lg uppercase tracking-widest">
                  Tiếng Việt
                </span>
              </div>

              <div className="flex-1 flex flex-col items-center justify-center p-6">
                <h2 className="text-4xl md:text-5xl font-[900] text-[#E65100] mb-6">
                  {currentWord.vietnamese}
                </h2>

                {currentWord.example && (
                  <div className="bg-white p-4 rounded-2xl border-4 border-[#FFE0B2] w-full shadow-sm transform rotate-1">
                    <p className="text-[#FB8C00] font-[800] uppercase text-xs mb-1 text-left">
                      Ví dụ:
                    </p>
                    <p className="text-lg md:text-xl text-gray-700 italic font-[700] leading-snug">
                      &quot;{currentWord.example}&quot;
                    </p>
                  </div>
                )}
              </div>

              <div className="pb-6 text-[#FB8C00] text-sm font-[800] flex items-center justify-center gap-2 uppercase">
                <RotateCw size={18} className="animate-spin-slow" />
                Chạm để lật lại
              </div>
            </div>
          </motion.div>
        </div>

        {/* --- NAVIGATION FOOTER --- */}
        {/* Đặt nút điều hướng ngay dưới thẻ, to và rõ ràng */}
        <div className="w-full max-w-md flex justify-between gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={currentIndex === 0}
            onClick={handlePrevious}
            className="flex-1 py-4 rounded-2xl bg-white border-b-[6px] border-gray-200 shadow-lg flex items-center justify-center text-gray-400 font-[800] text-lg gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:text-[#2E7D32] hover:bg-green-50 active:border-b-0 active:translate-y-1.5"
          >
            <ChevronLeft size={28} strokeWidth={4} /> Trước
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleNext}
            className={clsx(
              "flex-[2] py-4 rounded-2xl border-b-[6px] shadow-lg flex items-center justify-center font-[900] text-xl gap-2 transition-all active:border-b-0 active:translate-y-1.5 text-white",
              currentIndex < words.length - 1
                ? "bg-[#66BB6A] border-[#388E3C] hover:bg-[#4CAF50]"
                : "bg-[#FFA726] border-[#EF6C00] hover:bg-[#FF9800]"
            )}
          >
            {currentIndex < words.length - 1 ? (
              <>
                Tiếp theo <ChevronRight size={28} strokeWidth={4} />
              </>
            ) : (
              <>
                Hoàn thành <CheckCircle2 size={28} strokeWidth={4} />
              </>
            )}
          </motion.button>
        </div>
      </main>

      {/* Global Font Styles */}
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
        .backface-hidden {
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          100% {
            transform: rotate(360deg);
          }
        }
        @keyframes shimmer {
          0% {
            transform: translateX(-150%);
          }
          100% {
            transform: translateX(150%);
          }
        }
      `}</style>
    </div>
  );
}
