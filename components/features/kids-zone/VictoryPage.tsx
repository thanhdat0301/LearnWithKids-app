"use client";

import { useEffect, useState, Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Home, ArrowRight, RotateCcw, Award } from "lucide-react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti"; // 🔥 Dùng canvas thay vì DOM elements

function VictoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Parse dữ liệu an toàn hơn
  const score = Math.max(0, parseInt(searchParams?.get("score") || "0"));
  const total = Math.max(1, parseInt(searchParams?.get("total") || "10")); // Tránh chia cho 0

  const percentage = Math.round((score / total) * 100);

  // Logic tính sao (3 sao system)
  const starCount = useMemo(() => {
    if (percentage === 100) return 3;
    if (percentage >= 60) return 2;
    if (percentage > 0) return 1;
    return 0;
  }, [percentage]);

  const earnedXP = score * 10;

  useEffect(() => {
    // 🔥 Hiệu ứng pháo hoa Canvas (Nhẹ & Đẹp hơn)
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#FFD700", "#FF4500", "#00BFFF"],
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#FFD700", "#FF4500", "#00BFFF"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  const handleBackToMap = () => router.push("/kids/map");

  // Giả lập logic bài tiếp theo (Trong thực tế cần ID bài sau)
  const handleNextLesson = () => router.push("/kids/map");

  const handleRetry = () => router.back(); // Nút làm lại nếu điểm thấp

  return (
    <div className="min-h-screen bg-[#4AD0E6] flex items-center justify-center p-4 font-kids relative overflow-hidden">
      {/* Background Decor nhẹ nhàng hơn */}
      <div className="absolute top-10 left-10 text-6xl opacity-20 animate-bounce">
        ☁️
      </div>
      <div className="absolute bottom-20 right-10 text-8xl opacity-20 animate-pulse">
        🏝️
      </div>

      {/* Main Card */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.6, bounce: 0.4 }}
        className="relative z-10 w-full max-w-lg bg-white rounded-[3rem] shadow-2xl border-b-[12px] border-r-[12px] border-blue-200 p-6 md:p-10 text-center"
      >
        {/* Avatar / Badge chiến thắng */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2">
          <motion.div
            initial={{ y: -50 }}
            animate={{ y: 0 }}
            className="text-[8rem] drop-shadow-2xl filter"
          >
            {starCount === 3 ? "🏆" : starCount >= 1 ? "🎁" : "💪"}
          </motion.div>
        </div>

        <div className="mt-20">
          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-black text-gray-800 mb-2">
            {starCount === 3
              ? "Xuất Sắc!"
              : starCount >= 2
              ? "Làm Tốt Lắm!"
              : "Cố Gắng Nhé!"}
          </h1>
          <p className="text-gray-500 font-bold text-lg mb-6">
            Bé đã trả lời đúng {score}/{total} câu
          </p>

          {/* 🔥 Visual Stars (Trực quan hơn text) */}
          <div className="flex justify-center gap-4 mb-8">
            {[1, 2, 3].map((star) => (
              <motion.div
                key={star}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3 + star * 0.1, type: "spring" }}
                className={`text-6xl filter drop-shadow-md ${
                  star <= starCount ? "grayscale-0" : "grayscale opacity-30"
                }`}
              >
                ⭐
              </motion.div>
            ))}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-blue-50 rounded-2xl p-4 border-2 border-blue-100">
              <p className="text-blue-600 font-extrabold uppercase text-xs">
                Điểm XP
              </p>
              <p className="text-3xl font-black text-blue-800">+{earnedXP}</p>
            </div>
            <div className="bg-orange-50 rounded-2xl p-4 border-2 border-orange-100">
              <p className="text-orange-600 font-extrabold uppercase text-xs">
                Chính xác
              </p>
              <p className="text-3xl font-black text-orange-800">
                {percentage}%
              </p>
            </div>
          </div>

          {/* Action Buttons - Sticky Bottom on Mobile */}
          <div className="flex flex-col gap-3">
            {/* Nút chính to nhất */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNextLesson}
              className="w-full py-4 bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white rounded-2xl font-black text-xl shadow-lg shadow-green-200 border-b-[6px] border-green-700 active:border-b-0 active:translate-y-1 flex items-center justify-center gap-2"
            >
              Bài Tiếp Theo <ArrowRight className="w-6 h-6" />
            </motion.button>

            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleBackToMap}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold border-b-4 border-gray-300 active:border-b-0 active:translate-y-1 flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" /> Bản Đồ
              </motion.button>

              {starCount < 3 && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRetry}
                  className="flex-1 py-3 bg-yellow-100 text-yellow-700 rounded-xl font-bold border-b-4 border-yellow-300 active:border-b-0 active:translate-y-1 flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" /> Làm Lại
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function VictoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#4AD0E6]" />}>
      <VictoryContent />
    </Suspense>
  );
}
