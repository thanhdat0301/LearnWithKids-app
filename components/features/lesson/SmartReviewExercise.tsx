"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Volume2, ArrowRight, Star, Check } from "lucide-react";
import Image from "next/image";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import confetti from "canvas-confetti";

// --- API & LIBS ---
import { apiClient, SessionCompleteResponse } from "@/lib/api";
import { ExerciseType } from "@/lib/api/types/enums";
import { playAudio, normalizeMediaUrl } from "@/lib/media-utils";
import { playSuccessSound, playWrongSound } from "@/lib/exercise-utils";

// --- TYPES ---
export interface ReviewExerciseOption {
  id: string;
  text?: string;
  value?: string;
  isCorrect?: boolean;
  imageUrl?: string;
}
type QuestionFormat =
  | string
  | { text?: string; audioUrl?: string; imageUrl?: string };
export interface ReviewExerciseData {
  wordId: number;
  english?: string;
  vietnamese?: string;
  imageUrl?: string;
  audioUrl?: string;
  exerciseType: string;
  question: QuestionFormat;
  options: ReviewExerciseOption[];
  correctAnswerId?: string;
}
interface SmartReviewExerciseProps {
  sessionId: string;
  initialExercise: ReviewExerciseData;
  totalWords: number;
  initialIndex: number;
  onComplete: (results?: SessionCompleteResponse) => void;
  onExit: () => void;
}

// --- UTILS ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ==========================================
// 1. UI ATOMS (THEME: COMIC POP)
// ==========================================

