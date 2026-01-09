"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface WrongAnswerEffectProps {
  show: boolean;
  onComplete?: () => void;
}

export default function WrongAnswerEffect({
  show,
  onComplete,
}: WrongAnswerEffectProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Preload audio
    if (typeof window !== "undefined" && !audioRef.current) {
      audioRef.current = new Audio("/sounds/fail.mp3");
      audioRef.current.volume = 0.4;
    }
  }, []);

  useEffect(() => {
    if (show) {
      // 1. Play Sound
      audioRef.current?.play().catch(() => {});

      // 2. Auto hide timer
      const timer = setTimeout(() => {
        onComplete?.();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center font-kids">
          {/* Overlay nền: Mờ nhẹ, không quá tối để tránh cảm giác tiêu cực */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-orange-100/40 backdrop-blur-[3px]"
          />

          {/* Main Card */}
          <motion.div
            // Hiệu ứng xuất hiện: Scale từ nhỏ lên + Lắc nhẹ (Shake)
            initial={{ scale: 0.5, opacity: 0, x: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
              // Keyframes tạo hiệu ứng lắc đầu "No no"
              x: [0, -20, 20, -10, 10, 0],
            }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 20,
              // Thời gian lắc khớp với lúc hiện ra
              x: { duration: 0.5, ease: "easeInOut" },
            }}
            className="relative z-10 bg-white/95 rounded-[2.5rem] p-8 md:p-10 shadow-2xl border-b-8 border-orange-200 text-center max-w-sm mx-4"
          >
            {/* Mascot / Icon */}
            <motion.div
              initial={{ rotate: -10 }}
              animate={{ rotate: 10 }}
              transition={{
                repeat: Infinity,
                repeatType: "reverse",
                duration: 1,
              }}
              className="text-8xl mb-4 drop-shadow-sm inline-block"
            >
              🤔
            </motion.div>

            <div className="space-y-2">
              <h2 className="text-4xl font-black text-orange-500 tracking-tight">
                Tiếc quá!
              </h2>
              <p className="text-xl font-bold text-gray-500 leading-snug">
                Chưa chính xác rồi.
                <br />
                <span className="text-orange-400">Bé thử lại nhé! 💪</span>
              </p>
            </div>

            {/* Decoration blobs để làm mềm UI */}
            <div className="absolute -top-4 -left-4 w-12 h-12 bg-orange-200 rounded-full opacity-50 -z-10" />
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-yellow-200 rounded-full opacity-50 -z-10" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
