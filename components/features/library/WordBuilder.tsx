// components/features/library/WordBuilder.tsx
"use client";

import { useState } from "react";
import { WordEntryForm } from "./WordEntryForm";
import { DraftWord } from "@/lib/api";
import { WordCardPreview } from "./WordCardPreview";

interface WordBuilderProps {
  words: DraftWord[];
  setWords: React.Dispatch<React.SetStateAction<DraftWord[]>>;
  onNext: () => void;
  onBack: () => void;
}

export function WordBuilder({
  words,
  setWords,
  onNext,
  onBack,
}: WordBuilderProps) {
  const [isManualMode, setIsManualMode] = useState(false);

  const handleDeleteWord = (id: string) => {
    setWords((prev) => prev.filter((w) => w.id !== id));
  };

  const handleAddWord = (newWord: DraftWord) => {
    setWords((prev) => [newWord, ...prev]);
    setIsManualMode(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 1. Form nhập liệu */}
      <WordEntryForm
        onAdd={handleAddWord}
        isManualMode={isManualMode}
        setIsManualMode={setIsManualMode}
      />

      {/* 2. Danh sách hiển thị */}
      <div className="bg-white rounded-2xl border-2 border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          Danh sách từ vựng
          <span className="bg-indigo-100 text-indigo-600 px-2.5 py-0.5 rounded-full text-xs">
            {words.length}
          </span>
        </h3>

        {words.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-medium">
              Chưa có từ vựng nào được thêm.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {words.map((word) => (
              <WordCardPreview
                key={word.id}
                word={word}
                onDelete={() => handleDeleteWord(word.id)}
                onUpdate={(updated) =>
                  setWords((prev) =>
                    prev.map((w) => (w.id === updated.id ? updated : w))
                  )
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-4 pt-4">
        <button
          onClick={onBack}
          className="px-8 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-all"
        >
          ← Quay lại
        </button>
        <button
          onClick={onNext}
          disabled={words.length === 0}
          className="flex-1 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 disabled:bg-slate-200 transition-all shadow-lg shadow-indigo-100"
        >
          Tiếp tục: Xem lại & Lưu →
        </button>
      </div>
    </div>
  );
}