// Mascot Pop (Giữ nguyên)
const MascotPop = ({ mood }: { mood: "idle" | "happy" | "sad" }) => (
  <motion.div
    className="relative w-20 h-20 md:w-24 md:h-24 z-10 shrink-0" // Giảm size mascot chút để tiết kiệm diện tích
    animate={mood === "happy" ? { y: [0, -10, 0] } : {}}
  >
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full drop-shadow-[3px_3px_0px_rgba(0,0,0,0.2)]"
    >
      <circle
        cx="50"
        cy="50"
        r="45"
        fill={mood === "sad" ? "#FCA5A5" : "#FCD34D"}
        stroke="black"
        strokeWidth="3"
      />
      <circle cx="35" cy="45" r="5" fill="black" />
      <circle cx="65" cy="45" r="5" fill="black" />
      <circle cx="25" cy="55" r="4" fill="#F472B6" opacity="0.8" />
      <circle cx="75" cy="55" r="4" fill="#F472B6" opacity="0.8" />
      {mood === "idle" && (
        <path
          d="M45 65 Q50 70 55 65"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {mood === "happy" && (
        <path
          d="M35 60 Q50 80 65 60"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {mood === "sad" && (
        <path
          d="M40 70 Q50 60 60 70"
          stroke="black"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  </motion.div>
);

// Progress Bar Bold
const PopProgress = ({ current, total, onExit }: any) => {
  const percentage = Math.min(100, (current / total) * 100);
  return (
    <div className="w-full px-4 py-3 flex items-center gap-3 z-20 bg-white border-b-2 border-black sticky top-0">
      <button
        onClick={onExit}
        className="p-1.5 border-2 border-black rounded-lg hover:bg-red-100 transition-colors shadow-[2px_2px_0_0_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
      >
        <X size={20} strokeWidth={3} />
      </button>

      <div className="flex-1 h-4 bg-white border-2 border-black rounded-full overflow-hidden relative">
        <motion.div
          className="h-full bg-[#FCD34D]"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ type: "spring", stiffness: 50 }}
        />
      </div>

      <div className="font-[900] text-lg">
        <span>
          {current}/{total}
        </span>
      </div>
    </div>
  );
};

// ==========================================
// 2. EXERCISE CARDS (REFACTORED)
// ==========================================

// ✅ CHANGE 2: Compact Question Card
const QuestionCardCompact = ({ text, audioUrl, imageUrl, onPlay }: any) => {
  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="w-full relative z-10"
    >
      <div className="bg-white border-2 border-black px-4 py-3 rounded-xl shadow-[4px_4px_0_0_#000] flex items-center gap-4">
        {/* Nếu có ảnh câu hỏi, hiện thumbnail nhỏ bên trái */}
        {imageUrl && (
          <div className="relative w-16 h-16 rounded-lg border-2 border-black overflow-hidden bg-sky-100 shrink-0">
            <Image
              src={imageUrl}
              alt="Question"
              fill
              className="object-contain p-1"
            />
          </div>
        )}

        <div className="flex-1 flex items-center gap-3">
          {audioUrl && (
            <button
              onClick={onPlay}
              className="w-10 h-10 rounded-full bg-[#3B82F6] text-white border-2 border-black flex items-center justify-center shadow-[2px_2px_0_0_#000] active:shadow-none active:translate-y-[1px] active:translate-x-[1px] hover:bg-blue-600 transition-colors shrink-0"
            >
              <Volume2 size={20} strokeWidth={3} />
            </button>
          )}
          {/* Text nhỏ hơn, gọn hơn */}
          {text && (
            <h2 className="text-lg md:text-xl font-[900] text-black uppercase tracking-tight leading-tight">
              {text}
            </h2>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ✅ CHANGE 3: Big Option Card (Auto Grid Layout)
const OptionCardBig = ({ text, image, status, onClick, index }: any) => {
  const isImageCard = !!image;

  // Logic Style
  const styles = useMemo(() => {
    const activeBase =
      "translate-x-[2px] translate-y-[2px] shadow-none border-black";
    switch (status) {
      case "selected":
        return {
          container: cn("bg-[#3B82F6] text-white", activeBase),
          indicator: "bg-black border-white",
        };
      case "correct":
        return {
          container: cn("bg-[#22C55E] text-white", activeBase),
          indicator: "bg-white text-[#22C55E]",
        };
      case "wrong":
        return {
          container: cn("bg-[#EF4444] text-white", activeBase),
          indicator: "bg-white text-[#EF4444]",
        };
      case "disabled":
        return {
          container:
            "bg-gray-100 border-gray-300 text-gray-400 opacity-60 cursor-not-allowed shadow-none grayscale",
          indicator: "border-gray-300 bg-gray-50",
        };
      default:
        return {
          container:
            "bg-white border-black text-black hover:bg-sky-50 shadow-[4px_4px_0_0_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0_0_#000]",
          indicator: "border-black bg-white",
        };
    }
  }, [status]);

  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={status !== "disabled" ? onClick : undefined}
      disabled={status === "disabled"}
      className={cn(
        "relative rounded-xl border-2 font-bold transition-all group overflow-hidden outline-none select-none",
        // Nếu là thẻ ảnh: Layout dọc (Flex-col), padding nhỏ
        // Nếu là thẻ chữ: Layout ngang (Flex-row), padding lớn
        isImageCard
          ? "flex flex-col items-center p-2 w-full h-full aspect-[4/5] md:aspect-square"
          : "flex items-center gap-4 p-4 min-h-[70px] text-lg md:text-xl w-full text-left",
        styles.container
      )}
    >
      {image && (
        // Ảnh chiếm phần lớn diện tích
        <div className="flex-1 w-full relative bg-white border-2 border-black rounded-lg overflow-hidden mb-2">
          <Image src={image} alt="opt" fill className="object-contain p-2" />
        </div>
      )}

      <span
        className={cn(
          "leading-tight",
          isImageCard ? "text-sm md:text-base font-[800]" : "flex-1 font-[800]"
        )}
      >
        {text}
      </span>

      {/* Indicator */}
      {!isImageCard && (
        <div
          className={cn(
            "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0",
            styles.indicator
          )}
        >
          {status === "correct" && <Check size={16} strokeWidth={4} />}
          {status === "wrong" && <X size={16} strokeWidth={4} />}
        </div>
      )}

      {/* Overlay Indicator cho thẻ ảnh (đỡ che ảnh) */}
      {isImageCard && (status === "correct" || status === "wrong") && (
        <div
          className={cn(
            "absolute top-2 right-2 w-8 h-8 rounded-full border-2 border-black flex items-center justify-center shadow-sm z-10",
            status === "correct"
              ? "bg-[#22C55E] text-white"
              : "bg-[#EF4444] text-white"
          )}
        >
          {status === "correct" ? (
            <Check size={20} strokeWidth={4} />
          ) : (
            <X size={20} strokeWidth={4} />
          )}
        </div>
      )}
    </motion.button>
  );
};

// Scrabble Builder (Auto-check when full)
const BuilderPop = ({
  data,
  resultState,
  onAnswerChange,
  onAutoCheck,
}: any) => {
  // 🔥 FIX: Store wordId in state to detect changes properly
  const [lastWordId, setLastWordId] = useState<number>(data.wordId);

  // Initialize state directly with shuffled data
  const [pool, setPool] = useState<any[]>(() => {
    const letters = data.options.map((opt: any, i: number) => ({
      ...opt,
      uid: `${opt.id}-${i}`,
    }));
    return [...letters].sort(() => Math.random() - 0.5);
  });

  const [slots, setSlots] = useState<any[]>(() =>
    Array(data.correctAnswerId?.length || 5).fill(null)
  );

  // Reset when word changes
  useEffect(() => {
    if (lastWordId !== data.wordId) {
      const letters = data.options.map((opt: any, i: number) => ({
        ...opt,
        uid: `${opt.id}-${i}`,
      }));
      // Use Date.now() for seeding instead of Math.random
      let seed = Date.now();
      const shuffled = [...letters].sort(() => {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x) - 0.5;
      });
      setPool(shuffled);
      setSlots(Array(data.correctAnswerId?.length || 5).fill(null));
      setLastWordId(data.wordId);
    }
  }, [data.wordId, data.options, data.correctAnswerId?.length, lastWordId]);

  // Effect: Auto check khi điền đủ ô
  useEffect(() => {
    const isFull = slots.every((s) => s !== null);
    if (isFull && !resultState) {
      const answer = slots.map((s) => s?.value || s?.text || "").join("");
      onAutoCheck(answer); // Gọi hàm check ngay lập tức
    }
  }, [slots, resultState, onAutoCheck]);

  const handleMove = (item: any, to: "pool" | "slots", idx?: number) => {
    if (resultState) return; // Khóa khi đã có kết quả

    if (to === "pool") {
      const newSlots = [...slots];
      if (idx !== undefined) newSlots[idx] = null;
      setSlots(newSlots);
      setPool([...pool, item]);
      onAnswerChange(newSlots.map((s) => s?.value || s?.text || "").join(""));
    } else {
      const emptyIdx = slots.indexOf(null);
      if (emptyIdx === -1) return;
      const newSlots = [...slots];
      newSlots[emptyIdx] = item;
      setSlots(newSlots);
      setPool(pool.filter((p) => p.uid !== item.uid));
      onAnswerChange(newSlots.map((s) => s?.value || s?.text || "").join(""));
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full mt-2">
      {/* Rack */}
      <div className="bg-white p-3 rounded-xl border-2 border-black shadow-[4px_4px_0_0_#000] flex justify-center gap-1.5 min-h-[70px] items-center">
        {slots.map((item, i) => (
          <LetterTile
            key={i}
            item={item}
            onClick={() => item && handleMove(item, "pool", i)}
            placeholder
          />
        ))}
      </div>
      {/* Pool */}
      <div className="flex flex-wrap justify-center gap-2">
        {pool.map((item) => (
          <LetterTile
            key={item.uid}
            item={item}
            layoutId={item.uid}
            onClick={() => handleMove(item, "slots")}
          />
        ))}
      </div>
    </div>
  );
};

const LetterTile = ({ item, onClick, placeholder, layoutId }: any) => {
  const base =
    "w-10 h-12 md:w-12 md:h-14 rounded-lg border-2 border-black flex items-center justify-center text-xl md:text-2xl font-[900] uppercase";
  if (placeholder && !item) {
    return (
      <div className={cn(base, "bg-gray-100 border-dashed border-gray-300")} />
    );
  }
  return (
    <motion.button
      layoutId={layoutId}
      onClick={onClick}
      className={cn(
        base,
        "bg-[#FCD34D] text-black shadow-[3px_3px_0_0_#000] active:shadow-none active:translate-x-[3px] active:translate-y-[3px] hover:bg-[#FBBF24]"
      )}
    >
      {item.value || item.text}
    </motion.button>
  );
};

// ==========================================
// 3. MAIN LOGIC (AUTO SUBMIT)
// ==========================================

export default function SmartReviewExercise({
  sessionId,
  initialExercise,
  totalWords,
  initialIndex,
  onComplete,
  onExit,
}: SmartReviewExerciseProps) {
  const [currentExercise, setCurrentExercise] =
    useState<ReviewExerciseData>(initialExercise);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [resultState, setResultState] = useState<"correct" | "wrong" | null>(
    null
  );
  const [selectedAnswer, setSelectedAnswer] = useState<string>(""); // Chỉ dùng để UI highlight
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [mascotMood, setMascotMood] = useState<"idle" | "happy" | "sad">(
    "idle"
  );
  const [feedback, setFeedback] = useState("");

  // Normalize Media
  const qImage = normalizeMediaUrl(
    typeof currentExercise.question !== "string"
      ? currentExercise.question.imageUrl
      : currentExercise.imageUrl
  );
  const qAudio = normalizeMediaUrl(
    typeof currentExercise.question !== "string"
      ? currentExercise.question.audioUrl
      : currentExercise.audioUrl
  );
  const qText =
    typeof currentExercise.question === "string"
      ? currentExercise.question
      : currentExercise.question.text;

  useEffect(() => {
    setStartTime(Date.now());
    setResultState(null);
    setSelectedAnswer("");
    setMascotMood("idle");
    setFeedback("");
    if (qAudio) setTimeout(() => playAudio(qAudio), 500);
  }, [currentExercise, qAudio]);

  // ✅ LOGIC CHÍNH: XỬ LÝ CHECK ĐÁP ÁN (Dùng chung cho click và auto-arrange)
  const processAnswer = async (answer: string) => {
    if (isSubmitting || resultState) return; // Prevent double submit
    setIsSubmitting(true);
    setSelectedAnswer(answer);

    let isCorrect = false;
    if (currentExercise.exerciseType === "ARRANGE_LETTERS") {
      isCorrect =
        answer.trim().toUpperCase() ===
        (currentExercise.correctAnswerId || "").toUpperCase();
    } else {
      const opt = currentExercise.options.find((o) => o.id === answer);
      isCorrect = opt
        ? opt.id === currentExercise.correctAnswerId || opt.isCorrect === true
        : false;
    }

    setResultState(isCorrect ? "correct" : "wrong");
    setMascotMood(isCorrect ? "happy" : "sad");

    if (isCorrect) {
      playSuccessSound();
      setFeedback("CHÍNH XÁC!");
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#3B82F6", "#EF4444", "#FCD34D"],
      });
    } else {
      playWrongSound();
      setFeedback("SAI RỒI!");
    }

    // Submit API
    try {
      const resp = await apiClient.submitExercise({
        sessionId: parseInt(sessionId),
        wordId: currentExercise.wordId,
        exerciseType: currentExercise.exerciseType as ExerciseType,
        answer: answer,
        isCorrect,
        timeSpent: Date.now() - startTime,
      });
      (window as any).__nextExercise = resp;
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    const resp = (window as any).__nextExercise;
    if (resp?.hasNextExercise && resp?.nextExercise) {
      setCurrentExercise(resp.nextExercise);
      setCurrentIndex((p) => p + 1);
    } else {
      onComplete(undefined);
    }
  };

  return (
    <div className="h-screen w-full bg-[#F3F4F6] font-sans text-black overflow-hidden flex flex-col relative">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      <PopProgress
        current={currentIndex + 1}
        total={totalWords}
        onExit={onExit}
      />

      <main className="flex-1 w-full max-w-lg mx-auto px-4 flex flex-col justify-center relative z-10 pb-4">
        {/* Top Area: Mascot & Compact Question */}
        <div className="w-full flex items-end gap-2 mb-4">
          <MascotPop mood={mascotMood} />
          <div className="flex-1 pb-1">
            <QuestionCardCompact
              text={
                qText ||
                (currentExercise.exerciseType === "ARRANGE_LETTERS"
                  ? "Xếp từ"
                  : "Chọn đáp án")
              }
              audioUrl={qAudio}
              imageUrl={qImage}
              onPlay={() => qAudio && playAudio(qAudio)}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="w-full flex-1 flex flex-col justify-center">
          {currentExercise.exerciseType === "ARRANGE_LETTERS" ? (
            <BuilderPop
              data={currentExercise}
              resultState={resultState}
              onAnswerChange={setSelectedAnswer} // Chỉ update UI
              onAutoCheck={processAnswer} // ✅ Auto check khi full
            />
          ) : (
            // ✅ CHANGE 3: Grid thông minh
            // Nếu là bài ListenChooseImage (có ảnh) -> Grid 2 cột
            // Nếu là bài thường (chữ) -> Grid 1 cột
            <div
              className={cn(
                "grid gap-3 w-full",
                currentExercise.exerciseType === "LISTEN_CHOOSE_IMAGE"
                  ? "grid-cols-2"
                  : "grid-cols-1"
              )}
            >
              {currentExercise.options.map((opt, idx) => {
                let status: any = "idle";
                // Logic highlight khi có kết quả
                if (selectedAnswer === opt.id)
                  status = resultState; // selected -> correct/wrong
                else if (
                  resultState === "wrong" &&
                  (opt.isCorrect || opt.id === currentExercise.correctAnswerId)
                )
                  status = "correct"; // Show đáp án đúng
                else if (resultState) status = "disabled";

                return (
                  <OptionCardBig
                    key={`${currentExercise.wordId}-${opt.id}-${idx}-${
                      opt.text || opt.value
                    }`}
                    index={idx}
                    text={opt.text || opt.value}
                    image={
                      currentExercise.exerciseType === "LISTEN_CHOOSE_IMAGE"
                        ? normalizeMediaUrl(opt.imageUrl)
                        : null
                    }
                    status={status}
                    onClick={() => processAnswer(opt.id)} // ✅ Auto check khi click
                  />
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Feedback Modal (Hiện ra khi có kết quả) */}
      <AnimatePresence>
        {resultState && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
            <motion.button
              onClick={handleNext} // Bấm vào đâu cũng next
              initial={{ scale: 0.8, rotate: -5, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={cn(
                "w-full max-w-sm border-[3px] border-black shadow-[8px_8px_0_0_#000] p-6 rounded-3xl text-center relative overflow-hidden flex flex-col items-center gap-4 cursor-pointer",
                resultState === "correct" ? "bg-green-50" : "bg-red-50"
              )}
            >
              <div
                className={cn(
                  "w-20 h-20 rounded-full border-[3px] border-black flex items-center justify-center text-white shadow-[2px_2px_0_0_#000]",
                  resultState === "correct" ? "bg-[#22C55E]" : "bg-[#EF4444]"
                )}
              >
                {resultState === "correct" ? (
                  <Star size={40} fill="currentColor" />
                ) : (
                  <X size={40} strokeWidth={4} />
                )}
              </div>

              <div>
                <h3 className="text-3xl font-[900] uppercase tracking-wider mb-1">
                  {feedback}
                </h3>
                <p className="text-gray-600 font-bold text-sm">
                  {resultState === "wrong" &&
                    `Đáp án: ${
                      currentExercise.exerciseType === "ARRANGE_LETTERS"
                        ? currentExercise.correctAnswerId
                        : currentExercise.options.find(
                            (o) =>
                              o.isCorrect ||
                              o.id === currentExercise.correctAnswerId
                          )?.text || "..."
                    }`}
                </p>
              </div>

              <div className="bg-black text-white px-6 py-2 rounded-full font-bold text-lg animate-pulse mt-2 flex items-center gap-2">
                TIẾP TỤC <ArrowRight size={20} />
              </div>
            </motion.button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
