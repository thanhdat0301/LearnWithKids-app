"use client";

import { useState } from "react";
import { VocabularyWord } from "@/lib/api";
import { normalizeMediaUrl, playAudio } from "@/lib/media-utils";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Star, Pin, Volume2, Trophy, ArrowRight } from "lucide-react";
import clsx from "clsx";

interface ReviewWordsProps {
  words?: VocabularyWord[]; // Words from completeSession response
  onComplete: () => void;
  onExit: () => void;
}

// --- Helper: Corkboard Background ---
const CorkboardBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#F3E5AB]">
    {/* Họa tiết bảng bần */}
    <div
      className="absolute inset-0 opacity-40"
      style={{
        backgroundImage: "radial-gradient(#D4C4A8 2px, transparent 2px)",
        backgroundSize: "8px 8px",
      }}
    />
    <div
      className="absolute inset-0 opacity-20"
      style={{
        backgroundImage:
          "repeating-linear-gradient(45deg, #D4C4A8 0, #D4C4A8 1px, transparent 0, transparent 50%)",
        backgroundSize: "20px 20px",
      }}
    />

    {/* Dây treo trang trí */}
    <div className="absolute top-12 left-0 w-full h-1 bg-gray-800/20 rotate-1" />
    <div className="absolute top-10 left-10 w-3 h-3 rounded-full bg-red-500 shadow-sm z-10" />
    <div className="absolute top-14 right-10 w-3 h-3 rounded-full bg-blue-500 shadow-sm z-10" />
  </div>
);

// --- Sub-component: Polaroid Card ---
const ReviewCard = ({
  word,
  index,
}: {
  word: VocabularyWord;
  index: number;
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!word.audioUrl) {
      console.warn("⚠️ No audio URL for word:", word.english);
      setHasError(true);
      setTimeout(() => setHasError(false), 2000);
      return;
    }

    setIsPlaying(true);
    setHasError(false);

    try {
      playAudio(word.audioUrl);
      setTimeout(() => setIsPlaying(false), 1500);
    } catch (error) {
      console.error("❌ Error playing audio:", error);
      setIsPlaying(false);
      setHasError(true);
      setTimeout(() => setHasError(false), 2000);
    }
  };

  // Góc xoay ngẫu nhiên - Use deterministic rotation
  const rotations = [2, -2, 3, -1, 2.5, -2.5, 1.5, -1.5];
  const rotate = rotations[index % rotations.length];

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0, y: 50 }}
      animate={{ scale: 1, opacity: 1, y: 0, rotate: rotate }}
      transition={{ delay: index * 0.1, type: "spring", stiffness: 200 }}
      whileHover={{ scale: 1.05, rotate: 0, zIndex: 10 }}
      className="relative bg-white p-3 pb-10 rounded-sm shadow-[0_10px_20px_rgba(0,0,0,0.15)] max-w-[180px] md:max-w-[200px] flex flex-col items-center cursor-pointer group"
      onClick={handlePlay}
    >
      {/* Cái đinh ghim */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
        <Pin
          size={24}
          className="text-red-500 fill-red-500 drop-shadow-md transform rotate-45"
        />
      </div>

      {/* Ảnh */}
      <div className="w-full aspect-square bg-gray-100 mb-3 overflow-hidden border border-gray-200">
        {word.imageUrl ? (
          <img
            src={normalizeMediaUrl(word.imageUrl) || ""}
            alt={word.english}
            className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            🖼️
          </div>
        )}
      </div>

      {/* Chữ */}
      <h3 className="text-xl md:text-2xl font-[900] text-[#0277BD] uppercase tracking-tight leading-none mb-1 text-center">
        {word.english}
      </h3>
      <p className="text-gray-500 font-bold text-xs md:text-sm text-center">
        {word.vietnamese}
      </p>

      {/* Nút Loa */}
      <button
        onClick={handlePlay}
        disabled={isPlaying}
        className={clsx(
          "absolute -bottom-5 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-md border-2 border-white transition-all",
          isPlaying && "animate-bounce scale-110",
          !isPlaying && "active:scale-95",
          hasError
            ? "bg-red-500 text-white"
            : isPlaying
            ? "bg-green-500 text-white"
            : "bg-[#FFCA28] text-white hover:bg-[#FFC107]"
        )}
        title={hasError ? "Lỗi phát âm thanh" : "Nghe phát âm"}
      >
        <Volume2 size={20} fill="currentColor" />
      </button>
    </motion.div>
  );
};

