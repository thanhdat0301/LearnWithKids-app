"use client";

import { useEffect, useState } from "react";
import {
  apiClient,
  SessionCompleteResponse,
  CheckUnlockResponse,
} from "@/lib/api";
import { FinalScoreDetail } from "@/lib/api/types/report.types";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Star,
  LockOpen,
  ArrowRight,
  Map,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";

interface VictoryScreenProps {
  lessonTitle: string;
  vocabularySetId?: number;
  studentId?: number;
  sessionResults?: SessionCompleteResponse | null;
  onContinue: () => void;
}

export default function VictoryScreen({
  lessonTitle,
  vocabularySetId,
  studentId,
  sessionResults,
  onContinue,
}: VictoryScreenProps) {
  const [scoreDetail, setScoreDetail] = useState<FinalScoreDetail | null>(null);
  const [unlockResult, setUnlockResult] = useState<CheckUnlockResponse | null>(
    null
  );

  // --- Load Data ---
  useEffect(() => {
    const fetchData = async () => {
      if (!studentId || !vocabularySetId) {
        return;
      }
      try {
        const detail = await apiClient.getScoreDetail(
          studentId,
          vocabularySetId
        );
        setScoreDetail(detail);

        try {
          const result = await apiClient.unlockLesson(
            studentId,
            vocabularySetId
          );
          setUnlockResult(result);
        } catch {
          // Fallback to session results if API fails
          if (sessionResults?.unlockInfo) {
            // Type assertion với unknown trước để tránh lỗi type mismatch
            setUnlockResult(
              sessionResults.unlockInfo as unknown as CheckUnlockResponse
            );
          }
        }
      } catch (error) {
        console.error("Failed to load victory data:", error);
      }
    };
    fetchData();
  }, [studentId, vocabularySetId, sessionResults]);

  const finalScore = scoreDetail?.finalScore || 0;
  const stars = finalScore >= 90 ? 3 : finalScore >= 50 ? 2 : 1;
  const isPerfect = finalScore >= 90;

  // 🔥 FIX: Generate unique confetti configs on mount (stable reference)
  const [confettiParticles] = useState(() =>
    [...Array(40)].map((_, i) => ({
      id: `confetti-${i}-${Date.now()}`, // Unique key
      color: ["#FFD700", "#FF6B6B", "#4ECDC4", "#AB47BC"][i % 4],
      leftPos: Math.random() * 100,
      xOffset: (Math.random() - 0.5) * 400,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
    }))
  );

  return (
    <div className="min-h-screen bg-[#FFF176] flex flex-col items-center justify-center p-4 font-rounded overflow-hidden relative">
      {/* Background Sunburst (Quay liên tục) */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="w-[200vw] h-[200vw] bg-[conic-gradient(from_0deg,#FFEB3B_0deg,#FFEB3B_15deg,transparent_15deg,transparent_30deg,#FFEB3B_30deg)] rounded-full"
        />
      </div>

      {/* 1. INFINITE CONFETTI (Fixed: Stable config, unique keys) */}
      {confettiParticles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute w-3 h-3 rounded-sm z-10"
          style={{
            backgroundColor: particle.color,
            left: `${particle.leftPos}%`,
            top: -20,
          }}
          animate={{
            y: ["0vh", "110vh"],
            rotate: [0, 360],
            x: [0, particle.xOffset],
          }}
          transition={{
            duration: particle.duration,
            ease: "linear",
            repeat: Infinity,
            delay: particle.delay,
          }}
        />
      ))}

      {/* MAIN CARD */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0, y: 100 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative z-20 bg-white rounded-[3rem] shadow-2xl p-8 pt-0 max-w-md w-full border-[8px] border-white text-center mt-12"
      >
        {/* TROPHY HEADER (Nổi lên trên Card) */}
        <div className="relative -top-16 mb-[-3rem] flex justify-center">
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="relative"
          >
            <div className="absolute inset-0 bg-yellow-400 rounded-full blur-xl opacity-50 animate-pulse" />
            <div className="relative p-6 bg-[#FFC107] rounded-full shadow-lg border-8 border-white">
              <Trophy
                size={80}
                className="text-white drop-shadow-md"
                fill="currentColor"
              />
            </div>

            {/* Stars Floating */}
            <div className="absolute -bottom-2 -left-4">
              <Star
                size={40}
                className={clsx(
                  "drop-shadow-md stroke-2 stroke-white",
                  stars >= 1
                    ? "fill-[#FFD700] text-[#FFD700]"
                    : "fill-gray-300 text-gray-300"
                )}
              />
            </div>
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 -translate-y-2">
              <Star
                size={56}
                className={clsx(
                  "drop-shadow-md stroke-2 stroke-white",
                  stars >= 3
                    ? "fill-[#FFD700] text-[#FFD700]"
                    : "fill-gray-300 text-gray-300"
                )}
              />
            </div>
            <div className="absolute -bottom-2 -right-4">
              <Star
                size={40}
                className={clsx(
                  "drop-shadow-md stroke-2 stroke-white",
                  stars >= 2
                    ? "fill-[#FFD700] text-[#FFD700]"
                    : "fill-gray-300 text-gray-300"
                )}
              />
            </div>
          </motion.div>
        </div>

        {/* TEXT CONTENT */}
        <div className="mt-16 mb-6">
          <h1 className="text-4xl font-[900] text-[#F57F17] uppercase tracking-tight mb-2">
            {isPerfect ? "Tuyệt Đỉnh!" : "Hoàn Thành!"}
          </h1>
          <div className="inline-block bg-gray-100 rounded-full px-4 py-1">
            <p className="text-gray-500 font-bold uppercase text-xs tracking-wider">
              {lessonTitle}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="text-6xl font-[900] text-[#2E7D32]">
              {finalScore}
            </span>
            <span className="text-gray-400 font-bold text-xl pt-4">/100</span>
          </div>
        </div>

        {/* 2. REFACTORED UNLOCK UI (The "Next Level" Pass) */}
        <AnimatePresence>
          {unlockResult?.canUnlock && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.8, type: "spring" }}
              className="mb-8 relative group cursor-pointer"
              onClick={onContinue}
            >
              {/* Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-tilt"></div>

              {/* Card Content */}
              <div className="relative bg-gradient-to-r from-[#7B1FA2] to-[#4A148C] rounded-2xl p-4 flex items-center gap-4 border-2 border-[#E1BEE7] shadow-xl overflow-hidden">
                {/* Decorative Circles */}
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 rounded-full bg-white/10 blur-xl" />

                {/* Icon Box */}
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shrink-0 border border-white/30">
                  <LockOpen size={28} className="text-white drop-shadow-md" />
                </div>

                {/* Text Info */}
                <div className="text-left flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-[#FFD700] text-[#5D4037] text-[10px] font-[900] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                      {" "}
                      Mở Khóa
                    </span>
                  </div>
                  <p className="text-white font-[900] text-lg leading-tight truncate">
                    {unlockResult.nextVocabularySetTitle || "Bài học mới"}
                  </p>
                  <p className="text-purple-200 text-xs font-bold mt-0.5">
                    Chạm để khám phá ngay!
                  </p>
                </div>

                {/* Arrow */}
                <div className="text-white/50">
                  <ArrowRight size={24} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ACTIONS */}
        <div className="flex flex-col gap-3">
          <button
            onClick={onContinue}
            className={clsx(
              "w-full py-4 rounded-2xl text-white font-[900] text-xl shadow-[0_6px_0_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 group",
              unlockResult?.canUnlock
                ? "bg-[#4CAF50] hover:bg-[#43A047] shadow-[#2E7D32]" // Green nếu có bài mới
                : "bg-[#2196F3] hover:bg-[#1E88E5] shadow-[#1565C0]" // Blue nếu về map
            )}
          >
            <span>{unlockResult?.canUnlock ? "Đi Thôi!" : "Về Bản Đồ"}</span>
            {unlockResult?.canUnlock ? (
              <ArrowRight
                size={24}
                strokeWidth={4}
                className="group-hover:translate-x-1 transition-transform"
              />
            ) : (
              <Map size={24} strokeWidth={3} />
            )}
          </button>
        </div>
      </motion.div>

      {/* CSS Animation for Glow */}
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }

        .animate-tilt {
          animation: tilt 10s infinite linear;
        }
        @keyframes tilt {
          0%,
          50%,
          100% {
            transform: rotate(0deg);
          }
          25% {
            transform: rotate(1deg);
          }
          75% {
            transform: rotate(-1deg);
          }
        }
      `}</style>
    </div>
  );
}
