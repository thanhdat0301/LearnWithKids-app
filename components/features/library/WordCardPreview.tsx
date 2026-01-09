// components/features/library/WordCardPreview.tsx
"use client";

import { DraftWord } from "@/lib/api";
import { Trash2, Upload, Volume2 } from "lucide-react";

interface WordCardPreviewProps {
  word: DraftWord;
  onDelete: () => void;
  onUpdate: (word: DraftWord) => void;
}

export function WordCardPreview({ word, onDelete }: WordCardPreviewProps) {
  return (
    <div className="group bg-white border-2 border-slate-100 rounded-3xl p-4 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300">
      <div className="flex gap-5">
        {/* Image Preview */}
        <div className="relative w-32 h-32 shrink-0 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
          {word.imageBase64 || word.imageUrl ? (
            <img
              src={word.imageBase64 || word.imageUrl}
              alt={word.english}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300 italic text-[10px]">
              No image
            </div>
          )}

          {/* Source Tag */}
          <div className="absolute top-2 right-2">
            {word.imageSource === "ai" ? (
              <div className="p-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm"></div>
            ) : word.imageSource === "upload" ? (
              <div className="p-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm">
                <Upload className="w-3 h-3 text-blue-600" />
              </div>
            ) : null}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 py-1">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-xl font-black text-slate-800 tracking-tight">
                {word.english}
              </h4>
              <p className="text-indigo-500 font-bold">{word.vietnamese}</p>
            </div>

            <button
              onClick={onDelete}
              className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {word.example && (
            <p className="mt-2 text-sm text-slate-500 line-clamp-2 italic font-medium">
              &quot;{word.example}&quot;
            </p>
          )}

          <div className="mt-3 flex gap-2">
            {word.audioSource && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-wider">
                <Volume2 className="w-3 h-3" />
                {word.audioSource === "tts" ? "AI Voice" : "Recording"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
