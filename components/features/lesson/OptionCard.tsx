"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import clsx from "clsx";
import { Check, X } from "lucide-react";

export type CardStatus = "idle" | "selected" | "correct" | "wrong" | "disabled";

interface OptionCardProps {
  id?: string;
  text?: string;
  image?: string | null;
  index: number;
  status: CardStatus;
  onClick: () => void;
  shortcutLabel?: string;
}

export function OptionCard({
  text,
  image,
  index,
  status,
  onClick,
  shortcutLabel,
}: OptionCardProps) {
  const isImageCard = !!image;

  // ✅ Logic hiển thị: Chỉ hiện text khi trạng thái KHÁC 'idle' (tức là đã chọn hoặc đã có kết quả)
  // Nếu là thẻ Text (không có ảnh) thì luôn hiện.
  const showLabel = !isImageCard || status !== "idle";

  // 1. CONFIG STYLES THEO THEME "COMIC POP"
  const styles = useMemo(() => {
    const activeBase =
      "translate-x-[2px] translate-y-[2px] shadow-none border-black";

    switch (status) {
      case "selected":
        return {
          container: clsx("bg-[#3B82F6] text-white", activeBase),
          badge: "bg-black text-white border-white",
          indicator: "bg-black border-white",
          imageBg: "bg-white/20", // Làm nền ảnh hơi trong suốt để đẹp hơn trên nền màu
        };
      case "correct":
        return {
          container: clsx("bg-[#22C55E] text-white", activeBase),
          badge: "bg-black text-white border-white",
          indicator: "bg-white text-[#22C55E]",
          imageBg: "bg-white/20",
        };
      case "wrong":
        return {
          container: clsx("bg-[#EF4444] text-white", activeBase),
          badge: "bg-black text-white border-white",
          indicator: "bg-white text-[#EF4444]",
          imageBg: "bg-white/20",
        };
      case "disabled":
        return {
          container:
            "bg-gray-100 border-gray-300 text-gray-400 opacity-60 cursor-not-allowed shadow-none",
          badge: "bg-gray-200 border-gray-300 text-gray-400",
          indicator: "border-gray-300 bg-gray-50",
          imageBg: "bg-gray-50",
        };
      case "idle":
      default:
        return {
          container:
            "bg-white border-black text-black hover:bg-sky-50 shadow-[4px_4px_0_0_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0_0_#000]",
          badge: "bg-white border-black text-black",
          indicator:
            "border-black bg-white group-hover:bg-sky-100 transition-transform group-hover:scale-110",
          imageBg: "bg-white",
        };
    }
  }, [status]);

  // 2. LAYOUT CLASSES
  const layoutClasses = isImageCard
    ? "flex-col justify-center items-center text-center aspect-[4/5] md:aspect-square p-3"
    : "flex-row items-center text-left p-4 min-h-[72px] gap-4";

  return (
    <motion.button
      layout // 🔥 Kích hoạt Layout Animation: Giúp các phần tử trượt êm khi Text hiện ra
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        layout: { type: "spring", stiffness: 300, damping: 30 }, // Cấu hình độ nảy khi layout thay đổi
        opacity: { delay: index * 0.05 },
      }}
      onClick={status !== "disabled" ? onClick : undefined}
      disabled={status === "disabled"}
      className={clsx(
        "relative w-full rounded-2xl border-2 font-bold text-xl outline-none select-none group flex overflow-hidden",
        layoutClasses,
        styles.container
      )}
    >
      {/* --- A. SHORTCUT BADGE (Optional - Text Mode) --- */}
      {!isImageCard && (
        <div
          className={clsx(
            "w-10 h-10 rounded-lg border-2 flex items-center justify-center font-[900] text-base shrink-0 transition-colors",
            styles.badge
          )}
        >
          {shortcutLabel || index + 1}
        </div>
      )}

      {/* --- B. IMAGE CONTENT --- */}
      {isImageCard && (
        <motion.div
          layout // 🔥 Ảnh sẽ tự động co giãn/di chuyển khi Text hiện ra
          className={clsx(
            "relative w-full rounded-lg border-2 border-black overflow-hidden z-0 transition-colors duration-300",
            // Nếu có label thì co ảnh lại một chút, nếu không thì full
            showLabel ? "flex-[4] mb-2" : "flex-1",
            styles.imageBg
          )}
        >
          <div className="absolute inset-1">
            <Image
              src={image || ""}
              alt={text || "option"}
              fill
              className="object-contain p-1"
              sizes="(max-width: 768px) 100vw, 200px"
            />
          </div>
        </motion.div>
      )}

      {/* --- C. TEXT CONTENT (Reveal Animation) --- */}
      <AnimatePresence mode="popLayout">
        {text && showLabel && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.8 }}
            animate={{ opacity: 1, height: "auto", scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.8 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className={clsx(
              "w-full flex items-center",
              isImageCard ? "justify-center flex-1" : "flex-1"
            )}
          >
            <span
              className={clsx(
                "font-[800] leading-tight block",
                isImageCard ? "text-base md:text-lg" : "text-lg md:text-xl"
              )}
            >
              {text}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- D. INDICATOR (Checkbox/Radio style) --- */}
      <div
        className={clsx(
          "shrink-0 flex items-center justify-center transition-colors z-20",
          isImageCard
            ? "absolute top-2 right-2 w-8 h-8 rounded-full border-2 shadow-sm bg-white" // Image: Góc phải
            : "w-8 h-8 rounded-full border-2", // Text: Bên phải
          styles.indicator
        )}
      >
        {status === "selected" && !isImageCard && (
          <div className="w-4 h-4 rounded-full bg-black" />
        )}
        {status === "selected" && isImageCard && (
          <div className="w-3 h-3 rounded-full bg-current" />
        )}

        {status === "correct" && <Check size={20} strokeWidth={4} />}
        {status === "wrong" && <X size={20} strokeWidth={4} />}
      </div>
    </motion.button>
  );
}
