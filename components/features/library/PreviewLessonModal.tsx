"use client";

import { useState, useEffect, useRef } from "react";
import {
  X,
  Loader2,
  Image as ImageIcon,
  Volume2,
  BookOpen,
} from "lucide-react";
import Image from "next/image";
import { normalizeMediaUrl } from "@/lib/media-utils";
import { VocabularySet } from "@/lib/api/types";
import { apiClient } from "@/lib/api/index";

interface PreviewLessonModalProps {
  lessonId: number;
  isOpen: boolean;
  onClose: () => void;
}

export default function PreviewLessonModal({
  lessonId,
  isOpen,
  onClose,
}: PreviewLessonModalProps) {
  const [lesson, setLesson] = useState<VocabularySet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Audio Logic
  const [playingWordId, setPlayingWordId] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isOpen && lessonId) {
      fetchLessonData();
    } else {
      // Reset khi đóng modal
      setLesson(null);
      setPlayingWordId(null);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  }, [isOpen, lessonId]);

  const fetchLessonData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getSetWithWords(lessonId);
      setLesson(data);
    } catch (err) {
      console.error("Error fetching lesson:", err);
      setError("Failed to load lesson preview");
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = (word: any) => {
    // 1. Dừng nếu đang phát chính từ này
    if (playingWordId === word.id) {
      audioRef.current?.pause();
      setPlayingWordId(null);
      return;
    }

    // 2. Dừng bài cũ
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    // 3. Xác định URL
    let urlToPlay = word.audioUrl;
    if (!urlToPlay) return;

    // Fallback cho TTS
    if (word.audioType === "TTS" && !urlToPlay.startsWith("http")) {
      urlToPlay = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(
        word.english
      )}&tl=en`;
    } else {
      urlToPlay = normalizeMediaUrl(urlToPlay);
    }

    // 4. Phát
    const audio = new Audio(urlToPlay);
    audioRef.current = audio;
    setPlayingWordId(word.id);

    audio.play().catch((err) => {
      console.error("Audio play error:", err);
      setPlayingWordId(null);
    });

    audio.onended = () => setPlayingWordId(null);
    audio.onerror = () => setPlayingWordId(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2rem] w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
        {/* --- HEADER --- */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-white shrink-0 z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-indigo-100">
              {lesson?.icon || "📚"}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 line-clamp-1">
                {loading ? "Đang tải..." : lesson?.title}
              </h2>
              <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                <BookOpen className="w-4 h-4" />
                <span>{lesson?.words?.length || 0} từ vựng</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all hover:rotate-90 duration-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* --- BODY (SCROLLABLE) --- */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/50 custom-scrollbar">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              <p className="text-slate-500 font-medium">
                Đang lấy dữ liệu bài học...
              </p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto">
              <div className="bg-red-50 p-4 rounded-full mb-4">
                <X className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">
                Đã có lỗi xảy ra
              </h3>
              <p className="text-slate-500 mb-6">{error}</p>
              <button
                onClick={onClose}
                className="text-indigo-600 font-bold hover:underline"
              >
                Đóng cửa sổ
              </button>
            </div>
          )}

          {!loading && !error && lesson && (
            <>
              {/* Description Box */}
              {lesson.description && (
                <div className="bg-white border border-indigo-100 rounded-2xl p-6 mb-8 shadow-sm">
                  <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                    Giới thiệu
                  </h3>
                  <p className="text-slate-600 leading-relaxed">
                    {lesson.description}
                  </p>
                </div>
              )}

              {/* Word Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lesson.words?.map((word, index) => (
                  <WordCard
                    key={word.id || index}
                    word={word}
                    isPlaying={playingWordId === word.id}
                    onPlay={() => handlePlayAudio(word)}
                  />
                ))}
              </div>

              {/* Empty State */}
              {(!lesson.words || lesson.words.length === 0) && (
                <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-[2rem]">
                  <p className="text-slate-400 font-medium">
                    Bài học này chưa có từ vựng nào.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* --- FOOTER --- */}
        <div className="p-4 border-t border-slate-100 bg-white flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition shadow-lg shadow-slate-900/20 active:scale-95"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

// Sub-component cho thẻ từ vựng để code gọn hơn
function WordCard({
  word,
  isPlaying,
  onPlay,
}: {
  word: any;
  isPlaying: boolean;
  onPlay: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 hover:border-indigo-200 hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
      {/* 1. Image Area */}
      <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
        {!imgError && word.imageUrl ? (
          <Image
            src={normalizeMediaUrl(word.imageUrl) || ""}
            alt={word.english}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImgError(true)}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
            <ImageIcon className="w-12 h-12 mb-2" />
            <span className="text-[10px] font-bold uppercase tracking-widest">
              No Image
            </span>
          </div>
        )}

        {/* Play Button Overlay */}
        {word.audioUrl && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPlay();
            }}
            className={`
              absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 backdrop-blur-sm
              ${
                isPlaying
                  ? "bg-indigo-600 text-white scale-110"
                  : "bg-white/90 text-indigo-600 hover:bg-indigo-600 hover:text-white"
              }
            `}
          >
            {isPlaying ? (
              <div className="flex gap-0.5 items-end h-3">
                <span className="w-1 bg-white h-2 animate-[bounce_1s_infinite]"></span>
                <span className="w-1 bg-white h-3 animate-[bounce_1.2s_infinite]"></span>
                <span className="w-1 bg-white h-1 animate-[bounce_0.8s_infinite]"></span>
              </div>
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
        )}
      </div>

      {/* 2. Content Area */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-2">
          <h3
            className="text-xl font-bold text-slate-800 line-clamp-1"
            title={word.english}
          >
            {word.english}
          </h3>
          <p
            className="text-slate-500 font-medium line-clamp-1"
            title={word.vietnamese}
          >
            {word.vietnamese}
          </p>
        </div>

        {word.example && (
          <div className="mt-auto pt-3 border-t border-slate-100">
            <p className="text-sm text-slate-400 italic line-clamp-2">
              &quot;{word.example}&quot;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
