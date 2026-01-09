"use client";

import { BookOpen, Loader2, Eye, Settings2, Plus, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import PreviewLessonModal from "../PreviewLessonModal";

interface VocabularySet {
  id: string;
  title: string;
  description: string;
  category: string;
  wordCount: number;
  imageUrl: string;
  ageRange: string;
  assignedTo: string[];
  isCustom: boolean;
}

interface Child {
  id: string;
  name: string;
  avatar: string;
}

interface VocabularyCardProps {
  set: VocabularySet;
  childProfiles: Child[];
  isLoadingChildren: boolean;
  assignments: Record<string, string[]>;
  onToggleAssignment: (setId: string, childId: string) => Promise<void>;
}

export function VocabularyCard({
  set,
  childProfiles,
  isLoadingChildren,
  assignments,
  onToggleAssignment,
}: VocabularyCardProps) {
  const [loadingChildId, setLoadingChildId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleToggle = async (childId: string) => {
    setLoadingChildId(childId);
    try {
      await onToggleAssignment(set.id, childId);
    } finally {
      setLoadingChildId(null);
    }
  };

  const isImageAvatar = (avatar: string) =>
    avatar.startsWith("http") || avatar.includes("cloudinary");

  return (
    <div className="group relative bg-white rounded-[2rem] border-2 border-slate-100 hover:border-indigo-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 overflow-hidden flex flex-col h-full">
      {/* 1. Header Image Section */}
      <div className="relative h-40 overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-purple-50 group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-0 flex items-center justify-center text-7xl drop-shadow-sm select-none">
          {set.imageUrl}
        </div>

        {/* Category Badge */}
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm border border-indigo-50">
            {set.category}
          </span>
        </div>

        {/* Custom Badge */}
        {set.isCustom && (
          <div className="absolute top-4 right-4 bg-emerald-500 text-white p-1.5 rounded-full shadow-lg">
            <Settings2 className="w-3 h-3" />
          </div>
        )}
      </div>

      {/* 2. Content Section */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-3">
          <h3 className="text-xl font-extrabold text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors">
            {set.title}
          </h3>
          <p className="text-sm text-slate-500 mt-1 line-clamp-2 font-medium">
            {set.description}
          </p>
        </div>

        {/* Stats Section */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 rounded-lg text-slate-600 font-bold text-xs">
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
            <span>{set.wordCount} từ</span>
          </div>
          <div className="text-xs font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg">
            {set.ageRange} tuổi
          </div>
        </div>

        {/* 3. Children Assignment - UX Cải tiến */}
        <div className="mt-auto space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
              Học viên nhí
            </span>
            {childProfiles.length > 0 && (
              <span className="text-[10px] font-bold text-indigo-400">
                Chạm để gán
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 min-h-[44px]">
            {isLoadingChildren ? (
              <div className="flex gap-2 animate-pulse">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 bg-slate-100 rounded-full"
                  />
                ))}
              </div>
            ) : childProfiles.length === 0 ? (
              <Link
                href="/parent/kids"
                className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Thêm bé ngay
              </Link>
            ) : (
              childProfiles.map((child) => {
                const isAssigned = (assignments[set.id] || []).includes(
                  child.id
                );
                const isLoading = loadingChildId === child.id;

                return (
                  <button
                    key={child.id}
                    onClick={() => handleToggle(child.id)}
                    disabled={isLoading}
                    title={child.name}
                    className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isAssigned
                        ? "ring-2 ring-emerald-500 ring-offset-2 scale-110 shadow-lg shadow-emerald-100"
                        : "bg-slate-50 ring-2 ring-transparent hover:ring-slate-200"
                    }`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-slate-100 text-2xl">
                      {isImageAvatar(child.avatar) ? (
                        <img
                          src={child.avatar}
                          alt={child.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        child.avatar
                      )}
                    </div>

                    {/* Status Overlay */}
                    {isAssigned && (
                      <div className="absolute -top-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 border-2 border-white">
                        <Check className="w-2.5 h-2.5 stroke-[4]" />
                      </div>
                    )}

                    {isLoading && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] rounded-full flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 4. Actions Section */}
        <div className="flex gap-2 mt-6 pt-4 border-t border-slate-50">
          <button
            onClick={() => setShowPreview(true)}
            className="flex-1 h-11 text-sm font-bold text-slate-700 bg-slate-50 hover:bg-indigo-600 hover:text-white rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group/btn"
          >
            <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
            Xem trước
          </button>

          {set.isCustom && (
            <Link href={`/parent/library/edit/${set.id}`} className="shrink-0">
              <button className="w-11 h-11 flex items-center justify-center text-slate-400 bg-slate-50 hover:bg-slate-100 hover:text-slate-600 rounded-xl transition-all">
                <Settings2 className="w-4 h-4" />
              </button>
            </Link>
          )}
        </div>
      </div>

      <PreviewLessonModal
        lessonId={parseInt(set.id)}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
      />
    </div>
  );
}
