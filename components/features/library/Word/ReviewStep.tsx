// src/components/features/library/create/ReviewStep.tsx
import { DraftWord } from "@/lib/api";
import { Loader2, Check, Image as ImageIcon, Layers } from "lucide-react";
import { ErrorAlert } from "../VocabularySet/ErrorAlert";

interface ReviewStepProps {
  lessonTitle: string;
  selectedIcon: string;
  description: string;
  category: string;
  words: DraftWord[];
  isSaving: boolean;
  saveError: string | null;
  setSaveError: (error: string | null) => void;
  onBack: () => void;
  onSave: () => void;
}

export function ReviewStep({
  lessonTitle,
  selectedIcon,
  description,
  category,
  words,
  isSaving,
  saveError,
  setSaveError,
  onBack,
  onSave,
}: ReviewStepProps) {
  // Tính toán số lượng từ có nguồn gốc AI (để hiển thị badge)
  const aiWordsCount = words.filter(
    (w) => w.imageSource === "ai" || w._suggestionData
  ).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
      {/* 1. Header Section */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Xác nhận bài học</h2>
        <p className="text-slate-500">
          Kiểm tra lại thông tin lần cuối trước khi tạo nhé ba mẹ!
        </p>
      </div>

      {saveError && (
        <div className="animate-in slide-in-from-top-2">
          <ErrorAlert
            message={saveError}
            onDismiss={() => setSaveError(null)}
          />
        </div>
      )}

      {/* 2. Main Review Card */}
      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        {/* Lesson Info Header */}
        <div className="bg-slate-50/50 p-8 border-b border-slate-100 flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
          <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center text-6xl shadow-sm border border-slate-100 shrink-0">
            {selectedIcon}
          </div>

          <div className="flex-1 space-y-3">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                {lessonTitle}
              </h3>
              <p className="text-slate-500 font-medium mt-1">
                {description || "Chưa có mô tả"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              <span className="px-3 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                {category}
              </span>
              <span className="px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                {words.length} Từ vựng
              </span>
              {aiWordsCount > 0 && (
                <span className="px-3 py-1 bg-purple-50 border border-purple-100 text-purple-600 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  {aiWordsCount} Từ AI
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Words Grid Preview */}
        <div className="p-8 bg-white">
          <div className="flex items-center justify-between mb-6">
            <h4 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              Nội dung chi tiết
            </h4>
            <span className="text-xs text-slate-400 font-medium">
              Chỉ hiển thị tóm tắt
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {words.map((word) => (
              <div
                key={word.id}
                className="group flex items-center gap-4 p-3 rounded-2xl border border-slate-100 bg-slate-50/30 hover:bg-white hover:border-indigo-100 hover:shadow-md transition-all duration-300"
              >
                {/* Image Thumbnail */}
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shrink-0 relative">
                  {word.imageBase64 || word.imageUrl ? (
                    <img
                      src={word.imageBase64 || word.imageUrl}
                      alt={word.english}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-300" />
                  )}
                  {/* AI Badge Overlay */}
                  {(word.imageSource === "ai" || word._suggestionData) && (
                    <div className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full ring-2 ring-white" />
                  )}
                </div>

                {/* Text Info */}
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 truncate">
                    {word.english}
                  </p>
                  <p className="text-sm text-slate-500 truncate">
                    {word.vietnamese}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Footer Actions */}
      <div className="flex flex-col-reverse md:flex-row gap-4 pt-4 border-t border-dashed border-slate-200">
        <button
          onClick={onBack}
          disabled={isSaving}
          className="px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-white hover:text-slate-800 border border-transparent hover:border-slate-200 transition-all disabled:opacity-50"
        >
          ← Quay lại chỉnh sửa
        </button>

        <button
          onClick={onSave}
          disabled={isSaving}
          className="group relative flex-1 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg overflow-hidden shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/40 hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          <span className="relative z-10 flex items-center justify-center gap-3">
            {isSaving ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin text-indigo-300" />
                <span>Đang khởi tạo ({words.length} từ)...</span>
              </>
            ) : (
              <>
                <Check className="w-6 h-6 text-emerald-400" />
                <span>Hoàn tất & Lưu bài học</span>
              </>
            )}
          </span>

          {/* Progress Bar Effect (Optional) */}
          {isSaving && (
            <div className="absolute inset-0 bg-slate-800 w-full animate-pulse" />
          )}

          {/* Hover Gradient */}
          {!isSaving && (
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[length:200%_auto] animate-gradient" />
          )}
        </button>
      </div>
    </div>
  );
}
