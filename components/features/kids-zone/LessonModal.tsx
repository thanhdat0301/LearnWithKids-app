"use client";

import { useEffect, useState, useMemo } from "react";
import {
  X,
  BookOpen,
  Hammer,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { apiClient } from "@/lib/api";

interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: {
    id: number;
    name: string;
    emoji: string;
    wordCount: number;
    wordsDueCount: number;
    needsReview: boolean;
  };
  studentId: number;
  onStartLesson: (mode: "normal" | "review") => void;
}

export function LessonModal({
  isOpen,
  onClose,
  lesson,
  studentId,
  onStartLesson,
}: LessonModalProps) {
  const [dueWordsList, setDueWordsList] = useState<
    Array<{ wordId: number; english: string }>
  >([]);
  const [isLoadingWords, setIsLoadingWords] = useState(false);

  // Props extraction
  const { needsReview, wordsDueCount, wordCount, name, emoji, id } = lesson;

  // 1. Cấu hình Theme dựa trên trạng thái (Strategy Pattern)
  const theme = useMemo(() => {
    if (needsReview) {
      // Case: Có từ cần ôn tập → Theme màu đỏ, warning
      return {
        variant: "danger",
        gradient: "from-red-500 to-orange-500",
        shadow: "shadow-red-200",
        border: "border-red-100",
        iconMain: (
          <AlertTriangle className="w-12 h-12 text-yellow-300 fill-yellow-300 animate-pulse" />
        ),
        title: "Trí nhớ bị nứt rồi!",
        subTitle: "Ôi không! 🔨",
        messageBg: "bg-red-50 border-red-200",
        textColor: "text-red-900",
        highlightColor: "text-red-600",
        btnPrimary:
          "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-red-200 border-red-700",
      };
    }
    // Case: Không cần ôn tập → Theme màu xanh lá, success
    return {
      variant: "success",
      gradient: "from-green-500 to-emerald-500",
      shadow: "shadow-green-200",
      border: "border-green-100",
      iconMain: (
        <Sparkles className="w-12 h-12 text-yellow-300 fill-yellow-300 animate-spin-slow" />
      ),
      title: name,
      subTitle: "Bài học đã hoàn thành! 🎉",
      messageBg: "bg-green-50 border-green-200",
      textColor: "text-green-900",
      highlightColor: "text-green-600",
      btnPrimary:
        "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-green-200 border-emerald-700",
    };
  }, [needsReview, name]);

  // Fetch data effect
  useEffect(() => {
    const fetchWordPreview = async () => {
      if (!isOpen || !studentId || !needsReview) return;
      try {
        setIsLoadingWords(true);
        const data = await apiClient.getDueReviewCount(studentId, id);
        setDueWordsList(data?.dueWords || []);
      } catch (error) {
        console.error("Failed fetch preview:", error);
        setDueWordsList([]);
      } finally {
        setIsLoadingWords(false);
      }
    };
    fetchWordPreview();
  }, [isOpen, studentId, id, needsReview]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* UI FIX: Thêm onClick stopPropagation để click vào modal không bị đóng.
         Thêm max-h-[90vh] và overflow-y-auto để hỗ trợ màn hình điện thoại nhỏ/xoay ngang 
      */}
      <div
        className="bg-white rounded-[2rem] w-full max-w-sm md:max-w-md shadow-2xl relative animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* --- 2. CLOSE BUTTON REFACTOR --- */}
        {/* Đưa ra ngoài flow header, tăng kích thước vùng bấm (w-12 h-12), thêm z-index cao */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-50 p-2 bg-white/20 hover:bg-black/10 backdrop-blur-sm rounded-full transition-all active:scale-95 group"
          aria-label="Đóng"
        >
          <div className="bg-white rounded-full p-1.5 shadow-sm group-hover:shadow-md transition-all">
            <X className="w-5 h-5 text-gray-500 group-hover:text-gray-800" />
          </div>
        </button>

        {/* --- HEADER SECTION --- */}
        <div
          className={`relative bg-gradient-to-br ${theme.gradient} p-8 pb-12 text-center shrink-0`}
        >
          {/* Background Decor */}
          <div className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150"></div>

          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="relative">
              <span className="text-7xl drop-shadow-md filter">{emoji}</span>
              <div className="absolute -top-2 -right-4">{theme.iconMain}</div>
            </div>

            <div className="mt-2 space-y-1">
              <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-sm leading-tight">
                {needsReview ? theme.subTitle : theme.title}
              </h2>
              <p className="text-white/90 font-bold text-lg">
                {needsReview ? name : theme.subTitle}
              </p>
            </div>
          </div>

          {/* Curve Divider Effect at bottom of header */}
          <div className="absolute -bottom-1 left-0 right-0 h-8 bg-white rounded-t-[2rem]"></div>
        </div>

        {/* --- BODY SECTION --- */}
        <div className="px-6 pb-8 pt-2 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Status Message */}
          <div
            className={`${theme.messageBg} border-2 rounded-2xl p-4 flex gap-4 items-center`}
          >
            <div
              className={`p-3 rounded-full bg-white shadow-sm shrink-0 ${theme.textColor}`}
            >
              {needsReview ? (
                <Hammer className="w-6 h-6" />
              ) : (
                <CheckCircle2 className="w-6 h-6" />
              )}
            </div>
            <div>
              <p
                className={`${theme.textColor} font-bold text-lg leading-tight`}
              >
                {needsReview ? (
                  <>
                    Có{" "}
                    <span className="text-2xl font-black">{wordsDueCount}</span>{" "}
                    từ đang lãng quên!
                  </>
                ) : (
                  "Bài học đã vượt qua rồi! 🎖️"
                )}
              </p>
              <p className={`text-sm opacity-80 ${theme.textColor} mt-1`}>
                {needsReview
                  ? "Bé hãy sửa chữa ngay nhé! 💪"
                  : "Bé có thể học lại để nâng cao điểm số! ⭐"}
              </p>
            </div>
          </div>

          {/* List Words Preview (Only for Review Mode) */}
          {needsReview && dueWordsList.length > 0 && (
            <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Cần ôn tập
                </h4>
                {isLoadingWords && (
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {dueWordsList.slice(0, 5).map((word) => (
                  <span
                    key={word.wordId}
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 shadow-sm"
                  >
                    {word.english}
                  </span>
                ))}
                {wordsDueCount > 5 && (
                  <span className="px-3 py-1.5 bg-gray-100 text-gray-500 rounded-lg text-xs font-bold flex items-center">
                    +{wordsDueCount - 5}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* --- ACTION BUTTONS (REFACTORED) --- */}
          <div className="space-y-3 pt-2">
            {needsReview ? (
              // Case: Có từ cần ôn tập → Hiển thị 2 buttons
              <>
                {/* Primary: Ôn tập (Review) */}
                <button
                  onClick={() => onStartLesson("review")}
                  className={`w-full py-4 rounded-2xl text-white font-black text-xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-3 group ${theme.btnPrimary}`}
                >
                  <Hammer className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                  Sửa chữa ngay
                </button>

                {/* Secondary: Học lại từ đầu */}
                <button
                  onClick={() => onStartLesson("normal")}
                  className="w-full py-3.5 rounded-2xl bg-white border-2 border-gray-100 text-gray-500 font-bold hover:bg-gray-50 hover:text-gray-700 hover:border-gray-200 transition-all active:scale-95"
                >
                  Học lại từ đầu ({wordCount} từ)
                </button>
              </>
            ) : (
              // Case: Không cần ôn tập → Chỉ có button "Học lại"
              <button
                onClick={() => onStartLesson("normal")}
                className={`w-full py-4 rounded-2xl text-white font-black text-xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-3 group ${theme.btnPrimary}`}
              >
                <BookOpen className="w-6 h-6 group-hover:scale-110 transition-transform" />
                Học lại bài này
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
