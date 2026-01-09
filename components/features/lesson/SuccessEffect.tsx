"use client";

import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";

interface SuccessEffectProps {
  show: boolean;
  onComplete?: () => void;
}

export default function SuccessEffect({
  show,
  onComplete,
}: SuccessEffectProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Chỉ tạo Audio một lần
    if (typeof window !== "undefined" && !audioRef.current) {
      audioRef.current = new Audio("/sounds/correct.mp3");
      audioRef.current.volume = 0.5;
    }
  }, []);

  useEffect(() => {
    if (show) {
      // 1. Play Sound
      audioRef.current?.play().catch(() => {});

      // 2. Trigger Confetti
      const duration = 2000;
      const end = Date.now() + duration;
      const colors = ["#FFD700", "#FF4500", "#00BFFF", "#7FFF00", "#FF1493"];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: colors,
          zIndex: 9999,
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: colors,
          zIndex: 9999,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();

      // 3. Callback
      const timer = setTimeout(() => {
        onComplete?.();
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center overflow-hidden font-kids">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"
          />

          <motion.div
            // --- SỬA LỖI Ở ĐÂY ---
            // Thay vì dùng mảng [0, 1.2, 1], ta chỉ animate đến 1.
            // Lò xo (spring) sẽ tự động làm nó nảy lên quá 1 rồi thụt về.
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300, // Độ cứng lò xo càng lớn, nảy càng mạnh
              damping: 15, // Độ cản càng nhỏ, dao động càng lâu (nảy nhiều)
              mass: 1,
            }}
            className="relative z-10 px-4 text-center"
          >
            <div className="relative">
              <span className="absolute inset-0 translate-y-2 translate-x-1 text-blue-900 blur-sm select-none">
                Giỏi Quá!
              </span>

              <div
                className="relative text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 via-orange-400 to-red-500 drop-shadow-2xl tracking-wide leading-tight py-4"
                style={{ WebkitTextStroke: "3px white" }}
              >
                Giỏi Quá!
              </div>

              {/* Decor Icons */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: -20, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="absolute -top-10 -right-10 text-6xl"
              >
                ✨
              </motion.div>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: -20, opacity: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="absolute -bottom-5 -left-10 text-6xl"
              >
                🌟
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