export default function ReviewWords({
  words = [],
  onComplete,
  onExit,
}: ReviewWordsProps) {
  // 🔥 SIMPLIFIED: No API call, no loading state
  // completeSession() already returns all needed data
  const isPerfect = words.length === 0;

  return (
    <div className="min-h-screen flex flex-col font-rounded overflow-hidden relative select-none bg-[#F5F5DC]">
      <CorkboardBackground />

      {/* --- HEADER --- */}
      <header className="relative z-20 px-4 py-4 pt-6 flex items-center justify-between">
        <button
          onClick={onExit}
          className="bg-white hover:bg-red-50 text-gray-500 hover:text-red-500 p-2 rounded-xl shadow-sm border border-gray-200 transition-all active:scale-95 flex items-center gap-2 font-bold text-sm"
        >
          <Home size={20} /> Trang chủ
        </button>
        <div className="bg-white/80 backdrop-blur px-6 py-2 rounded-full border border-yellow-200 shadow-sm hidden md:block">
          <h1 className="text-[#F57F17] font-[900] uppercase tracking-wider text-lg flex items-center gap-2">
            <Star size={24} className="fill-yellow-400 text-yellow-500" />
            Góc Ôn Tập
            <Star size={24} className="fill-yellow-400 text-yellow-500" />
          </h1>
        </div>
        <div className="w-24" /> {/* Spacer */}
      </header>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 w-full max-w-6xl mx-auto">
        {isPerfect ? (
          /* PERFECT STATE */
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center bg-white/90 backdrop-blur p-10 rounded-[3rem] shadow-xl border-8 border-white max-w-lg"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="inline-block mb-6"
            >
              <Trophy
                size={120}
                className="text-yellow-400 fill-yellow-200 drop-shadow-lg"
              />
            </motion.div>

            <h2 className="text-4xl md:text-5xl font-[900] text-[#2E7D32] mb-4">
              Xuất Sắc!
            </h2>
            <p className="text-gray-500 font-bold text-lg mb-8 leading-relaxed">
              Bé đã nhớ hết các từ rồi.
              <br />
              Không cần ôn tập lại đâu nha!
            </p>

            <button
              onClick={onComplete}
              className="bg-[#4CAF50] hover:bg-[#43A047] text-white font-[900] text-xl py-4 px-12 rounded-2xl shadow-[0_6px_0_#2E7D32] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3 mx-auto"
            >
              Nhận Quà Thôi <ArrowRight size={28} strokeWidth={3} />
            </button>
          </motion.div>
        ) : (
          /* LIST STATE */
          <div className="w-full flex flex-col h-full items-center">
            {/* Mascot Message */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-center mb-6"
            >
              <p className="inline-block bg-[#FFF9C4] text-[#F57F17] px-6 py-3 rounded-full font-bold text-base md:text-lg shadow-sm border border-[#FFEE58] border-b-4">
                👀 Bé ơi, mình cùng xem lại{" "}
                <span className="font-[900] text-red-500">{words.length}</span>{" "}
                từ này nhé!
              </p>
            </motion.div>

            {/* Grid Ảnh Polaroid */}
            <div className="flex-1 w-full overflow-y-auto pb-20 px-4 custom-scrollbar">
              <div className="flex flex-wrap justify-center gap-6 md:gap-10 pt-4 pb-10">
                <AnimatePresence>
                  {words.map((word, index) => (
                    <ReviewCard
                      key={word.id || index}
                      word={word}
                      index={index}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer Action */}
            <div className="mt-auto pt-4 flex justify-center pb-4">
              <button
                onClick={onComplete}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-[900] text-xl py-4 px-12 rounded-2xl shadow-[0_6px_0_#1A237E] active:translate-y-1 active:shadow-none transition-all flex items-center gap-3"
              >
                Đã Xem Xong <ArrowRight size={28} strokeWidth={3} />
              </button>
            </div>
          </div>
        )}
      </main>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.1);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
