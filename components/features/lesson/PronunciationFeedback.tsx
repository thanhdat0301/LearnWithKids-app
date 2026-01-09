"use client";

import { useEffect, useState, useMemo } from "react";
import type { PronunciationResult } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { Star, RefreshCw, ArrowRight, Play, Award } from "lucide-react";
import clsx from "clsx";

interface PronunciationFeedbackProps {
  result: PronunciationResult | null;
  onContinue: () => void;
  onTryAgain?: () => void;
  recordedAudio?: Blob | null;
  show: boolean;
}

export default function PronunciationFeedback({
  result,
  onContinue,
  onTryAgain,
  recordedAudio,
  show,
}: PronunciationFeedbackProps) {
  const [confetti, setConfetti] = useState<number[]>([]);

  // Logic tạo confetti khi đúng
  useEffect(() => {
    if (show && result?.isCorrect) {
      setConfetti(Array.from({ length: 50 }, (_, i) => i));
    } else {
      setConfetti([]);
    }
  }, [show, result]);

  const handlePlayRecording = () => {
    if (recordedAudio) {
      const url = URL.createObjectURL(recordedAudio);
      const audio = new Audio(url);
      audio.play();
      audio.onended = () => URL.revokeObjectURL(url);
    }
  };

  // --- LOGIC 1: TEXT CHÚC MỪNG ĐA DẠNG ---
  // Sử dụng useMemo để text không bị đổi ngẫu nhiên khi re-render
  const feedbackTitle = useMemo(() => {
    if (!result) return "";

    if (result.score >= 90) {
      const texts = [
        "Tuyệt Đỉnh! 🌟",
        "Bé Đọc Hay Quá! 🎤",
        "Xuất Sắc Luôn! 🏆",
      ];
      return texts[Math.floor(Math.random() * texts.length)];
    }
    if (result.score >= 50) {
      const texts = ["Hoan Hô Bé! 🎉", "Giỏi Lắm! 👍", "Đúng Rồi Nè! ✨"];
      return texts[Math.floor(Math.random() * texts.length)];
    }
    return "Cố Lên Nào! 💪";
  }, [result]);

  if (!show || !result) return null;

  const stars = result.score >= 90 ? 3 : result.score >= 50 ? 2 : 1;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 font-rounded"
        >
          {/* Confetti Layer */}
          {confetti.map((i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 rounded-sm pointer-events-none"
              style={{
                backgroundColor: ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1"][
                  i % 4
                ],
                left: `${Math.random() * 100}%`,
                top: -20,
              }}
              animate={{
                y: ["0vh", "100vh"],
                rotate: [0, 360],
                x: [0, (Math.random() - 0.5) * 200],
              }}
              transition={{ duration: Math.random() * 2 + 2, ease: "linear" }}
            />
          ))}

          {/* MAIN CARD */}
          <motion.div
            initial={{ scale: 0.8, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 50, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-white rounded-[3rem] p-8 max-w-sm w-full relative shadow-2xl border-8 border-white overflow-hidden text-center"
          >
            {/* Background Glow */}
            <div
              className={clsx(
                "absolute inset-0 opacity-20 pointer-events-none",
                result.isCorrect
                  ? "bg-gradient-to-b from-green-300 to-transparent"
                  : "bg-gradient-to-b from-orange-300 to-transparent"
              )}
            />

            <div className="relative z-10 mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="text-6xl mb-2"
              >
                {result.isCorrect ? "🥰" : "🤔"}
              </motion.div>

              {/* TEXT CHÚC MỪNG MỚI */}
              <h2
                className={clsx(
                  "text-3xl font-[900] uppercase tracking-tight mb-4 drop-shadow-sm",
                  result.isCorrect ? "text-[#2E7D32]" : "text-[#EF6C00]"
                )}
              >
                {feedbackTitle}
              </h2>

              {/* Star Rating */}
              <div className="flex justify-center gap-2 mb-2">
                {[1, 2, 3].map((star) => (
                  <motion.div
                    key={star}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{
                      scale: star <= stars ? 1 : 0.8,
                      opacity: star <= stars ? 1 : 0.3,
                    }}
                    transition={{ delay: 0.3 + star * 0.1, type: "spring" }}
                  >
                    <Star
                      size={48}
                      className={clsx(
                        "drop-shadow-md",
                        star <= stars
                          ? "fill-yellow-400 text-yellow-500"
                          : "fill-gray-200 text-gray-300"
                      )}
                    />
                  </motion.div>
                ))}
              </div>

              {result.xpEarned > 0 && (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-bold text-sm border border-yellow-200"
                >
                  <Award size={16} /> +{result.xpEarned} XP
                </motion.div>
              )}
            </div>

            {/* Playback Box */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-6 border border-gray-100 relative z-10 flex items-center justify-between gap-4">
              <div className="text-left">
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">
                  Bé vừa đọc:
                </p>
                <p
                  className={clsx(
                    "text-xl font-[900] capitalize",
                    result.isCorrect ? "text-green-600" : "text-orange-500"
                  )}
                >
                  &ldquo;{result.recognizedText || "..."}&rdquo;
                </p>
              </div>

              {recordedAudio && (
                <button
                  onClick={handlePlayRecording}
                  className="w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center text-blue-500 border border-blue-100 hover:scale-110 transition-transform active:scale-95"
                >
                  <Play size={20} fill="currentColor" />
                </button>
              )}
            </div>

            {/* --- LOGIC 2: NÚT BẤM (Cho phép thử lại khi đúng) --- */}
            <div className="flex flex-col gap-3 relative z-10">
              {/* Nút Chính (Primary) */}
              <button
                onClick={
                  result.isCorrect ? onContinue : onTryAgain || onContinue
                }
                className={clsx(
                  "w-full py-4 rounded-2xl text-white font-[900] text-xl shadow-[0_4px_0_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2",
                  result.isCorrect
                    ? "bg-[#4CAF50] hover:bg-[#43A047]" // Màu Xanh: Tiếp tục
                    : "bg-[#FF9800] hover:bg-[#FB8C00]" // Màu Cam: Thử lại (khi sai)
                )}
              >
                {result.isCorrect ? (
                  <>
                    Tiếp Tục <ArrowRight size={24} strokeWidth={3} />
                  </>
                ) : (
                  <>
                    <RefreshCw size={24} strokeWidth={3} /> Thử Lại
                  </>
                )}
              </button>

              {/* Nút Phụ (Secondary) - Thử lại khi ĐÃ ĐÚNG */}
              {result.isCorrect && onTryAgain && (
                <button
                  onClick={onTryAgain}
                  className="text-gray-400 font-bold text-sm hover:text-[#0277BD] py-2 flex items-center justify-center gap-2 transition-colors"
                >
                  <RefreshCw size={16} /> Bé muốn đọc lại cho hay hơn
                </button>
              )}

              {/* Nút Bỏ qua (Khi sai) */}
              {!result.isCorrect && (
                <button
                  onClick={onContinue}
                  className="text-gray-400 font-bold text-sm hover:text-gray-600 py-2"
                >
                  Bỏ qua từ này
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
