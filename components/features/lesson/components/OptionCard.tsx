// components/OptionCard.tsx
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

  // 1. CONFIG STYLES THEO THEME "COMIC POP"
  const styles = useMemo(() => {
    // Base style cho trạng thái active (đang chọn/đúng/sai) để tránh lặp code
    const activeBase =
      "translate-x-[2px] translate-y-[2px] shadow-none border-black";

    switch (status) {
      case "selected":
        return {
          container: clsx("bg-[#3B82F6] text-white", activeBase), // Blue
          badge: "bg-black text-white border-white",
          indicator: "bg-black border-white",
        };
      case "correct":
        return {
          container: clsx("bg-[#22C55E] text-white", activeBase), // Green
          badge: "bg-black text-white border-white",
          indicator: "bg-white text-[#22C55E]",
        };
      case "wrong":
        return {
          container: clsx("bg-[#EF4444] text-white", activeBase), // Red
          badge: "bg-black text-white border-white",
          indicator: "bg-white text-[#EF4444]",
        };
      case "disabled":
        return {
          container:
            "bg-gray-100 border-gray-300 text-gray-400 opacity-60 cursor-not-allowed shadow-none",
          badge: "bg-gray-200 border-gray-300 text-gray-400",
          indicator: "border-gray-300 bg-gray-50",
        };
      case "idle":
      default:
        return {
          container:
            "bg-white border-black text-black hover:bg-sky-50 shadow-[4px_4px_0_0_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0_0_#000]",
          badge: "bg-white border-black text-black",
          indicator: "border-black bg-white group-hover:bg-sky-100",
        };
    }
  }, [status]);

  // 2. LAYOUT CLASSES
  const layoutClasses = isImageCard
    ? "flex-col justify-center items-center text-center aspect-[4/5] md:aspect-square p-3"
    : "flex-row items-center text-left p-4 min-h-[72px] gap-4";

  return (
    <motion.button
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={status !== "disabled" ? onClick : undefined}
      disabled={status === "disabled"}
      className={clsx(
        "relative w-full rounded-xl border-2 font-bold text-xl transition-all duration-150 outline-none select-none group flex",
        layoutClasses,
        styles.container
      )}
    >
      {/* --- A. SHORTCUT BADGE (Optional) --- */}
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
        <div className="relative w-full flex-1 mb-2 bg-white rounded-lg border-2 border-black overflow-hidden">
          <div className="absolute inset-1">
            <Image
              src={image || ""}
              alt={text || "option"}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 200px"
            />
          </div>
        </div>
      )}

      {/* --- C. TEXT CONTENT --- */}
      {text && (
        <span
          className={clsx(
            "font-[800] leading-tight",
            isImageCard
              ? "text-base md:text-lg mt-2"
              : "text-lg md:text-xl flex-1"
          )}
        >
          {text}
        </span>
      )}

      {/* --- D. INDICATOR (Checkbox/Radio style) --- */}
      <div
        className={clsx(
          "shrink-0 flex items-center justify-center transition-colors z-10",
          isImageCard
            ? "absolute top-2 right-2 w-8 h-8 rounded-full border-2 shadow-sm" // Image: Góc phải
            : "w-8 h-8 rounded-full border-2", // Text: Bên phải
          styles.indicator
        )}
      >
        {status === "selected" && !isImageCard && (
          <div className="w-4 h-4 rounded-full bg-black" />
        )}
        {status === "selected" && isImageCard && (
          <Check size={18} strokeWidth={4} className="text-black" />
        )}

        {status === "correct" && <Check size={20} strokeWidth={4} />}
        {status === "wrong" && <X size={20} strokeWidth={4} />}
      </div>
    </motion.button>
  );
}
